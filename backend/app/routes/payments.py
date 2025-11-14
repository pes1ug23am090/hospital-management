from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, Payment, Patient, Visit
from app.schemas import (
    PaymentCreate,
    PaymentUpdate,
    PaymentResponse,
    PaymentVisitAggregate,
)
from app.auth import get_current_user, require_role

router = APIRouter()

@router.post("/", response_model=PaymentResponse, status_code=status.HTTP_201_CREATED)
async def create_payment(
    payment_data: PaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"]))
):
    patient = db.query(Patient).filter(Patient.id == payment_data.patient_id).first()
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    
    payment = Payment(**payment_data.dict())
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return payment

@router.get("/", response_model=List[PaymentResponse])
async def get_payments(
    patient_id: int = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Payment)
    
    # Patients can only see their own payments
    if current_user.role.value == "patient":
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if patient:
            query = query.filter(Payment.patient_id == patient.id)
        else:
            return []
    else:
        if patient_id:
            query = query.filter(Payment.patient_id == patient_id)
    
    return query.all()

@router.get("/aggregated/by-visit", response_model=List[PaymentVisitAggregate])
async def get_payments_aggregated_by_visit(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"]))
):
    results = (
        db.query(
            Payment.visit_id.label("visit_id"),
            func.max(Visit.visit_date).label("visit_date"),
            Payment.patient_id.label("patient_id"),
            Patient.name.label("patient_name"),
            func.sum(Payment.amount).label("total_amount"),
            func.count(Payment.id).label("payment_count"),
        )
        .join(Patient, Patient.id == Payment.patient_id)
        .outerjoin(Visit, Visit.id == Payment.visit_id)
        .group_by(Payment.visit_id, Payment.patient_id, Patient.name)
        .order_by(func.max(Payment.payment_date).desc())
        .all()
    )

    return [
        PaymentVisitAggregate(
            visit_id=row.visit_id,
            visit_date=row.visit_date,
            patient_id=row.patient_id,
            patient_name=row.patient_name,
            total_amount=row.total_amount,
            payment_count=row.payment_count,
        )
        for row in results
    ]

@router.get("/{payment_id}", response_model=PaymentResponse)
async def get_payment(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )
    
    # Patients can only view their own payments
    if current_user.role.value == "patient":
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if not patient or payment.patient_id != patient.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to view this payment"
            )
    
    return payment

@router.put("/{payment_id}", response_model=PaymentResponse)
async def update_payment(
    payment_id: int,
    payment_data: PaymentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"]))
):
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )
    
    update_data = payment_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(payment, field, value)
    
    db.commit()
    db.refresh(payment)
    return payment

