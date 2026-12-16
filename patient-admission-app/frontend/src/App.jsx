import { useEffect, useMemo, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const OPTIONS = {
  gender: ["Male", "Female", "Other"],
  ward: ["General", "ICU", "Private", "Emergency"],
  department: ["Cardiology", "Neurology", "Orthopedics", "Pediatrics", "General Medicine"],
  doctor: ["Dr. Ananya Rao", "Dr. Rahul Sharma", "Dr. Priya Nair", "Dr. Arjun Mehta"],
  status: ["Admitted", "Discharged"],
};
const emptyForm = {
  name: "", age: "", gender: "", ward: "", department: "", doctor: "",
  admission_date: new Date().toISOString().slice(0, 10), status: "Admitted",
};

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.detail;
    const message = Array.isArray(detail)
      ? detail.map((e) => e.msg).join(" ")
      : detail || "Something went wrong. Please try again.";
    throw new Error(message);
  }
  return data;
}

function PatientForm({ initial, onClose, onSaved }) {
  const [form, setForm] = useState(initial || emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const editing = Boolean(initial?.id);

  function change(e) {
    setForm((old) => ({ ...old, [e.target.name]: e.target.value }));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    const namePattern = /^[A-Za-z]+(?:[ ]+[A-Za-z]+)*$/;
    if (!namePattern.test(form.name.trim())) return setError("Enter a name using letters and spaces only.");
    if (form.age === "" || Number(form.age) < 0 || Number(form.age) > 120 || !Number.isInteger(Number(form.age))) {
      return setError("Age must be a whole number between 0 and 120.");
    }
    for (const field of ["gender", "ward", "department", "doctor", "admission_date"]) {
      if (!form[field]) return setError(`Please select or enter ${field.replace("_", " ")}.`);
    }
    if (form.admission_date > new Date().toISOString().slice(0, 10)) {
      return setError("Admission date cannot be in the future.");
    }
    const payload = { ...form, name: form.name.trim(), age: Number(form.age) };
    setSaving(true);
    try {
      const saved = await request(editing ? `/api/patients/${initial.id}` : "/api/patients", {
        method: editing ? "PUT" : "POST", body: JSON.stringify(payload),
      });
      onSaved(saved);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="modal">
        <div className="modal-heading">
          <div><p className="eyebrow">{editing ? "UPDATE RECORD" : "NEW RECORD"}</p><h2>{editing ? "Edit patient" : "Add patient"}</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Close">×</button>
        </div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <label className="wide">Patient name<input name="name" value={form.name} onChange={change} placeholder="Enter full name" maxLength="100" required /></label>
            <label>Age<input name="age" type="number" min="0" max="120" step="1" value={form.age} onChange={change} placeholder="Age" required /></label>
            <label>Gender<select name="gender" value={form.gender} onChange={change} required><option value="">Select gender</option>{OPTIONS.gender.map(x => <option key={x}>{x}</option>)}</select></label>
            <label>Ward<select name="ward" value={form.ward} onChange={change} required><option value="">Select ward</option>{OPTIONS.ward.map(x => <option key={x}>{x}</option>)}</select></label>
            <label>Department<select name="department" value={form.department} onChange={change} required><option value="">Select department</option>{OPTIONS.department.map(x => <option key={x}>{x}</option>)}</select></label>
            <label>Doctor<select name="doctor" value={form.doctor} onChange={change} required><option value="">Select doctor</option>{OPTIONS.doctor.map(x => <option key={x}>{x}</option>)}</select></label>
            <label>Admission date<input name="admission_date" type="date" max={new Date().toISOString().slice(0, 10)} value={form.admission_date} onChange={change} required /></label>
            <label>Status<select name="status" value={form.status} onChange={change}>{OPTIONS.status.map(x => <option key={x}>{x}</option>)}</select></label>
          </div>
          {error && <p className="error-message" role="alert">{error}</p>}
          <div className="modal-actions"><button type="button" className="button secondary" onClick={onClose}>Cancel</button><button className="button primary" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Add patient"}</button></div>
        </form>
      </section>
    </div>
  );
}

export default function App() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [ward, setWard] = useState("");
  const [department, setDepartment] = useState("");
  const [doctor, setDoctor] = useState("");
  const [modal, setModal] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadPatients() {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (ward) params.set("ward", ward);
      if (department) params.set("department", department);
      if (doctor) params.set("doctor", doctor);
      const result = await request(`/api/patients?${params.toString()}`);
      setPatients(result);
    } catch (err) {
      setError(`${err.message} Check that the backend is running at ${API}.`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(loadPatients, 250);
    return () => clearTimeout(timer);
  }, [search, ward, department, doctor]);

  const counts = useMemo(() => ({
    total: patients.length,
    admitted: patients.filter(p => p.status === "Admitted").length,
    discharged: patients.filter(p => p.status === "Discharged").length,
  }), [patients]);

  async function discharge(patient) {
    if (patient.status === "Discharged") return;
    if (!window.confirm(`Mark ${patient.name} as discharged?`)) return;
    try {
      await request(`/api/patients/${patient.id}/discharge`, { method: "PATCH" });
      loadPatients();
    } catch (err) { setError(err.message); }
  }

  async function remove(patient) {
    if (!window.confirm(`Delete ${patient.name}'s record permanently?`)) return;
    try {
      await request(`/api/patients/${patient.id}`, { method: "DELETE" });
      loadPatients();
    } catch (err) { setError(err.message); }
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">+</div><div><strong>CareDesk</strong><span>HOSPITAL ADMIN</span></div></div>
        <div className="side-label">WORKSPACE</div>
        <div className="nav-item active"><span>▦</span> Patient admissions</div>
        <div className="sidebar-bottom"><div className="help-icon">i</div><div><strong>Patient records</strong><span>Manage admissions securely</span></div></div>
      </aside>

      <section className="main-area">
        <header className="topbar"><div><span className="breadcrumb">Workspace /</span> <strong>Patients</strong></div><div className="admin-pill"><span className="online-dot"></span> Admin workspace</div></header>
        <div className="content">
          <div className="page-heading"><div><p className="eyebrow">HOSPITAL OVERVIEW</p><h1>Patient admissions</h1><p className="subtitle">Manage patient records, admissions and discharge status.</p></div><button className="button primary add-button" onClick={() => setModal({ ...emptyForm })}>＋ Add patient</button></div>

          <div className="stats-grid">
            <article className="stat-card"><div className="stat-top"><span>Total patients</span><span className="stat-icon blue">▦</span></div><strong>{counts.total}</strong><small>Matching current filters</small></article>
            <article className="stat-card"><div className="stat-top"><span>Admitted</span><span className="stat-icon green">↗</span></div><strong>{counts.admitted}</strong><small>Currently admitted</small></article>
            <article className="stat-card"><div className="stat-top"><span>Discharged</span><span className="stat-icon purple">✓</span></div><strong>{counts.discharged}</strong><small>Discharged patients</small></article>
          </div>

          <section className="panel">
            <div className="panel-heading"><div><h2>Patient directory</h2><p>Search and manage hospital patient records.</p></div><span className="record-count">{patients.length} records</span></div>
            <div className="filters">
              <div className="search-wrap"><span>⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patient name..." aria-label="Search patient name" /></div>
              <select value={ward} onChange={e => setWard(e.target.value)} aria-label="Filter by ward"><option value="">All wards</option>{OPTIONS.ward.map(x => <option key={x}>{x}</option>)}</select>
              <select value={department} onChange={e => setDepartment(e.target.value)} aria-label="Filter by department"><option value="">All departments</option>{OPTIONS.department.map(x => <option key={x}>{x}</option>)}</select>
              <select value={doctor} onChange={e => setDoctor(e.target.value)} aria-label="Filter by doctor"><option value="">All doctors</option>{OPTIONS.doctor.map(x => <option key={x}>{x}</option>)}</select>
            </div>
            {error && <div className="error-banner">{error}</div>}
            <div className="table-wrap">
              <table>
                <thead><tr><th>PATIENT</th><th>WARD / DEPARTMENT</th><th>DOCTOR</th><th>ADMISSION DATE</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
                <tbody>
                  {loading ? <tr><td colSpan="6" className="empty-state">Loading patient records...</td></tr> :
                   patients.length === 0 ? <tr><td colSpan="6" className="empty-state">No patients found. Add a patient or adjust your filters.</td></tr> :
                   patients.map(p => <tr key={p.id}>
                    <td><div className="patient-cell"><div className="avatar">{p.name.split(" ").map(n => n[0]).slice(0,2).join("").toUpperCase()}</div><div><strong>{p.name}</strong><span>{p.age} years · {p.gender}</span></div></div></td>
                    <td><strong className="normal-weight">{p.ward}</strong><span className="sub-cell">{p.department}</span></td>
                    <td>{p.doctor}</td><td>{new Date(`${p.admission_date}T00:00:00`).toLocaleDateString("en-IN", {day:"2-digit",month:"short",year:"numeric"})}</td>
                    <td><span className={`status ${p.status.toLowerCase()}`}><i></i>{p.status}</span></td>
                    <td><div className="actions"><button title="Edit patient" onClick={() => setModal({ ...p })}>Edit</button><button title="Mark discharged" disabled={p.status === "Discharged"} onClick={() => discharge(p)}>Discharge</button><button className="delete-action" title="Delete patient" onClick={() => remove(p)}>Delete</button></div></td>
                   </tr>)}
                </tbody>
              </table>
            </div>
          </section>
          <footer>CareDesk · Patient Admission Management <span>Built for hospital administration</span></footer>
        </div>
      </section>
      {modal && <PatientForm initial={modal} onClose={() => setModal(null)} onSaved={() => loadPatients()} />}
    </main>
  );
}
