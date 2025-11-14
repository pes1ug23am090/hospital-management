from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, Nurse, Doctor
from app.schemas import NurseCreate, NurseUpdate, NurseResponse
from app.auth import get_current_user, require_role

router = APIRouter()

@router.post("/", response_model=NurseResponse, status_code=status.HTTP_201_CREATED)
async def create_nurse(
    nurse_data: NurseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"]))
):
    existing_user = db.query(User).filter(User.username == nurse_data.username).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already exists"
        )
    
    if nurse_data.assigned_doctor_id:
        doctor = db.query(Doctor).filter(Doctor.id == nurse_data.assigned_doctor_id).first()
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Doctor not found"
            )
    
    from app.auth import get_password_hash
    user = User(
        username=nurse_data.username,
        password_hash=get_password_hash(nurse_data.password),
        role="nurse",
        name=nurse_data.name
    )
    db.add(user)
    db.flush()
    
    nurse = Nurse(
        user_id=user.id,
        name=nurse_data.name,
        phone=nurse_data.phone,
        email=nurse_data.email,
        assigned_doctor_id=nurse_data.assigned_doctor_id
    )
    db.add(nurse)
    db.commit()
    db.refresh(nurse)
    return nurse

@router.get("/", response_model=List[NurseResponse])
async def get_nurses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Nurses can only see their assigned doctor's nurses or all if admin
    if current_user.role.value == "nurse":
        nurse = db.query(Nurse).filter(Nurse.user_id == current_user.id).first()
        if nurse and nurse.assigned_doctor_id:
            return db.query(Nurse).filter(Nurse.assigned_doctor_id == nurse.assigned_doctor_id).all()
        return [nurse] if nurse else []
    return db.query(Nurse).all()

@router.get("/{nurse_id}", response_model=NurseResponse)
async def get_nurse(
    nurse_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    nurse = db.query(Nurse).filter(Nurse.id == nurse_id).first()
    if not nurse:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Nurse not found"
        )
    return nurse

@router.put("/{nurse_id}", response_model=NurseResponse)
async def update_nurse(
    nurse_id: int,
    nurse_data: NurseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "nurse"]))
):
    nurse = db.query(Nurse).filter(Nurse.id == nurse_id).first()
    if not nurse:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Nurse not found"
        )
    
    if current_user.role.value == "nurse" and nurse.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this nurse"
        )
    
    if nurse_data.assigned_doctor_id:
        doctor = db.query(Doctor).filter(Doctor.id == nurse_data.assigned_doctor_id).first()
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Doctor not found"
            )
    
    update_data = nurse_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(nurse, field, value)
    
    db.commit()
    db.refresh(nurse)
    return nurse

