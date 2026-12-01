
import { useState } from "react";
import { Link } from "react-router-dom";

function Account() {
  const [activeTab, setActiveTab] = useState("profile");
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  });

  const [saved, setSaved] = useState(false);

  function handleChange(e) {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value,
    });
    setSaved(false);
  }

  function handleSave(e) {
    e.preventDefault();
    localStorage.setItem("reador_customer", JSON.stringify(customer));
    setSaved(true);
  }

  return (
    <main className="account-page">
      <div className="account-container">

        <div className="account-heading">
          <span>MY ACCOUNT</span>
          <h1>Welcome to Reador.</h1>
          <p>Manage your profile, orders and personal information.</p>
        </div>

        <div className="account-layout">

          {/* SIDEBAR */}
          <aside className="account-sidebar">
            <div className="account-user">
              <div className="account-avatar">
                {customer.name ? customer.name.charAt(0).toUpperCase() : "R"}
              </div>
              <h3>{customer.name || "Your Account"}</h3>
              <p>{customer.email || "Welcome to Reador"}</p>
            </div>

            <button
              className={activeTab === "profile" ? "active" : ""}
              onClick={() => setActiveTab("profile")}
            >
              <span>👤</span> My Profile
            </button>

            <button
              className={activeTab === "address" ? "active" : ""}
              onClick={() => setActiveTab("address")}
            >
              <span>📍</span> My Address
            </button>

            <Link to="/my-orders" className="account-sidebar-link">
              <span>📦</span> My Orders
            </Link>

            <Link to="/shop" className="account-sidebar-link">
              <span>📚</span> Continue Shopping
            </Link>
          </aside>

          {/* CONTENT */}
          <section className="account-content">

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
                        required
                      />
                    </div>

                    <div className="account-field">
                      <label>Email Address</label>
                      <input
                        type="email"
                        name="email"
                        value={customer.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                        required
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
                      />
                    </div>

                  </div>

                  <button type="submit" className="account-save-btn">
                    Save Changes
                  </button>

                  {saved && (
                    <p className="account-success">
                      Your profile has been saved successfully!
                    </p>
                  )}
                </form>
              </>
            )}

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
                        required
                      />
                    </div>

                  </div>

                  <button type="submit" className="account-save-btn">
                    Save Address
                  </button>

                  {saved && (
                    <p className="account-success">
                      Your address has been saved successfully!
                    </p>
                  )}
                </form>
              </>
            )}

          </section>
        </div>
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
        }

        .account-sidebar button.active,
        .account-sidebar button:hover,
        .account-sidebar-link:hover {
          background: #f4eee6;
          color: #936b42;
        }

        .account-content {
          min-height: 400px;
          padding: 35px;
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

        .account-success {
          color: #267344;
          font-size: 13px;
          margin-top: 15px;
        }

        @media (max-width: 700px) {
          .account-layout {
            grid-template-columns: 1fr;
          }

          .account-content {
            padding: 24px 18px;
          }

          .account-form-grid {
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
