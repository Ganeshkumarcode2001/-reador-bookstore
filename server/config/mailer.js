import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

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

  const itemRows = items
    .map(
      (item) => `
        <tr>
          <td>${item.title}</td>
          <td>${item.quantity}</td>
          <td>₹${item.lineTotal.toFixed(2)}</td>
        </tr>
      `
    )
    .join("");

  const emailHtml = `
    <h2>Thank you for shopping with Reador!</h2>
    <p>Hello ${fullName},</p>
    <p>Your order has been placed successfully.</p>
    <h3>Order Number: ${orderNumber}</h3>
    <table border="1" cellpadding="10" cellspacing="0">
      <tr>
        <th>Book</th>
        <th>Quantity</th>
        <th>Amount</th>
      </tr>
      ${itemRows}
    </table>
    <p>Subtotal: ₹${subtotal.toFixed(2)}</p>
    <p>Shipping: ₹${shippingCharge.toFixed(2)}</p>
    <h3>Total: ₹${totalAmount.toFixed(2)}</h3>
    <p>Payment Method: ${paymentMethod}</p>
    <p>Payment Status: Pending</p>
    <p>Order Status: Pending</p>
    <p>Thank you for choosing Reador!</p>
  `;

  // Send confirmation to customer
  await transporter.sendMail({
    from: `"Reador Bookstore" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `Reador Order Confirmation - ${orderNumber}`,
    html: emailHtml,
  });

  // Send notification to store admin
  await transporter.sendMail({
    from: `"Reador Bookstore" <${process.env.EMAIL_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: `New Reador Order - ${orderNumber}`,
    html: `
      <h2>New Order Received!</h2>
      <p>Customer: ${fullName}</p>
      <p>Customer Email: ${email}</p>
      ${emailHtml}
    `,
  });
}