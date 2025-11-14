"""Test authentication directly"""
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models import User
from app.auth import authenticate_user, create_access_token
from datetime import timedelta
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "mysql+pymysql://root:Chirag%402308@localhost:3306/hospital_db")

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

try:
    print("Testing authentication...")
    user = authenticate_user(db, "admin", "admin123")
    
    if user:
        print(f"[SUCCESS] User authenticated: {user.username}")
        print(f"  Role: {user.role}")
        print(f"  Role type: {type(user.role)}")
        print(f"  Role value: {user.role.value}")
        
        # Test token creation
        from app.auth import ACCESS_TOKEN_EXPIRE_MINUTES
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        token = create_access_token(
            data={"sub": user.username, "role": user.role.value},
            expires_delta=access_token_expires
        )
        print(f"\n[SUCCESS] Token created: {token[:50]}...")
    else:
        print("[ERROR] Authentication failed")
except Exception as e:
    print(f"[ERROR] {e}")
    import traceback
    traceback.print_exc()
finally:
    db.close()

