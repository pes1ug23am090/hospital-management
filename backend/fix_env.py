"""Fix .env file with properly encoded password"""
from urllib.parse import quote_plus
import os

# Try different usernames and passwords
usernames_to_try = ["root", "admin", "chirag"]
passwords_to_try = ["Chirag@2308", "chirag@2308", "Chirag%402308", "admin123", "password", ""]

# Test which combination works
import pymysql
working_username = None
working_password = None

for username in usernames_to_try:
    for pwd in passwords_to_try:
        try:
            password = pwd.replace('%40', '@') if pwd else ''
            conn = pymysql.connect(
                host='localhost', 
                user=username, 
                password=password, 
                charset='utf8mb4'
            )
            conn.close()
            working_username = username
            working_password = password
            print(f"[SUCCESS] Working combination found!")
            print(f"  Username: {working_username}")
            print(f"  Password: {working_password if working_password else '(empty)'}")
            break
        except Exception as e:
            continue
    if working_username:
        break

if not working_username:
    print("[ERROR] Could not connect with any username/password combination")
    print("Please check your MySQL credentials")
    print("\nTried:")
    print(f"  Usernames: {', '.join(usernames_to_try)}")
    print(f"  Passwords: {', '.join([p.replace('%40', '@') if p else '(empty)' for p in passwords_to_try])}")
    exit(1)

username = working_username
password = working_password
encoded_password = quote_plus(password) if password else ''

# Construct DATABASE_URL
if encoded_password:
    db_url = f"mysql+pymysql://{username}:{encoded_password}@localhost:3306/hospital_db"
else:
    db_url = f"mysql+pymysql://{username}@localhost:3306/hospital_db"

env_content = f"""DATABASE_URL={db_url}
SECRET_KEY=your-secret-key-change-in-production-make-it-long-and-random-12345
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
HOST=0.0.0.0
PORT=8000
"""

env_path = os.path.join(os.path.dirname(__file__), ".env")
with open(env_path, 'w') as f:
    f.write(env_content)

print(f"[SUCCESS] .env file updated!")
print(f"  DATABASE_URL: {db_url}")
print(f"\nPlease restart your backend server (python run.py)")

