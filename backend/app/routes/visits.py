from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, Visit, Patient, Doctor
from app.schemas import VisitCreate, VisitUpdate, VisitResponse
from app.auth import get_current_user, require_role

router = APIRouter()

@router.post("/", response_model=VisitResponse, status_code=status.HTTP_201_CREATED)
async def create_visit(
    visit_data: VisitCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "doctor"]))
):
    patient = db.query(Patient).filter(Patient.id == visit_data.patient_id).first()
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    
    # If doctor is creating visit, automatically use their doctor_id
    if current_user.role.value == "doctor":
        doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Doctor profile not found for current user"
            )
        visit_data_dict = visit_data.dict()
        visit_data_dict['doctor_id'] = doctor.id
    else:
        # Admin can specify doctor_id
        doctor = db.query(Doctor).filter(Doctor.id == visit_data.doctor_id).first()
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Doctor not found"
            )
        visit_data_dict = visit_data.dict()
    
    visit = Visit(**visit_data_dict)
    db.add(visit)
    db.commit()
    db.refresh(visit)
    return visit

@router.get("/", response_model=List[VisitResponse])
async def get_visits(
    patient_id: int = None,
    doctor_id: int = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Visit)
    
    # Patients can only see their own visits
    if current_user.role.value == "patient":
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if patient:
            query = query.filter(Visit.patient_id == patient.id)
        else:
            return []
    # Doctors can only see their own visits
    elif current_user.role.value == "doctor":
        doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
        if doctor:
            query = query.filter(Visit.doctor_id == doctor.id)
        else:
            return []
    # Nurses can see visits for their assigned doctor's patients
    elif current_user.role.value == "nurse":
        from app.models import Nurse
        nurse = db.query(Nurse).filter(Nurse.user_id == current_user.id).first()
        if nurse and nurse.assigned_doctor_id:
            query = query.filter(Visit.doctor_id == nurse.assigned_doctor_id)
        else:
            return []
    else:
        # Admin can filter by patient_id or doctor_id
        if patient_id:
            query = query.filter(Visit.patient_id == patient_id)
        if doctor_id:
            query = query.filter(Visit.doctor_id == doctor_id)
    
    return query.all()

@router.get("/{visit_id}", response_model=VisitResponse)
async def get_visit(
    visit_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    visit = db.query(Visit).filter(Visit.id == visit_id).first()
    if not visit:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Visit not found"
        )
    
    # Check authorization
    if current_user.role.value == "patient":
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if not patient or visit.patient_id != patient.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to view this visit"
            )
    elif current_user.role.value == "doctor":
        doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
        if not doctor or visit.doctor_id != doctor.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to view this visit"
            )
    
    return visit

@router.put("/{visit_id}", response_model=VisitResponse)
async def update_visit(
    visit_id: int,
    visit_data: VisitUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "doctor"]))
):
    visit = db.query(Visit).filter(Visit.id == visit_id).first()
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
                detail="Not authorized to update this visit"
            )
    
    update_data = visit_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(visit, field, value)
    
    db.commit()
    db.refresh(visit)
    return visit

