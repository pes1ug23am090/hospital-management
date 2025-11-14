from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import auth, patients, doctors, nurses, visits, treatments, medications, payments

app = FastAPI(title="Hospital Management API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(patients.router, prefix="/api/patients", tags=["Patients"])
app.include_router(doctors.router, prefix="/api/doctors", tags=["Doctors"])
app.include_router(nurses.router, prefix="/api/nurses", tags=["Nurses"])
app.include_router(visits.router, prefix="/api/visits", tags=["Visits"])
app.include_router(treatments.router, prefix="/api/treatments", tags=["Treatments"])
app.include_router(medications.router, prefix="/api/medications", tags=["Medications"])
app.include_router(payments.router, prefix="/api/payments", tags=["Payments"])

@app.get("/")
async def root():
    return {"message": "Hospital Management API", "status": "running"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

