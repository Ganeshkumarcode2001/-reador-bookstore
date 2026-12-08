
import express from "express";
import nodemailer from "nodemailer";

const router = express.Router();

function createTransporter() {
  const emailUser = process.env.EMAIL_USER?.trim();
  const emailPass = process.env.EMAIL_PASS?.replace(/\s/g, "");

  if (!emailUser || !emailPass) {
    throw new Error("Email credentials are missing from Render environment.");
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });
}

function escapeHtml(value) {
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
    const { firstName, lastName, phone, email, message } = req.body;

    if (
      !firstName?.trim() ||
      !phone?.trim() ||
      !email?.trim() ||
      !message?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields.",
      });
    }

    const name = `${firstName.trim()} ${lastName?.trim() || ""}`.trim();
    const normalizedEmail = email.trim();

    if (
      name.length > 150 ||
      normalizedEmail.length > 254 ||
      phone.trim().length > 30 ||
      message.trim().length > 5000 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please check your submitted details.",
      });
    }

    const emailUser = process.env.EMAIL_USER.trim();
    const transporter = createTransporter();

    const mailInfo = await transporter.sendMail({
      from: {
        name: "Reador Bookstore Contact Form",
        address: emailUser,
      },
      to: emailUser,
      replyTo: normalizedEmail,
      subject: `New Contact Message from ${name}`,
      text: `
Name: ${name}
Phone: ${phone.trim()}
Email: ${normalizedEmail}

Message:
${message.trim()}
      `,
      html: `
        <div style="font-family:Arial,sans-serif;padding:25px;background:#faf8f4;">
          <div style="max-width:600px;margin:auto;background:#ffffff;padding:30px;border-radius:8px;">
            <h2 style="color:#29241f;">New Reador Contact Message</h2>
            <p><strong>Name:</strong> ${escapeHtml(name)}</p>
            <p><strong>Phone:</strong> ${escapeHtml(phone.trim())}</p>
            <p><strong>Email:</strong> ${escapeHtml(normalizedEmail)}</p>
            <hr />
            <h3>Message</h3>
            <p style="white-space:pre-wrap;">${escapeHtml(message.trim())}</p>
          </div>
        </div>
      `,
    });

    // Email delivery diagnostics
    console.log("CONTACT EMAIL DELIVERY:", {
      messageId: mailInfo.messageId,
      accepted: mailInfo.accepted,
      rejected: mailInfo.rejected,
      response: mailInfo.response,
    });

    const recipient = emailUser.toLowerCase();

    const emailAccepted =
      Array.isArray(mailInfo.accepted) &&
      mailInfo.accepted.some(
        (address) => address.toLowerCase() === recipient
      );

    if (!emailAccepted) {
      throw new Error("SMTP did not accept the contact email.");
    }

    return res.json({
      success: true,
      message: "Your message has been sent successfully!",
    });

  } catch (error) {
    console.error("Contact email error:", {
      message: error.message,
      code: error.code,
      command: error.command,
      response: error.response,
    });

    return res.status(503).json({
      success: false,
      message: "Unable to send your message right now. Please try again later.",
    });
  }
});

export default router;
