# Patient Admission Management App

A responsive patient-admission dashboard built for the DScribe Full Stack Developer Intern Round 1 task.

## Tech stack
- Frontend: React.js + Vite
- Backend: Python + FastAPI
- Database: SQLite with SQLAlchemy (records persist in `patients.db`)

## Features
- Add, view, edit and delete patient records
- Confirm before deleting or discharging
- Mark a patient as discharged
- Search by patient name
- Filter by ward, department and doctor
- Frontend and backend validation
- Responsive layout for mobile, tablet and desktop

## Requirements
- Python 3.10+
- Node.js 18+

## Run locally

### 1. Backend
Open a terminal:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

Windows PowerShell:
```powershell
.venv\Scripts\Activate.ps1
```

macOS/Linux:
```bash
source .venv/bin/activate
```

Install and start:
```bash
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend: http://127.0.0.1:8000  
Interactive API docs: http://127.0.0.1:8000/docs

### 2. Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173).

If your backend is hosted somewhere other than localhost, create `frontend/.env` using `.env.example` and set `VITE_API_URL` to the backend base URL. Rebuild/redeploy the frontend after changing this variable.

## Validation rules
- Name: required, English letters and spaces only
- Age: required integer from 0 through 120
- Gender, ward, department and doctor: required predefined options
- Admission date: required and not in the future
- Backend independently validates all submitted fields using Pydantic

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/patients` | List patients; optional `search`, `ward`, `department`, `doctor` query parameters |
| POST | `/api/patients` | Create patient |
| PUT | `/api/patients/{id}` | Update patient |
| PATCH | `/api/patients/{id}/discharge` | Mark as discharged |
| DELETE | `/api/patients/{id}` | Delete patient |

## Deployment notes
Deploy the frontend and backend separately. Set `VITE_API_URL` to the public backend URL in the frontend hosting settings. Set `FRONTEND_ORIGIN` on the backend to the exact deployed frontend origin (for example `https://your-app.example`). Use a persistent disk/volume for `patients.db`; ephemeral hosting filesystems can erase SQLite data on restart or redeploy. For production, use a managed persistent database if the host does not provide persistent storage.

Do not commit `.env`, database files, passwords or secret keys.

## Screenshots
Add screenshots of the running app here before submission.

## Submission
Add your public GitHub repository URL and live frontend URL here before emailing the recruiter.
