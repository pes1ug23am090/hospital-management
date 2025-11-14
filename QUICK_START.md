# 🚀 QUICK START - Complete Setup in 5 Minutes

## ⚠️ CRITICAL: Update Database Password

**You MUST update `backend/.env` file with your MySQL password!**

1. Open `backend/.env` in Notepad
2. Change this line:
   ```
   DATABASE_URL=mysql+pymysql://root:password@localhost:3306/hospital_db
   ```
   To (replace `Chirag@2308` with YOUR actual MySQL password, and `%40` encodes the `@`):
   ```
   DATABASE_URL=mysql+pymysql://root:Chirag%402308@localhost:3306/hospital_db
   ```
3. Save the file

## Step 1: Create Database (if not done)

Open MySQL and run:
```sql
CREATE DATABASE IF NOT EXISTS hospital_db;
```

## Step 2: Initialize Database & Create Admin

Run this command:
```powershell
cd C:\Users\LENOVO\hospital-management\backend
python init_db.py
```

You should see:
- "Tables created successfully!"
- "Admin user created successfully!"

## Step 3: Start Backend Server

```powershell
cd C:\Users\LENOVO\hospital-management\backend
python run.py
```

Keep this running! You should see: `INFO: Uvicorn running on http://0.0.0.0:8000`

## Step 4: Start Frontend

Open a **NEW** PowerShell window:

```powershell
cd C:\Users\LENOVO\hospital-management\frontend

# Create .env file (if not exists)
echo VITE_API_URL=http://localhost:8000 > .env

# Install dependencies (first time only)
npm install

# Start frontend
npm run dev
```

## Step 5: Login

1. Open browser: `http://localhost:5173`
2. Login with:
   - **Username:** `admin`
   - **Password:** `admin123`

## ✅ You're Done!

Your hospital management system is now running!

---

## 🔧 Troubleshooting

**"Access denied" error?**
- Check `backend/.env` has correct MySQL password
- Make sure MySQL is running
- Verify database `hospital_db` exists

**Frontend can't connect?**
- Check backend is running on port 8000
- Verify `frontend/.env` has `VITE_API_URL=http://localhost:8000`

**Port already in use?**
- Change port in `backend/.env`: `PORT=8001`
- Update `frontend/.env`: `VITE_API_URL=http://localhost:8001`

