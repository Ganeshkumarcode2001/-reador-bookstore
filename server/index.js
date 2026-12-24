
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

import booksRouter from "./routes/books.js";
import ordersRouter from "./routes/orders.js";
import authRouter from "./routes/auth.js";
import contactRouter from "./routes/contact.js";
import adminRouter from "./routes/admin.js";
import pageContentRouter from "./routes/pageContent.js";

import { pool } from "./config/db.js";
import connectMongoDB from "./config/mongodb.js";

// ========================================
// LOAD ENVIRONMENT VARIABLES
// ========================================

dotenv.config();

const app = express();

// ========================================
// CORS CONFIGURATION
// ========================================

const allowedOrigins = [
  // Customer frontend
  "http://localhost:5173",
  "http://127.0.0.1:5173",

  // Admin CMS
  "http://localhost:5174",
  "http://127.0.0.1:5174",

  // Production customer website
  "https://reador-bookstore.vercel.app",

  // Environment configuration
  process.env.CLIENT_URL,
].filter(Boolean);

// Allow official Reador Vercel preview deployments.
const isAllowedVercelPreview = (origin) => {
  return /^https:\/\/reador-bookstore-[a-z0-9-]+-reador\.vercel\.app$/i.test(
    origin
  );
};

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header.
    if (!origin) {
      return callback(null, true);
    }

    // Check approved frontend origins.
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // Allow official Vercel preview deployments.
    if (isAllowedVercelPreview(origin)) {
      return callback(null, true);
    }

    console.warn("Blocked by CORS:", origin);

    return callback(new Error("Not allowed by CORS"));
  },

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
  ],

  credentials: true,

  optionsSuccessStatus: 204,
};

// Apply CORS middleware.
app.use(cors(corsOptions));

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
// MYSQL CONNECTION TEST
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
    console.error("MySQL connection error:", error);

    res.status(500).json({
      success: false,
      message: "MySQL Connection Failed",
    });
  }
});

// ========================================
// MONGODB CONNECTION TEST
// ========================================

app.get("/api/test-mongodb", (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;

  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    message: isConnected
      ? "MongoDB Connected Successfully!"
      : "MongoDB Not Connected",
    database: mongoose.connection.name || null,
  });
});

// ========================================
// API ROUTES
// ========================================

app.use("/api/books", booksRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/auth", authRouter);
app.use("/api/contact", contactRouter);

// Admin authentication and management.
app.use("/api/admin", adminRouter);

// Website CMS content management.
app.use("/api/page-content", pageContentRouter);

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

const startServer = async () => {
  try {
    // Connect MongoDB before starting the server.
    await connectMongoDB();

    app.listen(PORT, () => {
      console.log("------------------------------------");
      console.log("Reador Backend Started Successfully");
      console.log("------------------------------------");
      console.log(`API Server: http://localhost:${PORT}`);
      console.log("Customer: http://localhost:5173");
      console.log("Admin CMS: http://localhost:5174");
      console.log("------------------------------------");
    });
  } catch (error) {
    console.error(
      "Unable to start Reador server:",
      error.message
    );

    process.exit(1);
  }
};

startServer();
