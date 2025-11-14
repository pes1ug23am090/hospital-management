# 🚀 QUICK SETUP - 5 MINUTES TO RUNNING!

## Step 1: Update Database Password in `.env`

**Open `backend/.env` file and update this line:**
```
DATABASE_URL=mysql+pymysql://root:YOUR_MYSQL_PASSWORD@localhost:3306/hospital_db
```

**Replace `YOUR_MYSQL_PASSWORD` with your actual MySQL password.**

**If your password has special characters like `@`, encode them:**
- `@` becomes `%40`
- Example: If password is `Chirag@2308`, use `Chirag%402308`

## Step 2: Create Database (One-time)

Open MySQL and run:
```sql
CREATE DATABASE IF NOT EXISTS hospital_db;
```

## Step 3: Run Setup Script

```powershell
cd backend
python init_db.py
```

This will:
- ✅ Create all database tables
- ✅ Create admin user (username: `admin`, password: `admin123`)

## Step 4: Start Backend

```powershell
cd backend
python run.py
```

Keep this running!

## Step 5: Start Frontend (New Terminal)

```powershell
cd frontend
npm install
# Create .env file with: VITE_API_URL=http://localhost:8000
npm run dev
```

## Step 6: Login

Open browser: `http://localhost:5173`
- Username: `admin`
- Password: `admin123`

---

## ⚡ If Database Connection Fails:

1. Check MySQL is running
2. Verify password in `backend/.env` matches your MySQL root password
3. Make sure `hospital_db` database exists

## 📝 Your Project is Complete!

All code is done. Just need to:
1. Set correct database password
2. Run the setup script
3. Start both servers

**You're ready to submit!** 🎉

