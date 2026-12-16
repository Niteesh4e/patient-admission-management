from datetime import date
import re
from typing import Literal
from pydantic import BaseModel, Field, field_validator

Gender = Literal["Male", "Female", "Other"]
Ward = Literal["General", "ICU", "Private", "Emergency"]
Department = Literal["Cardiology", "Neurology", "Orthopedics", "Pediatrics", "General Medicine"]
Doctor = Literal["Dr. Ananya Rao", "Dr. Rahul Sharma", "Dr. Priya Nair", "Dr. Arjun Mehta"]
Status = Literal["Admitted", "Discharged"]

class PatientInput(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    age: int = Field(ge=0, le=120)
    gender: Gender
    ward: Ward
    department: Department
    doctor: Doctor
    admission_date: date
    status: Status = "Admitted"

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        value = value.strip()
        if not re.fullmatch(r"[A-Za-z]+(?:[ ]+[A-Za-z]+)*", value):
            raise ValueError("Name is required and must contain letters and spaces only.")
        return value

    @field_validator("admission_date")
    @classmethod
    def validate_admission_date(cls, value: date) -> date:
        if value > date.today():
            raise ValueError("Admission date cannot be in the future.")
        return value

class PatientCreate(PatientInput):
    pass

class PatientUpdate(PatientInput):
    pass

class PatientOut(PatientInput):
    id: int

    model_config = {"from_attributes": True}
