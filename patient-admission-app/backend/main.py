from contextlib import asynccontextmanager
from datetime import date
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import select
from database import Base, engine, get_db
from models import Patient
from schemas import PatientCreate, PatientUpdate, PatientOut

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield

app = FastAPI(title="Patient Admission Management API", version="1.0.0", lifespan=lifespan)

# For local development. In production, set FRONTEND_ORIGIN to your deployed frontend URL.
import os
frontend_origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_origin, "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def health_check():
    return {"message": "Patient Admission API is running"}

@app.get("/api/patients", response_model=list[PatientOut])
def list_patients(
    search: str | None = Query(default=None),
    ward: str | None = Query(default=None),
    department: str | None = Query(default=None),
    doctor: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    stmt = select(Patient)
    if search:
        stmt = stmt.where(Patient.name.ilike(f"%{search.strip()}%"))
    if ward:
        stmt = stmt.where(Patient.ward == ward)
    if department:
        stmt = stmt.where(Patient.department == department)
    if doctor:
        stmt = stmt.where(Patient.doctor == doctor)
    stmt = stmt.order_by(Patient.id.desc())
    return db.scalars(stmt).all()

@app.post("/api/patients", response_model=PatientOut, status_code=201)
def create_patient(payload: PatientCreate, db: Session = Depends(get_db)):
    patient = Patient(**payload.model_dump())
    db.add(patient)
    db.commit()
    db.refresh(patient)
    return patient

@app.put("/api/patients/{patient_id}", response_model=PatientOut)
def update_patient(patient_id: int, payload: PatientUpdate, db: Session = Depends(get_db)):
    patient = db.get(Patient, patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")
    for key, value in payload.model_dump().items():
        setattr(patient, key, value)
    db.commit()
    db.refresh(patient)
    return patient

@app.patch("/api/patients/{patient_id}/discharge", response_model=PatientOut)
def discharge_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = db.get(Patient, patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")
    patient.status = "Discharged"
    db.commit()
    db.refresh(patient)
    return patient

@app.delete("/api/patients/{patient_id}")
def delete_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = db.get(Patient, patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")
    db.delete(patient)
    db.commit()
    return {"message": "Patient deleted successfully."}
