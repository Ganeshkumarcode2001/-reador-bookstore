
// ========================================
// READOR EMAIL SERVICE - RESEND
// ========================================

const RESEND_API_URL = "https://api.resend.com/emails";

const EMAIL_FROM =
  process.env.RESEND_FROM_EMAIL ||
  "Reador Bookstore <onboarding@resend.dev>";

// Escape dynamic values before inserting them into HTML.
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

// ========================================
// SEND EMAIL USING RESEND API
// ========================================

export async function sendEmail({ to, subject, text, html }) {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is missing from Render.");
  }

  if (!to || !subject || (!text && !html)) {
    throw new Error("Email recipient, subject and content are required.");
  }

  const response = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: EMAIL_FROM,
      to: Array.isArray(to) ? to : [to],
      subject,
      ...(text ? { text } : {}),
      ...(html ? { html } : {}),
    }),
  });

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("Resend returned an invalid email response.");
  }

  if (!response.ok) {
    console.error("Resend email API error:", {
      status: response.status,
      message: result.message || result.error || "Email delivery failed.",
    });

    throw new Error(
      result.message ||
      result.error ||
      `Resend email request failed with status ${response.status}.`
    );
  }

  console.log("Reador email accepted by Resend:", {
    emailId: result.id,
    recipient: Array.isArray(to) ? to : [to],
  });

  return {
    id: result.id,
    messageId: result.id,
    accepted: Array.isArray(to) ? to : [to],
  };
}

// ========================================
// SEND ORDER EMAILS
// ========================================

export async function sendOrderEmails(order) {
  const {
    fullName,
    email,
    orderNumber,
    items,
    subtotal,
    shippingCharge,
    totalAmount,
    paymentMethod,
  } = order;

  if (!email || !orderNumber || !Array.isArray(items)) {
    throw new Error("Invalid order email information.");
  }

  const safeName = escapeHtml(fullName);
  const safeEmail = escapeHtml(email);
  const safeOrderNumber = escapeHtml(orderNumber);
  const safePaymentMethod = escapeHtml(paymentMethod);

  const itemRows = items
    .map((item) => {
      const title = escapeHtml(item.title);
      const quantity = Number(item.quantity) || 0;
      const lineTotal = Number(item.lineTotal) || 0;

      return `
        <tr>
          <td>${title}</td>
          <td>${quantity}</td>
          <td>₹${lineTotal.toFixed(2)}</td>
        </tr>
      `;
    })
    .join("");

  const safeSubtotal = Number(subtotal) || 0;
  const safeShipping = Number(shippingCharge) || 0;
  const safeTotal = Number(totalAmount) || 0;

  const emailHtml = `
    <div style="font-family:Arial,sans-serif;color:#29251f;line-height:1.6;">
      <h2 style="color:#9b7048;">Thank you for shopping with Reador!</h2>

      <p>Hello ${safeName},</p>

      <p>Your order has been placed successfully.</p>

      <h3>Order Number: ${safeOrderNumber}</h3>

      <table
        border="1"
        cellpadding="10"
        cellspacing="0"
        style="border-collapse:collapse;width:100%;"
      >
        <tr>
          <th>Book</th>
          <th>Quantity</th>
          <th>Amount</th>
        </tr>

        ${itemRows}
      </table>

      <p>Subtotal: ₹${safeSubtotal.toFixed(2)}</p>
      <p>Shipping: ₹${safeShipping.toFixed(2)}</p>

      <h3>Total: ₹${safeTotal.toFixed(2)}</h3>

      <p>Payment Method: ${safePaymentMethod}</p>
      <p>Payment Status: Pending</p>
      <p>Order Status: Pending</p>

      <p>Thank you for choosing Reador!</p>
    </div>
  `;

  const emailText = `
Thank you for shopping with Reador!

Hello ${fullName},

Your order has been placed successfully.

Order Number: ${orderNumber}

Subtotal: ₹${safeSubtotal.toFixed(2)}
Shipping: ₹${safeShipping.toFixed(2)}
Total: ₹${safeTotal.toFixed(2)}

Payment Method: ${paymentMethod}
Payment Status: Pending
Order Status: Pending

Thank you for choosing Reador!
  `;

  // Send order confirmation to the customer.
  const customerEmailResult = await sendEmail({
    to: email,
    subject: `Reador Order Confirmation - ${orderNumber}`,
    text: emailText,
    html: emailHtml,
  });

  // Send notification to store admin if configured.
  let adminEmailResult = null;

  if (process.env.ADMIN_EMAIL?.trim()) {
    adminEmailResult = await sendEmail({
      to: process.env.ADMIN_EMAIL.trim(),
      subject: `New Reador Order - ${orderNumber}`,
      text: `
New Order Received!

Customer: ${fullName}
Customer Email: ${email}

${emailText}
      `,
      html: `
        <h2>New Order Received!</h2>
        <p>Customer: ${safeName}</p>
        <p>Customer Email: ${safeEmail}</p>
        ${emailHtml}
      `,
    });
  }

  return {
    customerEmailResult,
    adminEmailResult,
  };
}
