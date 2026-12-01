import { Router } from "express";
import { pool } from "../config/db.js";

const router = Router();

// Requires the `books` table to be created in reador_db.
router.get("/", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM books ORDER BY id DESC");
    res.json(rows);
  } catch (error) {
    console.error("GET /api/books:", error.message);
    res.status(500).json({
      message: "Could not load books. Check your MySQL connection and books table."
    });
  }
});

export default router;
