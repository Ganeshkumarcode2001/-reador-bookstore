
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { OAuth2Client } from "google-auth-library";

import { pool } from "../config/db.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate authentication token
function generateToken(customer) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return jwt.sign(
    { id: customer.id, email: customer.email },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
}

// Create Gmail transporter using the same credentials as order emails
function createTransporter() {
  const emailUser = process.env.EMAIL_USER?.trim();
  const emailPass = process.env.EMAIL_PASS?.replace(/\s/g, "");

  if (!emailUser || !emailPass) {
    throw new Error("EMAIL_USER or EMAIL_PASS is missing from Render.");
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });
}

// CUSTOMER REGISTRATION
// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { full_name, email, phone, password } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    const normalizedName = String(full_name).trim();
    const normalizedEmail = String(email).trim().toLowerCase();

    if (!normalizedName || normalizedName.length > 150) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid name.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 72 characters.",
      });
    }

    const [existing] = await pool.execute(
      "SELECT id FROM customers WHERE email = ?",
      [normalizedEmail]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [result] = await pool.execute(
      `INSERT INTO customers
       (full_name, email, phone, password_hash)
       VALUES (?, ?, ?, ?)`,
      [
        normalizedName,
        normalizedEmail,
        phone ? String(phone).trim() : null,
        passwordHash,
      ]
    );

    const customer = {
      id: result.insertId,
      full_name: normalizedName,
      email: normalizedEmail,
    };

    const token = generateToken(customer);

    return res.status(201).json({
      success: true,
      message: "Account created successfully!",
      token,
      customer,
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create account. Please try again.",
    });
  }
});

// CUSTOMER LOGIN
// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const [customers] = await pool.execute(
      `SELECT id, full_name, email, phone, password_hash
       FROM customers
       WHERE email = ?`,
      [normalizedEmail]
    );

    if (customers.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const customer = customers[0];

    const passwordMatch = await bcrypt.compare(
      password,
      customer.password_hash
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(customer);

    return res.json({
      success: true,
      message: "Login successful!",
      token,
      customer: {
        id: customer.id,
        full_name: customer.full_name,
        email: customer.email,
        phone: customer.phone,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to login. Please try again.",
    });
  }
});

// FORGOT PASSWORD
// POST /api/auth/forgot-password
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please enter your email address.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const [customers] = await pool.execute(
      "SELECT id, full_name, email FROM customers WHERE email = ?",
      [normalizedEmail]
    );

    const [[dbInfo]] = await pool.query(
      "SELECT DATABASE() AS databaseName"
    );

    console.log("READOR FORGOT PASSWORD DIAGNOSTIC:", {
      database: dbInfo.databaseName,
      customerFound: customers.length > 0,
    });

    const genericMessage =
      "If an account exists for this email, a password reset link will be sent.";

    if (customers.length === 0) {
      return res.json({
        success: true,
        message: genericMessage,
      });
    }

    const customer = customers[0];

    // Generate secure reset token
    const resetToken = crypto.randomBytes(32).toString("hex");

    const tokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // Delete previous reset tokens
    await pool.execute(
      "DELETE FROM password_reset_tokens WHERE customer_id = ?",
      [customer.id]
    );

    // Save new token hash
    await pool.execute(
      `INSERT INTO password_reset_tokens
       (customer_id, token_hash, expires_at)
       VALUES (?, ?, ?)`,
      [customer.id, tokenHash, expiresAt]
    );

    const clientUrl = (
      process.env.CLIENT_URL || "http://localhost:5173"
    ).replace(/\/$/, "");

    const resetLink =
      `${clientUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;

    try {
      const transporter = createTransporter();

      const mailInfo = await transporter.sendMail({
        from: {
          name: "Reador Bookstore",
          address: process.env.EMAIL_USER.trim(),
        },

        to: customer.email,

        subject: "Reset your Reador password",

        text: `Hello ${customer.full_name},

We received a request to reset your Reador password.

Open this link to create a new password:
${resetLink}

This link expires in 15 minutes and can only be used once.

If you did not request this, you can ignore this email.

