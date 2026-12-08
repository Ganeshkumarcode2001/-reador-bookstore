
import { useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext.jsx";

// ========================================
// API CONFIGURATION
// ========================================

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = `${API_BASE_URL}/api`;

export default function Checkout() {
  const { cart, clearCart } = useStore();

  const [payment, setPayment] = useState("upi");
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const [error, setError] = useState("");

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const updateField = (e) => {
    const { name, value } = e.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ========================================
  // ORDER TOTALS
  // ========================================

  const subtotal = cart.reduce(
    (sum, book) => sum + Number(book.price || 0),
    0
  );

  const delivery = 0;
  const total = subtotal + delivery;

  // ========================================
  // PLACE ORDER
  // ========================================

  const placeOrder = async (e) => {
    e.preventDefault();

    if (loading || cart.length === 0) return;

    setLoading(true);
    setError("");

    try {
      const orderPayload = {
        fullName: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        city: customer.city,
        state: customer.state,
        pincode: customer.pincode,
        country: "India",
        paymentMethod: payment,

        items: cart.map((book) => ({
          id: book.id,
          quantity: 1,
        })),
      };

      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderPayload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to place your order."
        );
      }

      setOrderData(result.order);
      clearCart();
    } catch (err) {
      console.error("Checkout error:", err);

      setError(
        err.message ||
          "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // SUCCESS PAGE
  // ========================================

  if (orderData) {
    return (
      <main className="checkout-page">
        <section className="checkout-success">
          <div className="success-icon">✓</div>

          <span className="checkout-label">
            READOR BOOKSTORE
          </span>

          <h1>Thank You!</h1>

          <h2>Your order has been placed successfully.</h2>

          <p>
            Thank you for shopping with READOR.
            Your reading journey starts here.
          </p>

          <div className="order-confirmation-details">
            <div>
              <span>Order Number</span>
              <strong>{orderData.orderNumber}</strong>
            </div>

            <div>
              <span>Order Status</span>
              <strong>{orderData.status}</strong>
            </div>

            <div>
              <span>Items Ordered</span>
              <strong>{orderData.itemCount}</strong>
            </div>

            <div>
              <span>Total Amount</span>
              <strong>
                ₹{Number(orderData.totalAmount).toFixed(2)}
              </strong>
            </div>
          </div>

          <p className="demo-payment-note">
            Your order has been confirmed. Payment will be
            processed according to your selected payment method.
          </p>

          <Link to="/shop" className="checkout-button">
            Continue Shopping
          </Link>
        </section>

        <style>{`
          .checkout-success {
            max-width: 600px;
            margin: 90px auto;
            padding: 55px 25px;
            text-align: center;
            border: 1px solid #eee;
            border-radius: 12px;
            color: #26364d;
          }

          .success-icon {
            width: 65px;
            height: 65px;
            margin: auto auto 20px;
            display: grid;
            place-items: center;
            background: #edf7ee;
            color: #23834a;
            border-radius: 50%;
            font-size: 32px;
          }

          .checkout-label {
            color: #bd3022;
            letter-spacing: 3px;
            font-size: 11px;
            font-weight: 700;
          }

          .checkout-success h1 {
            font-size: 36px;
            margin: 15px 0;
          }

          .checkout-success h2 {
            font-size: 19px;
          }

          .checkout-success p {
            color: #888;
            line-height: 1.7;
          }

          .order-confirmation-details {
            margin: 30px 0;
            padding: 20px;
            background: #f8f3ed;
            border-radius: 8px;
            text-align: left;
          }

          .order-confirmation-details div {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            padding: 12px 0;
            border-bottom: 1px solid #e9e0d8;
            font-size: 13px;
          }

          .order-confirmation-details div:last-child {
            border-bottom: 0;
          }

          .order-confirmation-details span {
            color: #777;
          }

          .order-confirmation-details strong {
            text-align: right;
            overflow-wrap: anywhere;
          }

          .demo-payment-note {
            font-size: 12px;
            margin-bottom: 25px;
          }

          .checkout-button {
            display: inline-block;
            background: #bd3022;
            color: white;
            text-decoration: none;
            padding: 14px 25px;
            border-radius: 5px;
          }

          @media(max-width: 600px) {
            .checkout-success {
              margin: 35px 10px;
              padding: 35px 18px;
            }

            .order-confirmation-details div {
              flex-direction: column;
            }

            .order-confirmation-details strong {
              text-align: left;
            }
          }
        `}</style>
      </main>
    );
  }

  // ========================================
  // EMPTY CART
  // ========================================

  if (cart.length === 0) {
    return (
      <main className="checkout-page">
        <section className="checkout-empty">
          <h2>Your cart is empty.</h2>
          <p>Add some books before proceeding to checkout.</p>
          <Link to="/shop">Explore Books</Link>
        </section>

        <style>{`
          .checkout-empty {
            text-align: center;
            padding: 80px 20px;
          }

          .checkout-empty a {
            color: #bd3022;
          }
        `}</style>
      </main>
    );
  }

  // ========================================
  // CHECKOUT PAGE
  // ========================================

  return (
    <main className="checkout-page">
      <div className="checkout-breadcrumb">
        <Link to="/">Home</Link> /
        <Link to="/shop">Shop</Link> /
        <Link to="/cart">Cart</Link> /
        Checkout
      </div>

      <section className="checkout-heading">
        <span className="checkout-label">ALMOST THERE</span>
        <h1>Secure Checkout</h1>
        <p>
          Complete your details to finish your reading journey.
        </p>
      </section>

      <form onSubmit={placeOrder}>
        <div className="checkout-layout">
          <div className="checkout-left">
            {/* DELIVERY INFORMATION */}

            <section className="checkout-card">
              <div className="checkout-section-heading">
                <span>01</span>
                <div>
                  <h2>Delivery Information</h2>
                  <p>Where should we deliver your books?</p>
                </div>
              </div>

              <div className="checkout-fields">
                <label>
                  Full Name *
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={customer.name}
                    onChange={updateField}
                    required
                  />
                </label>

                <label>
                  Email Address *
                  <input
                    type="email"
                    name="email"
                    placeholder="example@email.com"
                    value={customer.email}
                    onChange={updateField}
                    required
                  />
                </label>

                <label>
                  Phone Number *
                  <input
                    type="tel"
                    name="phone"
                    placeholder="10-digit mobile number"
                    pattern="[6-9][0-9]{9}"
                    maxLength="10"
                    value={customer.phone}
                    onChange={updateField}
                    required
                  />
                </label>

                <label className="full-field">
                  Complete Address *
                  <textarea
                    name="address"
                    placeholder="House number, street, area and landmark"
                    value={customer.address}
                    onChange={updateField}
                    required
                  />
                </label>

                <label>
                  City *
                  <input
                    type="text"
                    name="city"
                    placeholder="City"
                    value={customer.city}
                    onChange={updateField}
                    required
                  />
                </label>

                <label>
                  State *
                  <input
                    type="text"
                    name="state"
                    placeholder="State"
                    value={customer.state}
                    onChange={updateField}
                    required
                  />
                </label>

                <label>
                  PIN Code *
                  <input
                    type="text"
                    name="pincode"
                    placeholder="6-digit PIN code"
                    pattern="[0-9]{6}"
                    maxLength="6"
                    value={customer.pincode}
                    onChange={updateField}
                    required
                  />
                </label>
              </div>
            </section>

            {/* PAYMENT METHOD */}

            <section className="checkout-card">
              <div className="checkout-section-heading">
                <span>02</span>
                <div>
                  <h2>Payment Method</h2>
                  <p>Select your preferred payment method.</p>
                </div>
              </div>

              <div className="payment-options">
                <label
                  className={
                    payment === "upi" ? "payment-active" : ""
                  }
                >
                  <input
                    type="radio"
                    name="payment"
                    value="upi"
                    checked={payment === "upi"}
                    onChange={(e) => setPayment(e.target.value)}
                  />

                  <div>
                    <strong>UPI Payment</strong>
                    <p>
                      Google Pay, PhonePe, Paytm and other UPI apps
                    </p>
                  </div>

                  <span>UPI</span>
                </label>

                <label
                  className={
                    payment === "card" ? "payment-active" : ""
                  }
                >
                  <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={payment === "card"}
                    onChange={(e) => setPayment(e.target.value)}
                  />

                  <div>
                    <strong>Credit / Debit Card</strong>
                    <p>Visa, Mastercard and RuPay</p>
                  </div>

                  <span>CARD</span>
                </label>

                <label
                  className={
                    payment === "cod" ? "payment-active" : ""
                  }
                >
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={payment === "cod"}
                    onChange={(e) => setPayment(e.target.value)}
                  />

                  <div>
                    <strong>Cash on Delivery</strong>
                    <p>Pay when your order arrives.</p>
                  </div>

                  <span>COD</span>
                </label>
              </div>

              <p className="payment-notice">
                Payment options are currently for demonstration.
                No real transaction is processed.
              </p>
            </section>
          </div>

          {/* ORDER SUMMARY */}

          <aside className="checkout-summary">
            <span className="checkout-label">YOUR ORDER</span>
            <h2>Order Summary</h2>

            <div className="checkout-items">
              {cart.map((book, index) => (
                <div
                  className="checkout-book"
                  key={`${book.id}-${index}`}
                >
                  <img
                    src={book.image || "/assets/book-placeholder.jpg"}
                    alt={book.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        "/assets/book-placeholder.jpg";
                    }}
                  />

                  <div>
                    <h3>{book.title}</h3>
                    <p>By {book.author}</p>
                    <span>
                      ₹{Number(book.price).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="checkout-total-row">
              <span>Items</span>
              <span>{cart.length}</span>
            </div>

            <div className="checkout-total-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>

            <div className="checkout-total-row">
              <span>Delivery</span>
              <span>₹{delivery.toFixed(2)}*</span>
            </div>

            <div className="checkout-grand-total">
              <strong>Total</strong>
              <strong>₹{total.toFixed(2)}</strong>
            </div>

            <p className="checkout-disclaimer">
              *Free delivery is a demonstration value.
              Configure actual delivery charges before launch.
            </p>

            {/* API ERROR */}

            {error && (
              <div className="checkout-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="place-order-button"
              disabled={loading}
            >
              {loading
                ? "Placing Your Order..."
                : "Place Order →"}
            </button>

            <div className="checkout-security">
              ✓ Your information is used for this checkout.
              <br />
              ✓ No actual payment will be collected.
            </div>
          </aside>
        </div>
      </form>

      {/* CHECKOUT CSS */}

      <style>{`
        .checkout-page {
          max-width: 1450px;
          margin: auto;
          padding: 35px 30px 80px;
          color: #26364d;
          min-height: 600px;
        }

        .checkout-breadcrumb {
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
          font-size: 13px;
          color: #888;
          margin-bottom: 40px;
        }

        .checkout-breadcrumb a {
          color: #26364d;
          text-decoration: none;
        }

        .checkout-heading {
          margin-bottom: 40px;
        }

        .checkout-label {
          color: #bd3022;
          font-size: 11px;
          letter-spacing: 2.5px;
          font-weight: 700;
        }

        .checkout-heading h1 {
          font-size: 38px;
          margin: 12px 0;
        }

        .checkout-heading p {
          color: #888;
        }

        .checkout-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 390px;
          gap: 30px;
          align-items: start;
        }

        .checkout-left {
          display: grid;
          gap: 25px;
        }

        .checkout-card,
        .checkout-summary {
          border: 1px solid #eaeaea;
          border-radius: 10px;
          padding: 30px;
          background: white;
        }

        .checkout-section-heading {
          display: flex;
          align-items: center;
          gap: 17px;
          margin-bottom: 28px;
        }

        .checkout-section-heading > span {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          background: #f8f3ed;
          color: #bd3022;
          border-radius: 50%;
          font-weight: 700;
          flex-shrink: 0;
        }

        .checkout-section-heading h2 {
          font-size: 21px;
          margin: 0 0 5px;
        }

        .checkout-section-heading p {
          color: #888;
          font-size: 13px;
          margin: 0;
        }

        .checkout-fields {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 22px;
        }

        .checkout-fields label {
          display: grid;
          gap: 9px;
          font-size: 13px;
          font-weight: 600;
        }

        .checkout-fields input,
        .checkout-fields textarea {
          width: 100%;
          box-sizing: border-box;
          padding: 14px;
          border: 1px solid #ddd;
          border-radius: 6px;
          outline: none;
          font: inherit;
          font-size: 14px;
        }

        .checkout-fields input:focus,
        .checkout-fields textarea:focus {
          border-color: #bd3022;
        }

        .checkout-fields textarea {
          min-height: 100px;
          resize: vertical;
        }

        .full-field {
          grid-column: 1 / -1;
        }

        .payment-options {
          display: grid;
          gap: 13px;
        }

        .payment-options label {
          display: flex;
          align-items: center;
          gap: 15px;
          border: 1px solid #e5e5e5;
          padding: 17px;
          border-radius: 7px;
          cursor: pointer;
          transition: .2s;
        }

        .payment-options label.payment-active {
          border-color: #bd3022;
          background: #fff9f7;
        }

        .payment-options input {
          accent-color: #bd3022;
          width: 17px;
          height: 17px;
        }

        .payment-options label > div {
          flex: 1;
        }

        .payment-options strong {
          font-size: 14px;
        }

        .payment-options p {
          color: #888;
          font-size: 12px;
          margin: 5px 0 0;
        }

        .payment-options label > span {
          color: #bd3022;
          font-weight: 700;
          font-size: 12px;
        }

        .payment-notice,
        .checkout-disclaimer {
          color: #888;
          font-size: 11px;
          line-height: 1.6;
          margin-top: 18px;
        }

        .checkout-summary {
          position: sticky;
          top: 25px;
        }

        .checkout-summary h2 {
          font-size: 24px;
          margin: 13px 0 25px;
        }

        .checkout-items {
          display: grid;
          gap: 20px;
          margin-bottom: 25px;
        }

        .checkout-book {
          display: flex;
          gap: 15px;
          align-items: center;
          padding-bottom: 18px;
          border-bottom: 1px solid #eee;
        }

        .checkout-book img {
          width: 65px;
          height: 90px;
          object-fit: contain;
          background: #f8f3ed;
        }

        .checkout-book h3 {
          font-size: 14px;
          margin: 0 0 6px;
        }

        .checkout-book p {
          color: #888;
          font-size: 12px;
          margin: 0 0 8px;
        }

        .checkout-book span {
          color: #bd3022;
          font-weight: 600;
          font-size: 14px;
        }

        .checkout-total-row {
          display: flex;
          justify-content: space-between;
          margin: 18px 0;
          font-size: 14px;
        }

        .checkout-grand-total {
          display: flex;
          justify-content: space-between;
          border-top: 1px solid #ddd;
          padding-top: 22px;
          margin-top: 25px;
          font-size: 19px;
        }

        .checkout-grand-total strong:last-child {
          color: #bd3022;
        }

        .place-order-button {
          width: 100%;
          padding: 16px;
          border: 0;
          background: #bd3022;
          color: white;
          font-size: 15px;
          font-weight: 700;
          border-radius: 6px;
          cursor: pointer;
          margin-top: 22px;
          transition: .2s;
        }

        .place-order-button:hover:not(:disabled) {
          background: #98251b;
        }

        .place-order-button:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .checkout-error {
          padding: 12px;
          margin-top: 18px;
          background: #fff1ef;
          border: 1px solid #f0c5bf;
          border-radius: 6px;
          color: #bd3022;
          font-size: 13px;
          line-height: 1.5;
        }

        .checkout-security {
          margin-top: 22px;
          font-size: 11px;
          line-height: 2;
          color: #71806f;
        }

        .checkout-empty {
          text-align: center;
          padding: 80px 20px;
        }

        .checkout-empty a {
          color: #bd3022;
        }

        @media(max-width: 950px) {
          .checkout-layout {
            grid-template-columns: 1fr;
          }

          .checkout-summary {
            position: static;
          }
        }

        @media(max-width: 600px) {
          .checkout-page {
            padding: 25px 15px 50px;
          }

          .checkout-heading h1 {
            font-size: 29px;
          }

          .checkout-card,
          .checkout-summary {
            padding: 20px;
          }

          .checkout-fields {
            grid-template-columns: 1fr;
          }

          .full-field {
            grid-column: auto;
          }

          .checkout-section-heading h2 {
            font-size: 17px;
          }
        }
      `}</style>
    </main>
  );
}
