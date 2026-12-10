
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = `${API_BASE_URL}/api`;

export default function MyOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  // ========================================
  // FETCH ORDERS FOR LOGGED-IN CUSTOMER
  // ========================================

  useEffect(() => {
    let isMounted = true;

    const fetchOrders = async () => {
      const token = localStorage.getItem("reador_token");

      // Redirect customers who are not logged in
      if (!token) {
        navigate("/login", {
          replace: true,
          state: {
            from: "/my-orders",
            message: "Please login to view your orders.",
          },
        });
        return;
      }

      try {
        if (isMounted) {
          setLoading(true);
          setError("");
          setSearched(false);
          setOrders([]);
        }

        const response = await fetch(
          `${API_URL}/orders/customer/me`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const result = await response.json();

        // Handle expired or invalid login session
        if (response.status === 401) {
          localStorage.removeItem("reador_token");
          localStorage.removeItem("reador_customer");

          navigate("/login", {
            replace: true,
            state: {
              from: "/my-orders",
              message:
                "Your login session has expired. Please login again.",
            },
          });

          return;
        }

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to fetch your orders."
          );
        }

        if (isMounted) {
          setOrders(result.orders || []);
          setSearched(true);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.message || "Unable to connect to the server."
          );
          setSearched(true);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  // ========================================
  // FORMAT DATE
  // ========================================

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  // ========================================
  // FORMAT PRICE
  // ========================================

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  // ========================================
  // PAGE UI
  // ========================================

  return (
    <main className="my-orders-page">
      <div className="orders-breadcrumb">
        <Link to="/">Home</Link> / My Orders
      </div>

      <section className="orders-header">
        <span className="orders-eyebrow">READOR BOOKSTORE</span>
        <h1>My Orders</h1>
        <p>Every book brings you one step closer to a new world.</p>
      </section>

      <section className="orders-search-card">
        <h2>Your Order History</h2>
        <p>
          View all your READOR purchases in one place.
          Your orders are securely linked to your account.
        </p>
      </section>

      {error && (
        <div className="orders-error" role="alert">
          {error}
        </div>
      )}

      {loading && (
        <div className="orders-loading">
          <div className="orders-spinner"></div>
          <p>Finding your orders...</p>
        </div>
      )}

      {!loading && searched && !error && orders.length === 0 && (
        <section className="orders-empty">
          <div className="orders-empty-icon">📚</div>
          <h2>No orders found</h2>
          <p>
            You haven't placed any orders yet.
            Explore our collection and find your next favourite book.
          </p>
          <Link to="/shop">Explore Books</Link>
        </section>
      )}

      {!loading && orders.length > 0 && (
        <section className="orders-results">
          <div className="orders-results-heading">
            <h2>Your Order History</h2>
            <span>{orders.length} order(s) found</span>
          </div>

          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-card-header">
                <div>
                  <span className="order-label">ORDER NUMBER</span>
                  <h3>{order.order_number}</h3>
                </div>

                <span
                  className={`order-status ${String(
                    order.order_status || "pending"
                  )
                    .toLowerCase()
                    .replace(/\s+/g, "-")}`}
                >
                  {order.order_status || "Pending"}
                </span>
              </div>

              <div className="order-meta">
                <div>
                  <span>Order Date</span>
                  <strong>
                    {formatDate(order.created_at || order.order_date)}
                  </strong>
                </div>

                <div>
                  <span>Items</span>
                  <strong>
                    {order.items?.reduce(
                      (total, item) =>
                        total + Number(item.quantity || 1),
                      0
                    ) || 0}
                  </strong>
                </div>

                <div>
                  <span>Total</span>
                  <strong className="order-price">
                    {formatPrice(order.total_amount)}
                  </strong>
                </div>
              </div>

              <div className="order-books">
                {order.items?.map((item, index) => (
                  <div
                    className="order-book"
                    key={item.id || index}
                  >
                    <img
                      src={
                        item.book_image ||
                        "/assets/book-placeholder.jpg"
                      }
                      alt={item.book_title}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src =
                          "/assets/book-placeholder.jpg";
                      }}
                    />

                    <div className="order-book-info">
                      <h4>{item.book_title}</h4>
                      <p>{item.author || "Unknown Author"}</p>
                      <span>
                        Qty: {item.quantity} ×{" "}
                        {formatPrice(item.unit_price)}
                      </span>
                    </div>

                    <strong className="order-book-total">
                      {formatPrice(item.line_total)}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="order-card-footer">
                <span>
                  Payment: {order.payment_method || "N/A"}
                </span>
                <span>
                  Payment status: {order.payment_status || "Pending"}
                </span>
              </div>
            </article>
          ))}
        </section>
      )}

      <div className="orders-bottom-link">
        <Link to="/shop">← Continue Shopping</Link>
      </div>

      <style>{`
        .my-orders-page {
          max-width: 1200px;
          margin: auto;
          padding: 40px 25px 80px;
          color: #26364d;
          min-height: 600px;
        }

        .orders-breadcrumb {
          font-size: 13px;
          color: #888;
          margin-bottom: 40px;
        }

        .orders-breadcrumb a {
          color: #26364d;
          text-decoration: none;
        }

        .orders-header {
          text-align: center;
          margin-bottom: 45px;
        }

        .orders-eyebrow {
          color: #bd3022;
          font-size: 11px;
          letter-spacing: 3px;
          font-weight: 700;
        }

        .orders-header h1 {
          font-size: 42px;
          margin: 15px 0;
        }

        .orders-header p {
          color: #888;
          font-size: 15px;
        }

        .orders-search-card {
          max-width: 650px;
          margin: 0 auto 40px;
          padding: 30px;
          border: 1px solid #e9e5e0;
          border-radius: 10px;
          background: #fff;
        }

        .orders-search-card h2 {
          font-size: 22px;
          margin: 0 0 10px;
        }

        .orders-search-card > p {
          color: #888;
          font-size: 13px;
          margin-bottom: 0;
          line-height: 1.7;
        }

        .orders-error {
          max-width: 650px;
          margin: 0 auto 25px;
          padding: 15px;
          border: 1px solid #f0c5bf;
          border-radius: 6px;
          background: #fff1ef;
          color: #bd3022;
          font-size: 14px;
        }

        .orders-loading {
          text-align: center;
          padding: 40px;
          color: #888;
        }

        .orders-spinner {
          width: 35px;
          height: 35px;
          border: 3px solid #eee;
          border-top-color: #bd3022;
          border-radius: 50%;
          margin: auto;
          animation: orders-spin 0.8s linear infinite;
        }

        @keyframes orders-spin {
          to { transform: rotate(360deg); }
        }

        .orders-empty {
          text-align: center;
          max-width: 500px;
          margin: 40px auto;
          padding: 35px 20px;
        }

        .orders-empty-icon {
          font-size: 45px;
        }

        .orders-empty h2 {
          margin: 15px 0;
        }

        .orders-empty p {
          color: #888;
          line-height: 1.7;
          font-size: 14px;
        }

        .orders-empty a {
          display: inline-block;
          margin-top: 15px;
          padding: 13px 22px;
          background: #bd3022;
          color: white;
          text-decoration: none;
          border-radius: 5px;
        }

        .orders-results {
          margin-top: 45px;
        }

        .orders-results-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 25px;
        }

        .orders-results-heading h2 {
          font-size: 24px;
          margin: 0;
        }

        .orders-results-heading span {
          color: #888;
          font-size: 13px;
        }

        .order-card {
          border: 1px solid #e9e5e0;
          border-radius: 10px;
          margin-bottom: 25px;
          padding: 25px;
          background: white;
        }

        .order-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          padding-bottom: 20px;
          border-bottom: 1px solid #eee;
        }

        .order-label {
          font-size: 10px;
          color: #999;
          letter-spacing: 1.5px;
        }

        .order-card-header h3 {
          font-size: 16px;
          margin: 7px 0 0;
          overflow-wrap: anywhere;
        }

        .order-status {
          padding: 7px 12px;
          border-radius: 30px;
          background: #fff4df;
          color: #a66b00;
          font-size: 12px;
          font-weight: 700;
        }

        .order-status.delivered {
          background: #eaf6ed;
          color: #23834a;
        }

        .order-status.shipped {
          background: #eaf2ff;
          color: #3464b4;
        }

        .order-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 35px;
          padding: 22px 0;
        }

        .order-meta div {
          display: grid;
          gap: 7px;
        }

        .order-meta span {
          color: #888;
          font-size: 12px;
        }

        .order-meta strong {
          font-size: 14px;
        }

        .order-price {
          color: #bd3022;
        }

        .order-books {
          display: grid;
          gap: 15px;
        }

        .order-book {
          display: flex;
          align-items: center;
          gap: 18px;
          padding: 15px;
          background: #faf8f5;
          border-radius: 7px;
        }

        .order-book img {
          width: 65px;
          height: 90px;
          object-fit: contain;
          background: #f2ede6;
          flex-shrink: 0;
        }

        .order-book-info {
          flex: 1;
          min-width: 0;
        }

        .order-book-info h4 {
          font-size: 14px;
          margin: 0 0 5px;
        }

        .order-book-info p {
          font-size: 12px;
          color: #888;
          margin: 0 0 8px;
        }

        .order-book-info span {
          font-size: 12px;
          color: #777;
        }

        .order-book-total {
          font-size: 14px;
          white-space: nowrap;
        }

        .order-card-footer {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          padding-top: 20px;
          margin-top: 20px;
          border-top: 1px solid #eee;
          color: #888;
          font-size: 12px;
        }

        .orders-bottom-link {
          margin-top: 40px;
        }

        .orders-bottom-link a {
          color: #bd3022;
          text-decoration: none;
          font-size: 14px;
        }

        @media (max-width: 650px) {
          .my-orders-page {
            padding: 25px 15px 50px;
          }

          .orders-header h1 {
            font-size: 32px;
          }

          .orders-search-card {
            padding: 20px;
          }

          .orders-results-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .order-card {
            padding: 17px;
          }

          .order-meta {
            gap: 20px;
          }

          .order-book {
            gap: 12px;
            padding: 12px;
          }

          .order-book img {
            width: 52px;
            height: 75px;
          }

          .order-book-total {
            font-size: 12px;
          }

          .order-card-footer {
            flex-direction: column;
          }
        }
      `}</style>
    </main>
  );
}
