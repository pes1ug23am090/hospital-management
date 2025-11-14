"""Final database setup - create users table first, then rest"""
import pymysql
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from app.models import Base, User
from app.auth import get_password_hash

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "mysql+pymysql://root:Chirag%402308@localhost:3306/hospital_db")

# Parse password
password = DATABASE_URL.split("://")[1].split("@")[0].split(":")[1].replace("%40", "@")

print("=" * 50)
print("Hospital Management System - Final Setup")
print("=" * 50)

try:
    # Connect directly to create users table first
    conn = pymysql.connect(host='localhost', user='root', password=password, database='hospital_db', charset='utf8mb4')
    cursor = conn.cursor()
    
    print("\nCreating users table...")
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('admin', 'doctor', 'nurse', 'patient') NOT NULL,
        name VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
    """)
    conn.commit()
    print("[SUCCESS] Users table created!")
    cursor.close()
    conn.close()
    
    # Now use SQLAlchemy for the rest
    print("\nCreating remaining tables with SQLAlchemy...")
    engine = create_engine(DATABASE_URL, pool_pre_ping=True)
    Base.metadata.create_all(bind=engine, checkfirst=True)
    print("[SUCCESS] All tables created!")
    
    # Create admin user
    print("\nCreating admin user...")
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    
    try:
        existing = db.query(User).filter(User.username == "admin").first()
        if existing:
            print("[WARNING] Admin already exists!")
        else:
            admin = User(
                username="admin",
                password_hash=get_password_hash("admin123"),
                role="admin",
                name="Primary Admin"
            )
            db.add(admin)
            db.commit()
            print("[SUCCESS] Admin created!")
            print("   Username: admin")
            print("   Password: admin123")
    finally:
        db.close()
    
    print("\n" + "=" * 50)
    print("[SUCCESS] Setup complete!")
    print("=" * 50)
    print("\nNext: Start backend with 'python run.py'")
    
except Exception as e:
    print(f"\n[ERROR] {e}")
    import traceback
    traceback.print_exc()
    exit(1)

