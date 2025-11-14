from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, Treatment, Visit, Doctor, Patient
from app.schemas import TreatmentCreate, TreatmentUpdate, TreatmentResponse
from app.auth import get_current_user, require_role

router = APIRouter()

@router.post("/", response_model=TreatmentResponse, status_code=status.HTTP_201_CREATED)
async def create_treatment(
    treatment_data: TreatmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "doctor"]))
):
    visit = db.query(Visit).filter(Visit.id == treatment_data.visit_id).first()
    if not visit:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Visit not found"
        )
    
    if current_user.role.value == "doctor":
        doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
        if not doctor or visit.doctor_id != doctor.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to create treatment for this visit"
            )
    
    treatment = Treatment(**treatment_data.dict())
    db.add(treatment)
    db.commit()
    db.refresh(treatment)
    return treatment

@router.get("/", response_model=List[TreatmentResponse])
async def get_treatments(
    visit_id: int = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Treatment)
    
    if visit_id:
        query = query.filter(Treatment.visit_id == visit_id)
    
    # Patients can only see treatments for their visits
    if current_user.role.value == "patient":
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if patient:
            visit_ids = [v.id for v in db.query(Visit).filter(Visit.patient_id == patient.id).all()]
            query = query.filter(Treatment.visit_id.in_(visit_ids))
        else:
            return []
    # Doctors can only see treatments for their visits
    elif current_user.role.value == "doctor":
        doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
        if doctor:
            visit_ids = [v.id for v in db.query(Visit).filter(Visit.doctor_id == doctor.id).all()]
            query = query.filter(Treatment.visit_id.in_(visit_ids))
        else:
            return []
    
    return query.all()

@router.get("/{treatment_id}", response_model=TreatmentResponse)
async def get_treatment(
    treatment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    treatment = db.query(Treatment).filter(Treatment.id == treatment_id).first()
    if not treatment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Treatment not found"
        )
    
    # Check authorization
    visit = db.query(Visit).filter(Visit.id == treatment.visit_id).first()
    if current_user.role.value == "patient":
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if not patient or visit.patient_id != patient.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to view this treatment"
            )
    elif current_user.role.value == "doctor":
        doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
        if not doctor or visit.doctor_id != doctor.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to view this treatment"
            )
    
    return treatment

@router.put("/{treatment_id}", response_model=TreatmentResponse)
async def update_treatment(
    treatment_id: int,
    treatment_data: TreatmentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "doctor"]))
):
    treatment = db.query(Treatment).filter(Treatment.id == treatment_id).first()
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
                detail="Not authorized to update this treatment"
            )
    
    update_data = treatment_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(treatment, field, value)
    
    db.commit()
    db.refresh(treatment)
    return treatment

