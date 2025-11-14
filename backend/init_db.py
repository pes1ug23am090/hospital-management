"""Initialize database and create admin user"""
import sys
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from app.models import Base
from app.auth import get_password_hash
from app.models import User
import os
from dotenv import load_dotenv

load_dotenv()

# Default password: Chirag@2308 (URL encoded as Chirag%402308)
DATABASE_URL = os.getenv("DATABASE_URL", "mysql+pymysql://root:Chirag%402308@localhost:3306/hospital_db")

print("=" * 50)
print("Hospital Management System - Database Setup")
print("=" * 50)
print(f"\nConnecting to database...")
print(f"URL: {DATABASE_URL.split('@')[0]}@...")

try:
    engine = create_engine(DATABASE_URL, pool_pre_ping=True)
    
    # Test connection
    print("Testing database connection...")
    with engine.connect() as conn:
        print("[SUCCESS] Database connection successful!")
    
    # Create all tables (checkfirst will skip if exists)
    print("\nCreating database tables...")
    Base.metadata.create_all(bind=engine, checkfirst=True)
    print("[SUCCESS] All tables created successfully!")
    
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    
    try:
        # Check if admin exists
        existing_admin = db.query(User).filter(User.username == "admin").first()
        if existing_admin:
            print("\n[WARNING] Admin user already exists!")
            print(f"   Username: admin")
        else:
            # Create admin user
            admin_user = User(
                username="admin",
                password_hash=get_password_hash("admin123"),
                role="admin",
                name="Primary Admin"
            )
            db.add(admin_user)
            db.commit()
            print("\n[SUCCESS] Admin user created successfully!")
            print("   Username: admin")
            print("   Password: admin123")
    except Exception as e:
        print(f"\n[ERROR] Error creating admin: {e}")
        db.rollback()
    finally:
        db.close()
    
    print("\n" + "=" * 50)
    print("[SUCCESS] Database setup complete!")
    print("=" * 50)
    print("\nNext steps:")
    print("1. Start backend: python run.py")
    print("2. Start frontend: cd ../frontend && npm run dev")
    print("3. Login at http://localhost:5173")
    
except Exception as e:
    print(f"\n[ERROR] {e}")
    print("\nTroubleshooting:")
    print("1. Check MySQL is running")
    print("2. Verify DATABASE_URL in backend/.env file")
    print("3. Make sure 'hospital_db' database exists")
    print("4. Check your MySQL password is correct")
    sys.exit(1)
