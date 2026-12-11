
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

// Format amounts in Indian Rupees.
function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);
}

// Describe payment methods accurately.
// UPI and Card are currently demo options.
function getPaymentDetails(paymentMethod) {
  const method = String(paymentMethod || "Demo")
    .trim()
    .toLowerCase();

  if (["cod", "cash on delivery"].includes(method)) {
    return {
      method: "Cash on Delivery (COD)",
      status: "Pay when your order is delivered.",
    };
  }

  if (method === "upi") {
    return {
      method: "UPI (Demo)",
      status: "Pending — UPI payment has not been processed.",
    };
  }

  if (["card", "credit card", "debit card"].includes(method)) {
    return {
      method: "Card (Demo)",
      status: "Pending — card payment has not been processed.",
    };
  }

  return {
    method: String(paymentMethod || "Not specified"),
    status: "Pending",
  };
}

// ========================================
// SEND EMAIL USING RESEND API
// ========================================

export async function sendEmail({
  to,
  subject,
  text,
  html,
  replyTo,
}) {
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
      ...(replyTo ? { reply_to: replyTo } : {}),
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
// BUILD ORDER CONFIRMATION EMAIL
// ========================================

function buildOrderEmail(order) {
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

  const safeName = escapeHtml(fullName);
  const safeOrderNumber = escapeHtml(orderNumber);
  const safeEmail = escapeHtml(email);

  const payment = getPaymentDetails(paymentMethod);

  const safePaymentMethod = escapeHtml(payment.method);
  const safePaymentStatus = escapeHtml(payment.status);

  const safeSubtotal = Number(subtotal) || 0;
  const safeShipping = Number(shippingCharge) || 0;
  const safeTotal = Number(totalAmount) || 0;

  const itemRows = items
    .map((item) => {
      const title = escapeHtml(item.title);
      const quantity = Number(item.quantity) || 0;
      const price = Number(item.price) || 0;
      const lineTotal = Number(item.lineTotal) || 0;

      return `
        <tr>
          <td style="padding:12px;border-bottom:1px solid #eee;">
            ${title}
          </td>
          <td style="padding:12px;text-align:center;border-bottom:1px solid #eee;">
            ${quantity}
          </td>
          <td style="padding:12px;text-align:right;border-bottom:1px solid #eee;">
            ${formatCurrency(price)}
          </td>
          <td style="padding:12px;text-align:right;border-bottom:1px solid #eee;">
            ${formatCurrency(lineTotal)}
          </td>
        </tr>
      `;
    })
    .join("");

  const emailHtml = `
    <div style="
      margin:0;
      padding:30px 12px;
      background:#f6f3ee;
      font-family:Arial,Helvetica,sans-serif;
      color:#29251f;
    ">
      <div style="
        max-width:650px;
        margin:auto;
        background:#ffffff;
        border-radius:10px;
        overflow:hidden;
      ">

        <div style="
          background:#29251f;
          padding:25px;
          text-align:center;
        ">
          <h1 style="
            color:#ffffff;
            margin:0;
            font-size:32px;
            letter-spacing:1px;
          ">reador.</h1>

          <p style="
            color:#e8d8c5;
            margin:8px 0 0;
            font-size:13px;
          ">Your destination for great books</p>
        </div>

        <div style="padding:30px;">

          <h2 style="
            color:#9b7048;
            margin-top:0;
          ">Your order has been placed!</h2>

          <p>Hello ${safeName},</p>

          <p>
            Thank you for shopping with Reador.
            Your order has been successfully placed.
            We appreciate your purchase!
          </p>

          <div style="
            background:#f8f5ef;
            border:1px solid #eadfce;
            padding:18px;
            border-radius:6px;
            margin:22px 0;
          ">
            <p style="margin:0 0 5px;color:#777;font-size:13px;">
              YOUR ORDER NUMBER
            </p>

            <h2 style="
              margin:0;
              color:#9b7048;
              font-size:21px;
            ">${safeOrderNumber}</h2>
          </div>

          <h3 style="margin-top:28px;">Order Summary</h3>

          <table style="
            width:100%;
            border-collapse:collapse;
            font-size:13px;
          ">
            <thead>
              <tr style="background:#f6f3ee;">
                <th style="padding:12px;text-align:left;">Book</th>
                <th style="padding:12px;text-align:center;">Qty</th>
                <th style="padding:12px;text-align:right;">Price</th>
                <th style="padding:12px;text-align:right;">Total</th>
              </tr>
            </thead>

            <tbody>
              ${itemRows}
            </tbody>
          </table>

          <div style="
            margin-top:20px;
            text-align:right;
            line-height:1.9;
          ">
            <p style="margin:0;">
              Subtotal: ${formatCurrency(safeSubtotal)}
            </p>

            <p style="margin:0;">
              Shipping: ${formatCurrency(safeShipping)}
            </p>

            <h2 style="
              color:#9b7048;
              margin:8px 0;
            ">
              Grand Total: ${formatCurrency(safeTotal)}
            </h2>
          </div>

          <div style="
            margin-top:25px;
            padding:18px;
            background:#f8f5ef;
            border-radius:6px;
          ">
            <h3 style="margin:0 0 12px;">Payment Information</h3>

            <p style="margin:6px 0;">
              <strong>Payment Method:</strong>
              ${safePaymentMethod}
            </p>

            <p style="margin:6px 0;">
              <strong>Payment Status:</strong>
              ${safePaymentStatus}
            </p>

            <p style="margin:6px 0;">
              <strong>Order Status:</strong>
              Pending
            </p>
          </div>

          <p style="margin-top:28px;">
            We will keep you updated about your order.
          </p>

          <p>
            Thank you for choosing
            <strong style="color:#9b7048;">Reador Bookstore!</strong>
          </p>

        </div>

        <div style="
          background:#29251f;
          padding:18px;
          text-align:center;
          color:#ffffff;
          font-size:12px;
        ">
          <p style="margin:0;">© Reador Bookstore</p>
          <p style="margin:6px 0 0;color:#d6c6b3;">
            Happy Reading!
          </p>
        </div>

      </div>
    </div>
  `;

  const emailText = `
READOR BOOKSTORE
Your order has been placed successfully!

Hello ${fullName},

Thank you for shopping with Reador.

ORDER NUMBER: ${orderNumber}

ORDER SUMMARY
${items
  .map(
    (item) =>
      `${item.title} | Quantity: ${item.quantity} | ${formatCurrency(item.lineTotal)}`
  )
  .join("\n")}

Subtotal: ${formatCurrency(safeSubtotal)}
Shipping: ${formatCurrency(safeShipping)}
Grand Total: ${formatCurrency(safeTotal)}

PAYMENT INFORMATION
Payment Method: ${payment.method}
Payment Status: ${payment.status}
Order Status: Pending

Thank you for choosing Reador Bookstore!
  `;

  return {
    safeName,
    safeEmail,
    emailHtml,
    emailText,
    orderNumber,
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
  } = order;

  if (!email || !orderNumber || !Array.isArray(items) || items.length === 0) {
    throw new Error("Invalid order email information.");
  }

  const {
    safeName,
    safeEmail,
    emailHtml,
    emailText,
  } = buildOrderEmail(order);

  // Send confirmation to the customer first.
  const customerEmailResult = await sendEmail({
    to: email,
    subject: `Your Reador Order is Confirmed - ${orderNumber}`,
    text: emailText,
    html: emailHtml,
  });

  // Send a separate notification to the admin, if configured.
  let adminEmailResult = null;

  if (process.env.ADMIN_EMAIL?.trim()) {
    try {
      adminEmailResult = await sendEmail({
        to: process.env.ADMIN_EMAIL.trim(),
        subject: `New Reador Order - ${orderNumber}`,
        text: `
NEW READOR ORDER

Customer: ${fullName}
Customer Email: ${email}

${emailText}
        `,
        html: `
          <div style="font-family:Arial,sans-serif;">
            <h2>New Reador Order Received!</h2>
            <p><strong>Customer:</strong> ${safeName}</p>
            <p><strong>Customer Email:</strong> ${safeEmail}</p>
            ${emailHtml}
          </div>
        `,
      });
    } catch (adminError) {
      // An admin email failure should not undo customer confirmation.
      console.error("Reador admin order email failed:", {
        orderNumber,
        message: adminError.message,
      });
    }
  }

  return {
    customerEmailResult,
    adminEmailResult,
  };
}
