"""Setup database using SQL file"""
import pymysql
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "mysql+pymysql://root:Chirag%402308@localhost:3306/hospital_db")

# Parse connection details
# mysql+pymysql://root:password@localhost:3306/hospital_db
parts = DATABASE_URL.replace("mysql+pymysql://", "").split("@")
user_pass = parts[0].split(":")
host_db = parts[1].split("/")
db_name = host_db[1].split("?")[0] if "?" in host_db[1] else host_db[1]
host_port = host_db[0].split(":")
host = host_port[0]
port = int(host_port[1]) if len(host_port) > 1 else 3306
username = user_pass[0]
password = user_pass[1].replace("%40", "@")  # Decode URL encoding

print("=" * 50)
print("Hospital Management System - Database Setup")
print("=" * 50)
print(f"\nConnecting to MySQL...")
print(f"Host: {host}:{port}")
print(f"Database: {db_name}")

try:
    # Connect to MySQL
    connection = pymysql.connect(
        host=host,
        port=port,
        user=username,
        password=password,
        charset='utf8mb4'
    )
    
    with connection.cursor() as cursor:
        # Read and execute SQL file
        sql_file_path = os.path.join(os.path.dirname(__file__), "..", "database", "init.sql")
        print(f"\nReading SQL file: {sql_file_path}")
        
        with open(sql_file_path, 'r', encoding='utf-8') as f:
            sql_content = f.read()
        
        # Split by semicolons and execute each statement
        statements = [s.strip() for s in sql_content.split(';') if s.strip() and not s.strip().startswith('--')]
        
        print(f"Executing {len(statements)} SQL statements...")
        for i, statement in enumerate(statements, 1):
            if statement:
                try:
                    cursor.execute(statement)
                    if i % 10 == 0:
                        print(f"  Executed {i}/{len(statements)} statements...")
                except Exception as e:
                    if "already exists" not in str(e).lower():
                        print(f"  Warning on statement {i}: {e}")
        
        connection.commit()
        print("[SUCCESS] Database schema created!")
    
    # Now create admin user
    print("\nCreating admin user...")
    from app.auth import get_password_hash
    from app.models import User
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker
    
    engine = create_engine(DATABASE_URL, pool_pre_ping=True)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    
    try:
        existing_admin = db.query(User).filter(User.username == "admin").first()
        if existing_admin:
            print("[WARNING] Admin user already exists!")
        else:
            admin_user = User(
                username="admin",
                password_hash=get_password_hash("admin123"),
                role="admin",
                name="Primary Admin"
            )
            db.add(admin_user)
            db.commit()
            print("[SUCCESS] Admin user created!")
            print("   Username: admin")
            print("   Password: admin123")
    except Exception as e:
        print(f"[ERROR] Error creating admin: {e}")
        db.rollback()
    finally:
        db.close()
        connection.close()
    
    print("\n" + "=" * 50)
    print("[SUCCESS] Database setup complete!")
    print("=" * 50)
    
except Exception as e:
    print(f"\n[ERROR] {e}")
    import traceback
    traceback.print_exc()
    exit(1)

