// ----------------------------
// server.js (ES Module version)
// ----------------------------

import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Load environment variables from .env
dotenv.config();

// Initialize app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Example route
app.get("/api/patients", (req, res) => {
  const patients = [
    { id: 1, name: "John Doe", age: 30, condition: "Fever" },
    { id: 2, name: "Jane Smith", age: 25, condition: "Flu" },
  ];
  res.json(patients);
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
