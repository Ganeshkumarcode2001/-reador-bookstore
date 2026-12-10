
import express from "express";
import crypto from "crypto";
import { pool } from "../config/db.js";
import { sendOrderEmails } from "../config/mailer.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Generate unique READOR order number
function generateOrderNumber() {
  return `READOR-${Date.now()}-${crypto
    .randomBytes(3)
    .toString("hex")
    .toUpperCase()}`;
}

// ========================================
// CREATE NEW ORDER
// POST /api/orders
// ========================================

router.post("/", async (req, res) => {
  let connection;

  try {
    const {
      fullName,
      email,
      phone,
      address,
      city,
      state,
      pincode,
      country = "India",
      paymentMethod = "Demo",
      items,
    } = req.body;

    // Validate customer details
    if (
      !fullName?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !address?.trim() ||
      !city?.trim() ||
      !state?.trim() ||
      !pincode?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required delivery details.",
      });
    }

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    // Validate and consolidate cart quantities
    const quantities = new Map();

    for (const item of items) {
      const bookId = Number(item.id);
      const quantity = Number(item.quantity ?? 1);

      if (
        !Number.isInteger(bookId) ||
        bookId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid book ID or quantity.",
        });
      }

      quantities.set(
        bookId,
        (quantities.get(bookId) || 0) + quantity
      );
    }

    connection = await pool.getConnection();

    await connection.beginTransaction();

    // Get actual book details and prices from MySQL
    const orderItems = [];

    for (const [bookId, quantity] of quantities) {
      const [books] = await connection.execute(
        `SELECT id, title, author, price, image
         FROM books
         WHERE id = ?`,
        [bookId]
      );

      if (books.length === 0) {
        throw new Error(`Book with ID ${bookId} was not found.`);
      }

      const book = books[0];
      const price = Number(book.price);

      if (!Number.isFinite(price) || price < 0) {
        throw new Error("Invalid book price in database.");
      }

      orderItems.push({
        bookId: book.id,
        title: book.title,
        author: book.author || "",
        image: book.image || "",
        price,
        quantity,
        lineTotal: price * quantity,
      });
    }

    // Calculate total
    const subtotal = Number(
      orderItems
        .reduce((total, item) => total + item.lineTotal, 0)
        .toFixed(2)
    );

    const shippingCharge = 0;
    const totalAmount = Number(
      (subtotal + shippingCharge).toFixed(2)
    );

    const orderNumber = generateOrderNumber();

    // Insert order
    const [orderResult] = await connection.execute(
      `INSERT INTO orders (
        order_number,
        customer_name,
        customer_email,
        customer_phone,
        address,
        city,
        state,
        pincode,
        country,
        payment_method,
        payment_status,
        subtotal,
        shipping_charge,
        total_amount,
        order_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderNumber,
        fullName.trim(),
        email.trim(),
        phone.trim(),
        address.trim(),
        city.trim(),
        state.trim(),
        pincode.trim(),
        country,
        paymentMethod,
        "pending",
        subtotal,
        shippingCharge,
        totalAmount,
        "Pending",
      ]
    );

    const orderId = orderResult.insertId;

    // Insert individual order items
    for (const item of orderItems) {
      await connection.execute(
        `INSERT INTO order_items (
          order_id,
          book_id,
          book_title,
          author,
          book_image,
          unit_price,
          quantity,
          line_total
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.bookId,
          item.title,
          item.author,
          item.image,
          item.price,
          item.quantity,
          item.lineTotal,
        ]
      );
    }

    // Commit transaction
    await connection.commit();

    // Send order confirmation emails to customer and admin
    let emailSent = false;

    try {
      await sendOrderEmails({
        fullName: fullName.trim(),
        email: email.trim(),
        orderNumber,
        items: orderItems,
        subtotal,
        shippingCharge,
        totalAmount,
        paymentMethod,
      });

      emailSent = true;
      console.log("Order confirmation emails sent:", orderNumber);
    } catch (emailError) {
      console.error(
        "Order saved, but email sending failed:",
        emailError
      );
    }

    return res.status(201).json({
      success: true,
      emailSent,
      message: "Your order has been placed successfully!",
      order: {
        id: orderId,
        orderNumber,
        subtotal,
        shippingCharge,
        totalAmount,
        itemCount: orderItems.reduce(
          (total, item) => total + item.quantity,
          0
        ),
        status: "Pending",
        items: orderItems,
      },
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Order creation error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to place your order.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// ========================================
// GET ALL ORDERS FOR LOGGED-IN CUSTOMER
// GET /api/orders/customer/me
// Requires valid login token
// ========================================

router.get("/customer/me", verifyToken, async (req, res) => {
  try {
    // Use the email from the verified JWT.
    // Never accept a customer email from the URL for this request.
    const email = req.customer.email;

    if (!email) {
      return res.status(401).json({
        success: false,
        message: "Customer login information is missing.",
      });
    }

    const [orders] = await pool.execute(
      `SELECT * FROM orders
       WHERE customer_email = ?
       ORDER BY id DESC`,
      [email]
    );

    // Fetch books for each order
    for (const order of orders) {
      const [items] = await pool.execute(
        `SELECT * FROM order_items
         WHERE order_id = ?`,
        [order.id]
      );

      order.items = items;
    }

    return res.json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Fetch customer orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your orders.",
    });
  }
});

// ========================================
// GET ORDER DETAILS
// GET /api/orders/:orderNumber
// ========================================

router.get("/:orderNumber", async (req, res) => {
  try {
    const { orderNumber } = req.params;

    const [orders] = await pool.execute(
      `SELECT * FROM orders
       WHERE order_number = ?`,
      [orderNumber]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const [items] = await pool.execute(
      `SELECT * FROM order_items
       WHERE order_id = ?`,
      [orders[0].id]
    );

    return res.json({
      success: true,
      order: {
        ...orders[0],
        items,
      },
    });
  } catch (error) {
    console.error("Fetch order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve order details.",
    });
  }
});

export default router;
