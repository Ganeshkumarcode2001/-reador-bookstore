
import express from "express";
import { sendEmail } from "../config/mailer.js";

const router = express.Router();

// Escape HTML to protect the email template.
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

// POST /api/contact
router.post("/", async (req, res) => {
  try {
    const { firstName, lastName, phone, email, message } = req.body || {};

    // Validate required fields.
    if (
      typeof firstName !== "string" ||
      typeof phone !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string" ||
      !firstName.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields.",
      });
    }

    // Clean submitted information.
    const cleanFirstName = firstName.trim();
    const cleanLastName =
      typeof lastName === "string" ? lastName.trim() : "";

    const name = `${cleanFirstName} ${cleanLastName}`.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();
    const normalizedMessage = message.trim();

    // Validate submitted information.
    if (
      name.length > 150 ||
      normalizedEmail.length > 254 ||
      normalizedPhone.length > 30 ||
      normalizedMessage.length > 5000 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please check your submitted details.",
      });
    }

    // Get the admin email from environment variables.
    const recipient =
      process.env.ADMIN_EMAIL?.trim() ||
      process.env.EMAIL_USER?.trim();

    if (!recipient) {
      throw new Error(
        "ADMIN_EMAIL or EMAIL_USER is missing from environment variables."
      );
    }

    // Escape customer information for HTML.
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(normalizedEmail);
    const safePhone = escapeHtml(normalizedPhone);
    const safeMessage = escapeHtml(normalizedMessage);

    // Send contact email using Resend.
    const result = await sendEmail({
      to: recipient,
      replyTo: normalizedEmail,
      subject: `New Reador Contact Message from ${name}`,

      text: `
NEW READOR CONTACT MESSAGE

Name: ${name}
Phone: ${normalizedPhone}
Email: ${normalizedEmail}

Message:
${normalizedMessage}
      `,

      html: `
        <div style="
          font-family:Arial,sans-serif;
          padding:25px;
          background:#faf8f4;
          color:#29241f;
        ">
          <div style="
            max-width:600px;
            margin:auto;
            background:#ffffff;
            padding:30px;
            border-radius:8px;
          ">
            <h2 style="color:#9b7048;">
              New Reador Contact Message
            </h2>

            <p><strong>Name:</strong> ${safeName}</p>

            <p><strong>Phone:</strong> ${safePhone}</p>

            <p><strong>Email:</strong> ${safeEmail}</p>

            <hr style="
              border:0;
              border-top:1px solid #eee;
            " />

            <h3>Customer Message</h3>

            <p style="
              white-space:pre-wrap;
              line-height:1.7;
            ">${safeMessage}</p>

            <hr style="
              border:0;
              border-top:1px solid #eee;
            " />

            <p style="font-size:12px;color:#888;">
              This message was submitted through the Reador Bookstore
              Contact Us form.
            </p>
          </div>
        </div>
      `,
    });

    console.log("Reador contact email accepted:", {
      emailId: result?.id,
      recipient,
    });

    return res.status(200).json({
      success: true,
      message: "Your message has been sent successfully!",
    });

  } catch (error) {
    console.error("Reador contact email error:", {
      message: error.message,
    });

    return res.status(503).json({
      success: false,
      message:
        "Unable to send your message right now. Please try again later.",
    });
  }
});

export default router;
