from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from decimal import Decimal

# User Schemas
class UserBase(BaseModel):
    username: str
    name: str
    role: str

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Auth Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None

class LoginRequest(BaseModel):
    username: str
    password: str

# Patient Schemas
class PatientBase(BaseModel):
    name: str
    age: int
    gender: str
    phone: Optional[str] = None
    address: Optional[str] = None
    emergency_contact: Optional[str] = None
    emergency_phone: Optional[str] = None

class PatientCreate(PatientBase):
    username: str
    password: str

class PatientUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    emergency_contact: Optional[str] = None
    emergency_phone: Optional[str] = None

class PatientResponse(PatientBase):
    id: int
    user_id: Optional[int] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

# Doctor Schemas
class DoctorBase(BaseModel):
    name: str
    specialization: str
    phone: Optional[str] = None
    email: Optional[str] = None

class DoctorCreate(DoctorBase):
    username: str
    password: str

class DoctorUpdate(BaseModel):
    name: Optional[str] = None
    specialization: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None

class DoctorResponse(DoctorBase):
    id: int
    user_id: Optional[int] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

# Nurse Schemas
class NurseBase(BaseModel):
    name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    assigned_doctor_id: Optional[int] = None

class NurseCreate(NurseBase):
    username: str
    password: str

class NurseUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    assigned_doctor_id: Optional[int] = None

class NurseResponse(NurseBase):
    id: int
    user_id: Optional[int] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

# Visit Schemas
class VisitBase(BaseModel):
    patient_id: int
    doctor_id: int
    visit_date: datetime
    symptoms: Optional[str] = None
    diagnosis: Optional[str] = None
    notes: Optional[str] = None

class VisitCreate(VisitBase):
    pass

class VisitUpdate(BaseModel):
    visit_date: Optional[datetime] = None
    symptoms: Optional[str] = None
    diagnosis: Optional[str] = None
    notes: Optional[str] = None

class VisitResponse(VisitBase):
    id: int
    created_at: datetime
    patient: Optional[PatientResponse] = None
    doctor: Optional[DoctorResponse] = None
    
    class Config:
        from_attributes = True

# Treatment Schemas
class TreatmentBase(BaseModel):
    visit_id: int
    treatment_name: str
    description: Optional[str] = None
    status: str = "prescribed"

class TreatmentCreate(TreatmentBase):
    pass

class TreatmentUpdate(BaseModel):
    treatment_name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None

class TreatmentResponse(TreatmentBase):
    id: int
    created_at: datetime
    visit: Optional[VisitResponse] = None
    
    class Config:
        from_attributes = True

# Medication Schemas
class MedicationBase(BaseModel):
    treatment_id: int
    medication_name: str
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    duration: Optional[str] = None

class MedicationCreate(MedicationBase):
    pass

class MedicationUpdate(BaseModel):
    medication_name: Optional[str] = None
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    duration: Optional[str] = None

class MedicationResponse(MedicationBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Payment Schemas
class PaymentBase(BaseModel):
    patient_id: int
    visit_id: Optional[int] = None
    amount: Decimal
    payment_date: datetime
    payment_method: str = "cash"
    status: str = "pending"
    notes: Optional[str] = None

class PaymentCreate(PaymentBase):
    pass

class PaymentUpdate(BaseModel):
    amount: Optional[Decimal] = None
    payment_date: Optional[datetime] = None
    payment_method: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None

class PaymentResponse(PaymentBase):
    id: int
    created_at: datetime
    patient: Optional[PatientResponse] = None
    
    class Config:
        from_attributes = True

class PaymentVisitAggregate(BaseModel):
    visit_id: Optional[int] = None
    visit_date: Optional[datetime] = None
    patient_id: int
    patient_name: str
    total_amount: Decimal
    payment_count: int

    class Config:
        from_attributes = True

