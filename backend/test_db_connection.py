"""Test database connection with different password formats"""
import pymysql
import sys

# Try different password formats
passwords_to_try = [
    "Chirag@2308",      # Original
    "chirag@2308",      # Lowercase
    "Chirag%402308",    # URL encoded
    "chirag%402308",    # URL encoded lowercase
]

print("Testing MySQL connection...")
print("=" * 50)

for pwd in passwords_to_try:
    try:
        print(f"\nTrying password: {pwd.replace('@', '@').replace('%40', '@')}")
        connection = pymysql.connect(
            host='localhost',
            user='root',
            password=pwd.replace('%40', '@'),  # Decode for pymysql
            database='hospital_db',
            charset='utf8mb4'
        )
        print(f"[SUCCESS] Password works: {pwd}")
        connection.close()
        print(f"\n[SUCCESS] Use this in your .env file:")
        print(f"DATABASE_URL=mysql+pymysql://root:{pwd}@localhost:3306/hospital_db")
        sys.exit(0)
    except pymysql.err.OperationalError as e:
        print(f"[FAILED] {e.args[1]}")
    except Exception as e:
        print(f"[ERROR] {e}")

print("\n" + "=" * 50)
print("[FAILED] None of the password formats worked.")
print("\nPlease check:")
print("1. MySQL is running")
print("2. Database 'hospital_db' exists")
print("3. Your MySQL root password")
print("4. Try connecting manually: mysql -u root -p")

