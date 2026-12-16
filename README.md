# Patient Admission Management App

A full-stack web application for managing hospital patient admissions. It allows hospital staff to add, view, search, filter, update, and manage patient admission records.

## Live Application

- **Frontend:** https://patient-admission-management-x12b-kappa.vercel.app
- **Backend API:** https://patient-admission-management-2.onrender.com
- **API Documentation:** https://patient-admission-management-2.onrender.com/docs

## Tech Stack

### Frontend
- React.js
- JavaScript
- HTML
- CSS
- Vite

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic

### Database
- PostgreSQL (production)
- SQLite (local development)

### Deployment
- Frontend: Vercel
- Backend: Render

## Features

- Add new patient admission records.
- View all patient records.
- Search patients by name.
- Filter patients by ward, department, and doctor.
- Edit existing patient details.
- Delete patient records with confirmation.
- Mark patients as discharged.
- Frontend and backend validation.
- Responsive user interface for desktop, tablet, and mobile.
- Persistent database storage.

## Patient Information

Each patient record contains:
- Patient name
- Age
- Gender
- Ward
- Department
- Doctor
- Admission date
- Admission status (Admitted / Discharged)

## Validation

- Patient name is required and accepts letters only.
- Age must be between 0 and 120.
- Gender, ward, department, and doctor are required.
- Admission date is required and cannot be a future date.
- Backend validation rejects invalid data with clear error messages.

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/Niteesh4e/patient-admission-management.git
cd patient-admission-management/patient-admission-app
```

### 2. Start the backend

Open a terminal:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```bash
.venv\\Scripts\\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

Backend URL: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file in the frontend folder and add:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend URL: `http://localhost:5173`

## Environment Variables

Configure these variables in your deployment environment:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL database connection URL |
| `FRONTEND_ORIGIN` | Allowed frontend origin for CORS |
| `VITE_API_URL` | Backend API URL used by the frontend |

**Security:** Never commit database credentials, passwords, or other secrets to GitHub.

## Screenshots

Add screenshots of the application here to demonstrate:
- Patient dashboard
- Add patient form
- Patient list and management features

## Author

**Niteesh Revankar**
