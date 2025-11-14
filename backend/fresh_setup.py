"""Fresh database setup - drop and recreate"""
import pymysql
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models import Base, User
from app.auth import get_password_hash

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "mysql+pymysql://root:Chirag%402308@localhost:3306/hospital_db")
password = DATABASE_URL.split("://")[1].split("@")[0].split(":")[1].replace("%40", "@")

print("=" * 50)
print("Fresh Database Setup")
print("=" * 50)

try:
    # Connect without database
    conn = pymysql.connect(host='localhost', user='root', password=password, charset='utf8mb4')
    cursor = conn.cursor()
    
    print("\nDropping database if exists...")
    cursor.execute("DROP DATABASE IF EXISTS hospital_db")
    print("Creating fresh database...")
    cursor.execute("CREATE DATABASE hospital_db")
    conn.commit()
    cursor.close()
    conn.close()
    
    print("[SUCCESS] Fresh database created!")
    
    # Now create all tables with SQLAlchemy
    print("\nCreating all tables...")
    engine = create_engine(DATABASE_URL, pool_pre_ping=True)
    Base.metadata.create_all(bind=engine)
    print("[SUCCESS] All tables created!")
    
    # Create admin
    print("\nCreating admin user...")
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    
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
    db.close()
    
    print("\n" + "=" * 50)
    print("[SUCCESS] Setup complete!")
    print("=" * 50)
    
except Exception as e:
    print(f"\n[ERROR] {e}")
    import traceback
    traceback.print_exc()
    exit(1)