Reador Bookstore`,

        html: `
          <div style="font-family:Arial,sans-serif;background:#f8f5ef;padding:30px;">
            <div style="max-width:560px;margin:auto;background:#ffffff;padding:35px;border-radius:8px;">

              <h1 style="color:#9b7048;text-align:center;">reador.</h1>

              <h2 style="color:#29251f;">Reset your password</h2>

              <p>Hello ${customer.full_name},</p>

              <p>
                We received a request to reset your Reador account password.
              </p>

              <p style="text-align:center;margin:30px 0;">
                <a
                  href="${resetLink}"
                  style="background:#9b7048;color:#fff;padding:14px 28px;text-decoration:none;border-radius:4px;display:inline-block;"
                >
                  Reset Password
                </a>
              </p>

              <p>
                This link expires in <strong>15 minutes</strong>
                and can only be used once.
              </p>

              <p>
                If you did not request this, you can ignore this email.
              </p>

              <p style="color:#777;">Reador Bookstore</p>

            </div>
          </div>
        `,
      });

      // Log delivery information without exposing the reset token
      console.log("Reador password-reset email result:", {
        messageId: mailInfo.messageId,
        accepted: mailInfo.accepted,
        rejected: mailInfo.rejected,
        response: mailInfo.response,
        recipient: customer.email,
      });

      const emailAccepted =
        Array.isArray(mailInfo.accepted) &&
        mailInfo.accepted.some(
          (address) =>
            String(address).toLowerCase() === customer.email.toLowerCase()
        );

      if (!emailAccepted) {
        throw new Error(
          "SMTP did not accept the customer's email address."
        );
      }
    } catch (mailError) {
      // Delete token if sending fails
      await pool.execute(
        "DELETE FROM password_reset_tokens WHERE token_hash = ?",
        [tokenHash]
      );

      console.error("Reador password-reset email error:", {
        message: mailError.message,
        code: mailError.code,
        command: mailError.command,
        response: mailError.response,
        recipient: customer.email,
      });

      return res.status(503).json({
        success: false,
        message:
          "Unable to send the reset email right now. Please try again later.",
      });
    }

    return res.json({
      success: true,
      message: genericMessage,
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process your request. Please try again.",
    });
  }
});

// RESET PASSWORD
// POST /api/auth/reset-password
router.post("/reset-password", async (req, res) => {
  let connection;

  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: "Reset token and new password are required.",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 72 characters.",
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    connection = await pool.getConnection();

    await connection.beginTransaction();

    const [tokens] = await connection.execute(
      `SELECT id, customer_id
       FROM password_reset_tokens
       WHERE token_hash = ?
         AND used_at IS NULL
         AND expires_at > NOW()
       LIMIT 1
       FOR UPDATE`,
      [tokenHash]
    );

    if (tokens.length === 0) {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message:
          "This reset link is invalid or expired. Please request a new one.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await connection.execute(
      "UPDATE customers SET password_hash = ? WHERE id = ?",
      [passwordHash, tokens[0].customer_id]
    );

    await connection.execute(
      "UPDATE password_reset_tokens SET used_at = NOW() WHERE id = ?",
      [tokens[0].id]
    );

    // Delete other reset links
    await connection.execute(
      `DELETE FROM password_reset_tokens
       WHERE customer_id = ? AND id <> ?`,
      [tokens[0].customer_id, tokens[0].id]
    );

    await connection.commit();

    return res.json({
      success: true,
      message: "Password updated successfully!",
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Reset password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password. Please try again.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// CUSTOMER PROFILE
// GET /api/auth/profile
router.get("/profile", verifyToken, async (req, res) => {
  try {
    const [customers] = await pool.execute(
      `SELECT
        id,
        full_name,
        email,
        phone,
        address,
        city,
        pincode,
        created_at
       FROM customers
       WHERE id = ?`,
      [req.customer.id]
    );

    if (customers.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer account not found.",
      });
    }

    return res.json({
      success: true,
      customer: customers[0],
    });
  } catch (error) {
    console.error("Profile fetch error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve customer profile.",
    });
  }
});

// UPDATE CUSTOMER PROFILE
// PUT /api/auth/profile
router.put("/profile", verifyToken, async (req, res) => {
  try {
    const { full_name, phone, address, city, pincode } = req.body;

    if (!full_name || !String(full_name).trim()) {
      return res.status(400).json({
        success: false,
        message: "Full name is required.",
      });
    }

    const normalizedName = String(full_name).trim();
    const normalizedPhone = phone ? String(phone).trim() : null;
    const normalizedAddress = address ? String(address).trim() : null;
    const normalizedCity = city ? String(city).trim() : null;
    const normalizedPincode = pincode ? String(pincode).trim() : null;

    if (normalizedName.length > 150) {
      return res.status(400).json({
        success: false,
        message: "Name must not exceed 150 characters.",
      });
    }

    if (normalizedPhone && normalizedPhone.length > 20) {
      return res.status(400).json({
        success: false,
        message: "Phone number must not exceed 20 characters.",
      });
    }

    if (normalizedAddress && normalizedAddress.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Address must not exceed 500 characters.",
      });
    }

    if (normalizedCity && normalizedCity.length > 100) {
      return res.status(400).json({
        success: false,
        message: "City must not exceed 100 characters.",
      });
    }

    if (normalizedPincode && normalizedPincode.length > 20) {
      return res.status(400).json({
        success: false,
        message: "Pincode must not exceed 20 characters.",
      });
    }

    await pool.execute(
      `UPDATE customers
       SET
         full_name = ?,
         phone = ?,
         address = ?,
         city = ?,
         pincode = ?
       WHERE id = ?`,
      [
        normalizedName,
        normalizedPhone,
        normalizedAddress,
        normalizedCity,
        normalizedPincode,
        req.customer.id,
      ]
    );

    const [customers] = await pool.execute(
      `SELECT
        id,
        full_name,
        email,
        phone,
        address,
        city,
        pincode,
        created_at
       FROM customers
       WHERE id = ?`,
      [req.customer.id]
    );

    return res.json({
      success: true,
      message: "Profile updated successfully!",
      customer: customers[0],
    });
  } catch (error) {
    console.error("Profile update error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update customer profile.",
    });
  }
});

// GOOGLE CUSTOMER LOGIN / REGISTRATION
// POST /api/auth/google
router.post("/google", async (req, res) => {
  try {
    const { credential } = req.body;

    if (!process.env.GOOGLE_CLIENT_ID) {
      console.error("GOOGLE_CLIENT_ID is not configured.");

      return res.status(500).json({
        success: false,
        message: "Google sign-in is not configured on the server.",
      });
    }

    if (!credential || typeof credential !== "string") {
      return res.status(400).json({
        success: false,
        message: "Google credential is required.",
      });
    }

    // Verify the ID token with Google
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const googleUser = ticket.getPayload();

    if (
      !googleUser ||
      !googleUser.email ||
      googleUser.email_verified !== true
    ) {
      return res.status(401).json({
        success: false,
        message: "Google account email could not be verified.",
      });
    }

    const normalizedEmail = googleUser.email.trim().toLowerCase();

    const fullName = String(
      googleUser.name || googleUser.given_name || "Reador Customer"
    )
      .trim()
      .slice(0, 150);

    // Check whether this Google email already belongs to a customer
    let [customers] = await pool.execute(
      `SELECT id, full_name, email, phone
       FROM customers
       WHERE email = ?
       LIMIT 1`,
      [normalizedEmail]
    );

    // Create a new Google customer if no account exists
    if (customers.length === 0) {
      try {
        const [result] = await pool.execute(
          `INSERT INTO customers
           (full_name, email, phone, password_hash)
           VALUES (?, ?, NULL, NULL)`,
          [fullName, normalizedEmail]
        );

        customers = [
          {
            id: result.insertId,
            full_name: fullName,
            email: normalizedEmail,
            phone: null,
          },
        ];
      } catch (insertError) {
        // Handle simultaneous registration attempts for the same email
        if (insertError.code !== "ER_DUP_ENTRY") {
          throw insertError;
        }

        [customers] = await pool.execute(
          `SELECT id, full_name, email, phone
           FROM customers
           WHERE email = ?
           LIMIT 1`,
          [normalizedEmail]
        );

        if (customers.length === 0) {
          throw insertError;
        }
      }
    }

    const customer = customers[0];
    const token = generateToken(customer);

    return res.json({
      success: true,
      message: "Google sign-in successful!",
      token,
      customer: {
        id: customer.id,
        full_name: customer.full_name,
        email: customer.email,
        phone: customer.phone,
      },
    });
  } catch (error) {
    console.error("Google authentication error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Google sign-in failed. Please try again.",
    });
  }
});

export default router;
