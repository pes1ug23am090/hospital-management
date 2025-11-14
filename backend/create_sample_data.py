"""Create sample data for testing"""
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models import User, Patient, Doctor, Nurse, Visit, Treatment, Medication, Payment
from app.auth import get_password_hash
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "mysql+pymysql://root:Chirag%402308@localhost:3306/hospital_db")

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

print("=" * 50)
print("Creating Sample Data")
print("=" * 50)

try:
    # Create Admin User
    admin_user = db.query(User).filter(User.username == "admin").first()
    if not admin_user:
        admin_user = User(
            username="admin",
            password_hash=get_password_hash("admin123"),
            role="admin",
            name="Primary Admin"
        )
        db.add(admin_user)
        db.commit()
        print("[SUCCESS] Admin user created")
    else:
        print("[INFO] Admin user already exists")

    # Create Doctor User
    doctor_user = db.query(User).filter(User.username == "doctor").first()
    if not doctor_user:
        doctor_user = User(
            username="doctor",
            password_hash=get_password_hash("doctor123"),
            role="doctor",
            name="Dr. John Smith"
        )
        db.add(doctor_user)
        db.flush()
        
        doctor = Doctor(
            user_id=doctor_user.id,
            name="Dr. John Smith",
            specialization="Cardiology",
            phone="123-456-7890",
            email="dr.smith@hospital.com"
        )
        db.add(doctor)
        db.commit()
        print("[SUCCESS] Doctor user created (username: doctor, password: doctor123)")
    else:
        print("[INFO] Doctor user already exists")
        doctor = db.query(Doctor).filter(Doctor.user_id == doctor_user.id).first()

    # Create Patient User
    patient_user = db.query(User).filter(User.username == "patient").first()
    if not patient_user:
        patient_user = User(
            username="patient",
            password_hash=get_password_hash("patient123"),
            role="patient",
            name="Jane Doe"
        )
        db.add(patient_user)
        db.flush()
        
        patient = Patient(
            user_id=patient_user.id,
            name="Jane Doe",
            age=35,
            gender="female",
            phone="555-1234",
            address="123 Main St",
            emergency_contact="John Doe",
            emergency_phone="555-5678"
        )
        db.add(patient)
        db.commit()
        print("[SUCCESS] Patient user created (username: patient, password: patient123)")
    else:
        print("[INFO] Patient user already exists")
        patient = db.query(Patient).filter(Patient.user_id == patient_user.id).first()

    # Create Visit
    if doctor and patient:
        visit = Visit(
            patient_id=patient.id,
            doctor_id=doctor.id,
            visit_date=datetime.now() - timedelta(days=2),
            symptoms="Chest pain, shortness of breath",
            diagnosis="Hypertension",
            notes="Patient needs regular monitoring"
        )
        db.add(visit)
        db.flush()
        print("[SUCCESS] Visit created")

        # Create Treatment
        treatment = Treatment(
            visit_id=visit.id,
            treatment_name="Blood Pressure Management",
            description="Monitor blood pressure daily, reduce salt intake",
            status="ongoing"
        )
        db.add(treatment)
        db.flush()
        print("[SUCCESS] Treatment created")

        # Create Medications (Prescriptions)
        medications = [
            Medication(
                treatment_id=treatment.id,
                medication_name="Lisinopril 10mg",
                dosage="10mg",
                frequency="Once daily",
                duration="30 days"
            ),
            Medication(
                treatment_id=treatment.id,
                medication_name="Aspirin 81mg",
                dosage="81mg",
                frequency="Once daily",
                duration="Ongoing"
            )
        ]
        for med in medications:
            db.add(med)
        print("[SUCCESS] Medications/Prescriptions created")

        # Create Payment
        payment = Payment(
            patient_id=patient.id,
            visit_id=visit.id,
            amount=250.00,
            payment_date=datetime.now() - timedelta(days=1),
            payment_method="card",
            status="completed",
            notes="Payment for consultation and tests"
        )
        db.add(payment)
        print("[SUCCESS] Payment created")

    # Create another patient for more data
    patient2_user = db.query(User).filter(User.username == "patient2").first()
    if not patient2_user and doctor:
        patient2_user = User(
            username="patient2",
            password_hash=get_password_hash("patient123"),
            role="patient",
            name="Bob Johnson"
        )
        db.add(patient2_user)
        db.flush()
        
        patient2 = Patient(
            user_id=patient2_user.id,
            name="Bob Johnson",
            age=45,
            gender="male",
            phone="555-9876",
            address="456 Oak Ave"
        )
        db.add(patient2)
        db.flush()

        visit2 = Visit(
            patient_id=patient2.id,
            doctor_id=doctor.id,
            visit_date=datetime.now() - timedelta(days=1),
            symptoms="Headache, fatigue",
            diagnosis="Migraine",
            notes="Prescribed pain relief medication"
        )
        db.add(visit2)
        db.flush()

        treatment2 = Treatment(
            visit_id=visit2.id,
            treatment_name="Migraine Management",
            description="Rest and medication",
            status="prescribed"
        )
        db.add(treatment2)
        db.flush()

        med2 = Medication(
            treatment_id=treatment2.id,
            medication_name="Ibuprofen 400mg",
            dosage="400mg",
            frequency="As needed, max 3 times daily",
            duration="7 days"
        )
        db.add(med2)
        print("[SUCCESS] Additional patient and data created")

    db.commit()
    
    print("\n" + "=" * 50)
    print("[SUCCESS] Sample data created!")
    print("=" * 50)
    print("\nLogin Credentials:")
    print("  Admin:  username=admin, password=admin123")
    print("  Doctor: username=doctor, password=doctor123")
    print("  Patient: username=patient, password=patient123")
    print("\nSample data includes:")
    print("  - 2 Patients")
    print("  - 1 Doctor")
    print("  - 2 Visits")
    print("  - 2 Treatments")
    print("  - 3 Medications/Prescriptions")
    print("  - 1 Payment")

except Exception as e:
    print(f"\n[ERROR] {e}")
    import traceback
    traceback.print_exc()
    db.rollback()
finally:
    db.close()

