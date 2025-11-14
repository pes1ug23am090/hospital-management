"""Check if admin user exists"""
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models import User
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "mysql+pymysql://root:Chirag%402308@localhost:3306/hospital_db")

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

try:
    admin = db.query(User).filter(User.username == "admin").first()
    if admin:
        print(f"[SUCCESS] Admin user exists!")
        print(f"  Username: {admin.username}")
        print(f"  Role: {admin.role}")
        print(f"  Name: {admin.name}")
        print(f"  Password hash: {admin.password_hash[:50]}...")
        
        # Test password verification
        from app.auth import verify_password
        test_result = verify_password("admin123", admin.password_hash)
        print(f"  Password 'admin123' matches: {test_result}")
    else:
        print("[ERROR] Admin user does not exist!")
        print("Run: python fresh_setup.py")
except Exception as e:
    print(f"[ERROR] {e}")
    import traceback
    traceback.print_exc()
finally:
    db.close()

