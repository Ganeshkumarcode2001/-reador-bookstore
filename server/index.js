
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import booksRouter from "./routes/books.js";
import ordersRouter from "./routes/orders.js";
import authRouter from "./routes/auth.js";
import contactRouter from "./routes/contact.js";

import { pool } from "./config/db.js";

// Load environment variables
dotenv.config();

const app = express();

// ========================================
// CORS CONFIGURATION
// ========================================

const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
  })
);

// ========================================
// MIDDLEWARE
// ========================================

app.use(express.json());

// ========================================
// HOME ROUTE
// ========================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Reador Backend Server Running Successfully!",
  });
});

// ========================================
// DATABASE CONNECTION TEST
// ========================================

app.get("/api/test-db", async (req, res) => {
  try {
    const [result] = await pool.query(
      "SELECT DATABASE() AS database_name"
    );

    res.json({
      success: true,
      message: "MySQL Connected Successfully!",
      database: result[0].database_name,
    });
  } catch (error) {
    console.error("Database connection error:", error);

    res.status(500).json({
      success: false,
      message: "MySQL Connection Failed",
    });
  }
});

// ========================================
// API ROUTES
// ========================================

app.use("/api/books", booksRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/auth", authRouter);
app.use("/api/contact", contactRouter);

// ========================================
// 404 HANDLER
// ========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found.",
  });
});

// ========================================
// GLOBAL ERROR HANDLER
// ========================================

app.use((error, req, res, next) => {
  console.error("Server error:", error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
});

// ========================================
// START SERVER
// ========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Reador API running on port ${PORT}`);
});
