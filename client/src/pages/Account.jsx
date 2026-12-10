import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

function Account() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  // LOAD CUSTOMER PROFILE FROM MYSQL
  useEffect(() => {
    let isMounted = true;

    async function loadCustomerProfile() {
      try {
        const token = localStorage.getItem("reador_token");

        if (!token) {
          navigate("/login", { replace: true });
          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/api/auth/profile`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("reador_token");
          localStorage.removeItem("reador_customer");
          navigate("/login", { replace: true });
          return;
        }

        if (!response.ok || !data.success || !data.customer) {
          throw new Error(
            data.message || "Unable to load your profile."
          );
        }

        const profile = data.customer;

        const updatedCustomer = {
          name: profile.full_name || "",
          email: profile.email || "",
          phone: profile.phone || "",
          address: profile.address || "",
          city: profile.city || "",
          pincode: profile.pincode || "",
        };

        if (isMounted) {
          setCustomer(updatedCustomer);

          localStorage.setItem(
            "reador_customer",
            JSON.stringify({
              id: profile.id,
              full_name: profile.full_name,
              email: profile.email,
              phone: profile.phone,
              address: profile.address,
              city: profile.city,
              pincode: profile.pincode,
            })
          );
        }
      } catch (err) {
        console.error("Profile loading error:", err);

        if (isMounted) {
          setError(err.message || "Unable to load your profile.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadCustomerProfile();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  // HANDLE INPUT CHANGES
  function handleChange(e) {
    const { name, value } = e.target;

    setCustomer((previousCustomer) => ({
      ...previousCustomer,
      [name]: value,
    }));

    setSaved(false);
    setError("");
  }

  // SAVE CUSTOMER PROFILE TO MYSQL
  async function handleSave(e) {
    e.preventDefault();

    setSaving(true);
    setSaved(false);
    setError("");

    try {
      const token = localStorage.getItem("reador_token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/auth/profile`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            full_name: customer.name,
            phone: customer.phone,
            address: customer.address,
            city: customer.city,
            pincode: customer.pincode,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("reador_token");
        localStorage.removeItem("reador_customer");
        navigate("/login", { replace: true });
        return;
      }

      if (!response.ok || !data.success || !data.customer) {
        throw new Error(
          data.message || "Unable to save your profile."
        );
      }

      const profile = data.customer;

      const updatedCustomer = {
        name: profile.full_name || "",
        email: profile.email || "",
        phone: profile.phone || "",
        address: profile.address || "",
        city: profile.city || "",
        pincode: profile.pincode || "",
      };

      setCustomer(updatedCustomer);

      localStorage.setItem(
        "reador_customer",
        JSON.stringify({
          id: profile.id,
          full_name: profile.full_name,
          email: profile.email,
          phone: profile.phone,
          address: profile.address,
          city: profile.city,
          pincode: profile.pincode,
        })
      );

      setSaved(true);
    } catch (err) {
      console.error("Profile saving error:", err);
      setError(err.message || "Unable to save your profile.");
    } finally {
      setSaving(false);
    }
  }

  // LOGOUT
  function handleLogout() {
    localStorage.removeItem("reador_token");
    localStorage.removeItem("reador_customer");

    navigate("/login", { replace: true });
  }

  return (
    <main className="account-page">
      <div className="account-container">

        {/* ACCOUNT HEADING */}
        <div className="account-heading">
          <span>MY ACCOUNT</span>

          <h1>
            {customer.name
              ? `Welcome, ${customer.name}.`
              : "Welcome to Reador."}
          </h1>

          <p>
            Manage your profile, orders and personal information.
          </p>
        </div>

        {loading ? (
          <div className="account-loading">
            Loading your account details...
          </div>
        ) : (
          <div className="account-layout">

            {/* SIDEBAR */}
            <aside className="account-sidebar">

              <div className="account-user">
                <div className="account-avatar">
                  {customer.name
                    ? customer.name.charAt(0).toUpperCase()
                    : "R"}
                </div>

                <h3>{customer.name || "Your Account"}</h3>

                <p>{customer.email || "Welcome to Reador"}</p>
              </div>

              <button
                type="button"
                className={activeTab === "dashboard" ? "active" : ""}
                onClick={() => setActiveTab("dashboard")}
              >
                <span>▦</span> Dashboard
              </button>

              <button
                type="button"
                className={activeTab === "profile" ? "active" : ""}
                onClick={() => setActiveTab("profile")}
              >
                <span>👤</span> My Profile
              </button>

              <button
                type="button"
                className={activeTab === "address" ? "active" : ""}
                onClick={() => setActiveTab("address")}
              >
                <span>📍</span> My Address
              </button>

              <Link to="/my-orders" className="account-sidebar-link">
                <span>📦</span> My Orders
              </Link>

              <Link to="/wishlist" className="account-sidebar-link">
                <span>♡</span> My Wishlist
              </Link>

              <Link to="/shop" className="account-sidebar-link">
                <span>📚</span> Continue Shopping
              </Link>

              <button
                type="button"
                className="account-logout-btn"
                onClick={handleLogout}
              >
                <span>↪</span> Logout
              </button>

            </aside>

            {/* CONTENT */}
            <section className="account-content">

              {/* DASHBOARD TAB */}
              {activeTab === "dashboard" && (
                <>
                  <div className="account-content-heading">
                    <h2>Account Overview</h2>
                    <p>
                      Welcome back. Here's a quick look at your Reador account.
                    </p>
                  </div>

                  <div className="account-overview-grid">

                    <Link
                      to="/my-orders"
                      className="account-overview-card"
                    >
                      <span className="account-overview-icon">📦</span>
                      <span className="account-overview-title">
                        My Orders
                      </span>
                      <span className="account-overview-description">
                        View your order history and updates.
                      </span>
                    </Link>

                    <button
                      type="button"
                      className="account-overview-card"
                      onClick={() => setActiveTab("address")}
                    >
                      <span className="account-overview-icon">📍</span>
                      <span className="account-overview-title">
                        My Address
                      </span>
                      <span className="account-overview-description">
                        Manage your delivery details.
                      </span>
                    </button>

                    <button
                      type="button"
                      className="account-overview-card"
                      onClick={() => setActiveTab("profile")}
                    >
                      <span className="account-overview-icon">👤</span>
                      <span className="account-overview-title">
                        My Profile
                      </span>
                      <span className="account-overview-description">
                        Update your personal information.
                      </span>
                    </button>

                    <Link
                      to="/wishlist"
                      className="account-overview-card"
                    >
                      <span className="account-overview-icon">♡</span>
                      <span className="account-overview-title">
                        My Wishlist
                      </span>
                      <span className="account-overview-description">
                        Find the books you have saved.
                      </span>
                    </Link>

                  </div>

                  <div className="account-summary">
                    <div className="account-content-heading account-summary-heading">
                      <h2>Personal Details</h2>
                      <p>Your registered account information.</p>
                    </div>

                    <div className="account-summary-details">
                      <div>
                        <span>Full Name</span>
                        <strong>{customer.name || "Not provided"}</strong>
                      </div>

                      <div>
                        <span>Email Address</span>
                        <strong>{customer.email || "Not provided"}</strong>
                      </div>

                      <div>
                        <span>Phone Number</span>
                        <strong>{customer.phone || "Not provided"}</strong>
                      </div>

                      <div>
                        <span>City</span>
                        <strong>{customer.city || "Not provided"}</strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="account-save-btn"
                      onClick={() => setActiveTab("profile")}
                    >
                      Edit Profile
                    </button>
                  </div>
                </>
              )}

              {/* PROFILE TAB */}
              {activeTab === "profile" && (
                <>
                  <div className="account-content-heading">
                    <h2>Personal Information</h2>
                    <p>Update your personal details below.</p>
                  </div>

                  <form onSubmit={handleSave} className="account-form">
                    <div className="account-form-grid">

                      <div className="account-field">
                        <label>Full Name</label>

                        <input
                          type="text"
                          name="name"
                          value={customer.name}
                          onChange={handleChange}
                          placeholder="Enter your full name"
                          maxLength="150"
                          required
                        />
                      </div>

                      <div className="account-field">
                        <label>Email Address</label>

                        <input
                          type="email"
                          name="email"
                          value={customer.email}
                          readOnly
                          placeholder="Your registered email"
                        />
                      </div>

                      <div className="account-field">
                        <label>Phone Number</label>

                        <input
                          type="tel"
                          name="phone"
                          value={customer.phone}
                          onChange={handleChange}
                          placeholder="Enter your phone number"
                          maxLength="20"
                        />
                      </div>

                    </div>

                    <button
                      type="submit"
                      className="account-save-btn"
                      disabled={saving}
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>

                    {saved && (
                      <p className="account-success">
                        Your profile has been saved successfully!
                      </p>
                    )}

                    {error && (
                      <p className="account-error">{error}</p>
                    )}
                  </form>
                </>
              )}

              {/* ADDRESS TAB */}
              {activeTab === "address" && (
                <>
                  <div className="account-content-heading">
                    <h2>My Address</h2>
                    <p>Manage your delivery address.</p>
                  </div>

                  <form onSubmit={handleSave} className="account-form">
                    <div className="account-form-grid">

                      <div className="account-field account-full">
                        <label>Address</label>

                        <textarea
                          name="address"
                          value={customer.address}
                          onChange={handleChange}
                          placeholder="House number, street and area"
                          maxLength="500"
                          required
                        />
                      </div>

                      <div className="account-field">
                        <label>City</label>

                        <input
                          type="text"
                          name="city"
                          value={customer.city}
                          onChange={handleChange}
                          placeholder="Enter your city"
                          maxLength="100"
                          required
                        />
                      </div>

                      <div className="account-field">
                        <label>PIN Code</label>

                        <input
                          type="text"
                          name="pincode"
                          value={customer.pincode}
                          onChange={handleChange}
                          placeholder="6-digit PIN code"
                          maxLength="6"
                          pattern="[0-9]{6}"
                          required
                        />
                      </div>

                    </div>

                    <button
                      type="submit"
                      className="account-save-btn"
                      disabled={saving}
                    >
                      {saving ? "Saving..." : "Save Address"}
                    </button>

                    {saved && (
                      <p className="account-success">
                        Your address has been saved successfully!
                      </p>
                    )}

                    {error && (
                      <p className="account-error">{error}</p>
                    )}
                  </form>
                </>
              )}

            </section>
          </div>
        )}
      </div>

      <style>{`
        .account-page {
          background: #f8f6f1;
          padding: 65px 20px 90px;
          min-height: 650px;
          color: #29251f;
        }

        .account-container {
          max-width: 1150px;
          margin: auto;
        }

        .account-heading {
          text-align: center;
          margin-bottom: 45px;
        }

        .account-heading > span {
          color: #a77b4c;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 3px;
        }

        .account-heading h1 {
          font-size: clamp(30px, 5vw, 43px);
          margin: 12px 0;
          font-family: Georgia, serif;
        }

        .account-heading p {
          color: #81796f;
          font-size: 14px;
        }

        .account-layout {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 25px;
          align-items: start;
        }

        .account-sidebar,
        .account-content {
          background: #fff;
          border: 1px solid #eee8df;
          border-radius: 10px;
          padding: 28px;
        }

        .account-user {
          text-align: center;
          padding-bottom: 25px;
          border-bottom: 1px solid #eee8df;
          margin-bottom: 20px;
        }

        .account-avatar {
          width: 65px;
          height: 65px;
          border-radius: 50%;
          background: #332b24;
          color: #fff;
          display: grid;
          place-items: center;
          margin: auto auto 12px;
          font-size: 25px;
          font-family: Georgia, serif;
        }

        .account-user h3 {
          margin: 0 0 6px;
          font-size: 16px;
        }

        .account-user p {
          margin: 0;
          color: #91877d;
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        .account-sidebar button,
        .account-sidebar-link {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 12px;
          margin-bottom: 7px;
          border: none;
          background: transparent;
          color: #554c43;
          text-align: left;
          text-decoration: none;
          font-size: 14px;
          border-radius: 5px;
          cursor: pointer;
          font-family: inherit;
          box-sizing: border-box;
        }

        .account-sidebar button.active,
        .account-sidebar button:hover,
        .account-sidebar-link:hover {
          background: #f4eee6;
          color: #936b42;
        }

        .account-sidebar .account-logout-btn {
          color: #b33a32;
          border-top: 1px solid #eee8df;
          border-radius: 0;
          margin-top: 12px;
          padding-top: 20px;
        }

        .account-sidebar .account-logout-btn:hover {
          background: #fff2f0;
          color: #9f2721;
        }

        .account-content {
          min-height: 400px;
          padding: 35px;
        }

        .account-overview-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 32px;
        }

        .account-overview-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 9px;
          min-height: 145px;
          padding: 22px;
          border: 1px solid #eee8df;
          border-radius: 8px;
          background: #fff;
          color: #29251f;
          text-align: left;
          text-decoration: none;
          font: inherit;
          cursor: pointer;
          transition: border-color .2s ease, transform .2s ease, background .2s ease;
        }

        .account-overview-card:hover {
          border-color: #c5a27d;
          background: #fdfbf8;
          transform: translateY(-2px);
        }

        .account-overview-icon {
          color: #a77b4c;
          font-size: 23px;
        }

        .account-overview-title {
          font-size: 15px;
          font-weight: 700;
        }

        .account-overview-description {
          color: #81796f;
          font-size: 12px;
          line-height: 1.5;
        }

        .account-summary {
          padding-top: 8px;
          border-top: 1px solid #eee8df;
        }

        .account-summary-heading {
          margin-top: 22px;
        }

        .account-summary-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .account-summary-details div {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 0;
        }

        .account-summary-details span {
          color: #91877d;
          font-size: 12px;
        }

        .account-summary-details strong {
          color: #40382f;
          font-size: 13px;
          font-weight: 600;
          overflow-wrap: anywhere;
        }

        .account-content-heading {
          padding-bottom: 22px;
          border-bottom: 1px solid #eee8df;
          margin-bottom: 28px;
        }

        .account-content-heading h2 {
          margin: 0 0 8px;
          font-family: Georgia, serif;
          font-size: 25px;
        }

        .account-content-heading p {
          margin: 0;
          color: #91877d;
          font-size: 13px;
        }

        .account-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 22px;
        }

        .account-field {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .account-field label {
          font-size: 13px;
          font-weight: 600;
          color: #50463d;
        }

        .account-field input,
        .account-field textarea {
          width: 100%;
          box-sizing: border-box;
          padding: 14px;
          border: 1px solid #e6dfd5;
          border-radius: 5px;
          outline: none;
          background: #fff;
          font-family: inherit;
          font-size: 13px;
          color: #29251f;
        }

        .account-field input:focus,
        .account-field textarea:focus {
          border-color: #a77b4c;
        }

        .account-field input:read-only {
          background: #f8f6f1;
          color: #81796f;
          cursor: not-allowed;
        }

        .account-field textarea {
          min-height: 100px;
          resize: vertical;
        }

        .account-full {
          grid-column: 1 / -1;
        }

        .account-save-btn {
          background: #302820;
          color: #fff;
          border: none;
          padding: 14px 27px;
          margin-top: 28px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 13px;
          transition: background .25s ease;
        }

        .account-save-btn:hover {
          background: #a77b4c;
        }

        .account-save-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .account-success {
          color: #267344;
          font-size: 13px;
          margin-top: 15px;
        }

        .account-error {
          color: #c0392b;
          font-size: 13px;
          margin-top: 15px;
        }

        .account-loading {
          background: #fff;
          border: 1px solid #eee8df;
          border-radius: 10px;
          padding: 35px;
          text-align: center;
          color: #81796f;
        }

        @media (max-width: 700px) {
          .account-layout {
            grid-template-columns: 1fr;
          }

          .account-content {
            padding: 24px 18px;
          }

          .account-form-grid,
          .account-overview-grid,
          .account-summary-details {
            grid-template-columns: 1fr;
          }

          .account-full {
            grid-column: auto;
          }
        }
      `}</style>
    </main>
  );
}

export default Account;