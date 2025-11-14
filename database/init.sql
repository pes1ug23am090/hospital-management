-- =========================================================
-- CLEAN HOSPITAL MANAGEMENT DATABASE SCHEMA
-- =========================================================

DROP DATABASE IF EXISTS hospital_db;
CREATE DATABASE hospital_db;
USE hospital_db;

-- Disable FK checks for setup
SET FOREIGN_KEY_CHECKS = 0;

-- ==============================
-- USERS TABLE
-- ==============================
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'doctor', 'nurse', 'patient') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==============================
-- DOCTOR TABLE
-- ==============================
CREATE TABLE doctor (
    doctor_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    name VARCHAR(100) NOT NULL,
    specialization VARCHAR(100),
    phone VARCHAR(20),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ==============================
-- NURSE TABLE
-- ==============================
CREATE TABLE nurse (
    nurse_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    name VARCHAR(100) NOT NULL,
    department VARCHAR(100),
    phone VARCHAR(20),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ==============================
-- PATIENT TABLE
-- ==============================
CREATE TABLE patient (
    patient_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    name VARCHAR(100) NOT NULL,
    age INT,
    gender ENUM('Male', 'Female', 'Other'),
    address VARCHAR(255),
    phone VARCHAR(20),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ==============================
-- OPERATION THEATRE
-- ==============================
CREATE TABLE operation_theatre (
    theatre_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    capacity INT DEFAULT 1,
    availability BOOLEAN DEFAULT TRUE
);

-- ==============================
-- MEDICATION TABLE
-- ==============================
CREATE TABLE medications (
    medication_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT
);

-- ==============================
-- TREATMENT TABLE
-- ==============================
CREATE TABLE treatment (
    treatment_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT,
    doctor_id INT,
    diagnosis TEXT,
    start_date DATE,
    end_date DATE,
    FOREIGN KEY (patient_id) REFERENCES patient(patient_id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctor(doctor_id) ON DELETE SET NULL
);

-- ==============================
-- VISIT TABLE
-- ==============================
CREATE TABLE visit (
    visit_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT,
    doctor_id INT,
    visit_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    FOREIGN KEY (patient_id) REFERENCES patient(patient_id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctor(doctor_id) ON DELETE SET NULL
);

-- ==============================
-- PAYMENT TABLE
-- ==============================
CREATE TABLE payment (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT,
    amount DECIMAL(10,2),
    payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    method ENUM('cash', 'card', 'upi'),
    FOREIGN KEY (patient_id) REFERENCES patient(patient_id) ON DELETE CASCADE
);

-- ==============================
-- ADMIN TABLE
-- ==============================
CREATE TABLE admin (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Re-enable FK checks
SET FOREIGN_KEY_CHECKS = 1;

-- ==============================
-- SAMPLE DATA
-- ==============================
INSERT INTO users (username, password, role) VALUES
('admin1', 'adminpass', 'admin'),
('dr_john', 'docpass', 'doctor'),
('nurse_amy', 'nursepass', 'nurse'),
('pat_jane', 'patientpass', 'patient');

INSERT INTO doctor (user_id, name, specialization, phone)
VALUES (2, 'Dr. John Smith', 'Cardiology', '9876543210');

INSERT INTO nurse (user_id, name, department, phone)
VALUES (3, 'Nurse Amy Johnson', 'Cardiology', '9876509876');

INSERT INTO patient (user_id, name, age, gender, address, phone)
VALUES (4, 'Jane Doe', 29, 'Female', '123 Health Street', '9988776655');

INSERT INTO operation_theatre (name, capacity)
VALUES ('Main OT', 2);

INSERT INTO medications (name, description)
VALUES ('Paracetamol', 'Pain relief and fever reducer');

INSERT INTO treatment (patient_id, doctor_id, diagnosis, start_date, end_date)
VALUES (1, 1, 'High Fever', '2025-11-10', '2025-11-12');

INSERT INTO visit (patient_id, doctor_id, notes)
VALUES (1, 1, 'Follow-up visit after treatment');

INSERT INTO payment (patient_id, amount, method)
VALUES (1, 500.00, 'cash');

INSERT INTO admin (user_id, name, phone)
VALUES (1, 'Super Admin', '9876123456');
