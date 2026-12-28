
import { Router } from "express";
import { pool } from "../config/db.js";
import { protectAdmin } from "../middleware/adminAuthMiddleware.js";

const router = Router();

// Helper: Validate book ID
const isValidId = (id) => {
  return Number.isInteger(Number(id)) && Number(id) > 0;
};

// Helper: Validate price
const isValidPrice = (value) => {
  return value !== undefined &&
    value !== null &&
    value !== "" &&
    Number.isFinite(Number(value)) &&
    Number(value) >= 0;
};

// Helper: Validate stock
const isValidStock = (value) => {
  return Number.isInteger(Number(value)) && Number(value) >= 0;
};

// PUBLIC: Get active books for customer Shop and Home pages.
// Keep the response as a plain array for existing frontend compatibility.
router.get("/", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM books WHERE is_active = 1 ORDER BY id DESC"
    );

    res.json(rows);
  } catch (error) {
    console.error("GET /api/books:", error.message);

    res.status(500).json({
      message: "Could not load books. Check your MySQL connection and books table."
    });
  }
});

// ADMIN: Get all books, including inactive books.
router.get("/admin", protectAdmin, async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM books ORDER BY id DESC"
    );

    res.json(rows);
  } catch (error) {
    console.error("GET /api/books/admin:", error.message);

    res.status(500).json({
      message: "Could not load admin books."
    });
  }
});

// ADMIN: Add a new book.
router.post("/", protectAdmin, async (req, res) => {
  try {
    const {
      title,
      author,
      price,
      original_price,
      image,
      description,
      category,
      stock,
      is_active
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({
        message: "Book title is required."
      });
    }

    if (!isValidPrice(price)) {
      return res.status(400).json({
        message: "Enter a valid selling price."
      });
    }

    if (
      original_price !== undefined &&
      original_price !== null &&
      original_price !== "" &&
      !isValidPrice(original_price)
    ) {
      return res.status(400).json({
        message: "Enter a valid original price."
      });
    }

    if (original_price !== undefined &&
        original_price !== null &&
        original_price !== "" &&
        Number(original_price) < Number(price)) {
      return res.status(400).json({
        message: "Original price cannot be lower than selling price."
      });
    }

    const bookStock = stock === undefined ? 0 : Number(stock);

    if (!isValidStock(bookStock)) {
      return res.status(400).json({
        message: "Stock must be a non-negative whole number."
      });
    }

    const activeStatus =
      is_active === undefined ? 1 : Number(Boolean(is_active));

    const [result] = await pool.query(
      `INSERT INTO books
      (title, author, price, original_price, image, description,
       category, stock, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(title).trim(),
        author || null,
        Number(price),
        original_price === "" || original_price === undefined
          ? null
          : original_price,
        image || null,
        description || null,
        category || null,
        bookStock,
        activeStatus
      ]
    );

    const [rows] = await pool.query(
      "SELECT * FROM books WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json({
      message: "Book added successfully.",
      book: rows[0]
    });
  } catch (error) {
    console.error("POST /api/books:", error.message);

    res.status(500).json({
      message: "Could not add book."
    });
  }
});

// ADMIN: Update book details, prices, category, stock and availability.
router.put("/:id", protectAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid book ID."
      });
    }

    const allowedFields = [
      "title",
      "author",
      "price",
      "original_price",
      "image",
      "description",
      "category",
      "stock",
      "is_active"
    ];

    const updates = [];

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates.push(field);
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({
        message: "No book details were provided to update."
      });
    }

    const [existingRows] = await pool.query(
      "SELECT * FROM books WHERE id = ?",
      [id]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({
        message: "Book not found."
      });
    }

    const existing = existingRows[0];
    const updated = { ...existing };

    for (const field of updates) {
      updated[field] = req.body[field];
    }

    if (!String(updated.title || "").trim()) {
      return res.status(400).json({
        message: "Book title is required."
      });
    }

    if (!isValidPrice(updated.price)) {
      return res.status(400).json({
        message: "Enter a valid selling price."
      });
    }

    if (
      updated.original_price !== null &&
      updated.original_price !== undefined &&
      updated.original_price !== "" &&
      !isValidPrice(updated.original_price)
    ) {
      return res.status(400).json({
        message: "Enter a valid original price."
      });
    }

    if (
      updated.original_price !== null &&
      updated.original_price !== undefined &&
      updated.original_price !== "" &&
      Number(updated.original_price) < Number(updated.price)
    ) {
      return res.status(400).json({
        message: "Original price cannot be lower than selling price."
      });
    }

    if (!isValidStock(updated.stock)) {
      return res.status(400).json({
        message: "Stock must be a non-negative whole number."
      });
    }

    if (![0, 1, true, false, "0", "1"].includes(updated.is_active)) {
      return res.status(400).json({
        message: "Availability must be active or inactive."
      });
    }

    const values = updates.map((field) => {
      if (field === "title") {
        return String(updated[field]).trim();
      }

      if (field === "price" || field === "original_price") {
        return updated[field] === "" ? null : updated[field];
      }

      if (field === "stock") {
        return Number(updated[field]);
      }

      if (field === "is_active") {
        return Number(Boolean(
          updated[field] === true ||
          updated[field] === 1 ||
          updated[field] === "1"
        ));
      }

      return updated[field] === "" ? null : updated[field];
    });

    const setClause = updates.map((field) => `${field} = ?`).join(", ");

    await pool.query(
      `UPDATE books SET ${setClause} WHERE id = ?`,
      [...values, id]
    );

    const [rows] = await pool.query(
      "SELECT * FROM books WHERE id = ?",
      [id]
    );

    res.json({
      message: "Book updated successfully.",
      book: rows[0]
    });
  } catch (error) {
    console.error("PUT /api/books/:id:", error.message);

    res.status(500).json({
      message: "Could not update book."
    });
  }
});

// ADMIN: Deactivate a book instead of permanently deleting it.
// This helps preserve historical order records.
router.delete("/:id", protectAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid book ID."
      });
    }

    const [result] = await pool.query(
      "UPDATE books SET is_active = 0 WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Book not found."
      });
    }

    res.json({
      message: "Book deactivated successfully."
    });
  } catch (error) {
    console.error("DELETE /api/books/:id:", error.message);

    res.status(500).json({
      message: "Could not deactivate book."
    });
  }
});

export default router;
