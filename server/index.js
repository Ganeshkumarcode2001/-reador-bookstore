
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import booksRouter from "./routes/books.js";
import ordersRouter from "./routes/orders.js";
import authRouter from "./routes/auth.js";
import contactRouter from "./routes/contact.js";

import { pool } from "./config/db.js";

dotenv.config(); 

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Reador Backend Server Running Successfully!"
  });
});

app.get("/api/test-db", async (req, res) => {
  try {
    const [result] = await pool.query(
      "SELECT DATABASE() AS database_name"
    );

    res.json({
      message: "MySQL Connected Successfully!",
      database: result[0].database_name
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "MySQL Connection Failed",
      error: error.message
    });
  }
});

app.use("/api/books", booksRouter); 
app.use("/api/orders", ordersRouter);
app.use("/api/auth", authRouter);
app.use("/api/contact", contactRouter);
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Reador API running on port ${PORT}`);
});
