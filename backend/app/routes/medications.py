from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, Medication, Treatment, Visit, Doctor, Patient
from app.schemas import MedicationCreate, MedicationUpdate, MedicationResponse
from app.auth import get_current_user, require_role

router = APIRouter()

@router.post("/", response_model=MedicationResponse, status_code=status.HTTP_201_CREATED)
async def create_medication(
    medication_data: MedicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "doctor"]))
):
    treatment = db.query(Treatment).filter(Treatment.id == medication_data.treatment_id).first()
    if not treatment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Treatment not found"
        )
    
    if current_user.role.value == "doctor":
        visit = db.query(Visit).filter(Visit.id == treatment.visit_id).first()
        doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
        if not doctor or visit.doctor_id != doctor.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to create medication for this treatment"
            )
    
    medication = Medication(**medication_data.dict())
    db.add(medication)
    db.commit()
    db.refresh(medication)
    return medication

@router.get("/", response_model=List[MedicationResponse])
async def get_medications(
    treatment_id: int = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Medication)
    
    if treatment_id:
        query = query.filter(Medication.treatment_id == treatment_id)
    
    # Patients can only see medications for their treatments
    if current_user.role.value == "patient":
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if patient:
            visit_ids = [v.id for v in db.query(Visit).filter(Visit.patient_id == patient.id).all()]
            treatment_ids = [t.id for t in db.query(Treatment).filter(Treatment.visit_id.in_(visit_ids)).all()]
            query = query.filter(Medication.treatment_id.in_(treatment_ids))
        else:
            return []
    # Doctors can only see medications for their treatments
    elif current_user.role.value == "doctor":
        doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
        if doctor:
            visit_ids = [v.id for v in db.query(Visit).filter(Visit.doctor_id == doctor.id).all()]
            treatment_ids = [t.id for t in db.query(Treatment).filter(Treatment.visit_id.in_(visit_ids)).all()]
            query = query.filter(Medication.treatment_id.in_(treatment_ids))
        else:
            return []
    
    return query.all()

@router.get("/{medication_id}", response_model=MedicationResponse)
async def get_medication(
    medication_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    medication = db.query(Medication).filter(Medication.id == medication_id).first()
    if not medication:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medication not found"
        )
    
    # Check authorization
    treatment = db.query(Treatment).filter(Treatment.id == medication.treatment_id).first()
    visit = db.query(Visit).filter(Visit.id == treatment.visit_id).first()
    
    if current_user.role.value == "patient":
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if not patient or visit.patient_id != patient.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to view this medication"
            )
    elif current_user.role.value == "doctor":
        doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
        if not doctor or visit.doctor_id != doctor.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to view this medication"
            )
    
    return medication

@router.put("/{medication_id}", response_model=MedicationResponse)
async def update_medication(
    medication_id: int,
    medication_data: MedicationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "doctor"]))
):
    medication = db.query(Medication).filter(Medication.id == medication_id).first()
    if not medication:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medication not found"
        )
    
    if current_user.role.value == "doctor":
        treatment = db.query(Treatment).filter(Treatment.id == medication.treatment_id).first()
        visit = db.query(Visit).filter(Visit.id == treatment.visit_id).first()
        doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
        if not doctor or visit.doctor_id != doctor.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to update this medication"
            )
    
    update_data = medication_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(medication, field, value)
    
    db.commit()
    db.refresh(medication)
    return medication

