
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    const fullName = form.full_name.trim();
    const normalizedEmail = form.email.trim().toLowerCase();
    const phone = form.phone.trim();

    if (!fullName || !normalizedEmail || !form.password) {
      setError("Please complete all required fields.");
      return;
    }

    if (fullName.length > 150) {
      setError("Your name cannot exceed 150 characters.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (normalizedEmail.length > 255) {
      setError("Email address is too long.");
      return;
    }

    if (phone.length > 20) {
      setError("Phone number cannot exceed 20 characters.");
      return;
    }

    if (phone && !/^[+()\d\s-]+$/.test(phone)) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (
      phone &&
      phone.replace(/\D/g, "").length < 7
    ) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password.length > 72) {
      setError("Password cannot exceed 72 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/api/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            full_name: fullName,
            email: normalizedEmail,
            phone: phone || null,
            password: form.password,
          }),
        }
      );

      let data;

      try {
        data = await response.json();
      } catch {
        throw new Error(
          "The server returned an invalid response. Please try again."
        );
      }

      if (
        !response.ok ||
        !data.success ||
        !data.token ||
        !data.customer
      ) {
        throw new Error(
          data.message || "Unable to create your account."
        );
      }

      // Save the real authenticated session.
      localStorage.setItem("reador_token", data.token);

      // Save the registered customer information.
      localStorage.setItem(
        "reador_customer",
        JSON.stringify(data.customer)
      );

      // Open the real customer account.
      navigate("/account", { replace: true });

    } catch (err) {
      console.error("Reador registration error:", err);

      setError(
        err.message ||
        "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <div className="register-card">

        <Link to="/" className="register-logo">
          READOR<span>.</span>
        </Link>

        <div className="register-heading">
          <span>JOIN THE READOR COMMUNITY</span>
          <h1>Create your account</h1>
          <p>
            Discover your next favourite book with us.
          </p>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="register-field">
            <label htmlFor="register-name">
              Full Name *
            </label>

            <input
              id="register-name"
              name="full_name"
              type="text"
              placeholder="Enter your full name"
              value={form.full_name}
              onChange={handleChange}
              autoComplete="name"
              maxLength={150}
              required
              disabled={loading}
            />
          </div>

          <div className="register-field">
            <label htmlFor="register-email">
              Email Address *
            </label>

            <input
              id="register-email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              maxLength={255}
              required
              disabled={loading}
            />
          </div>

          <div className="register-field">
            <label htmlFor="register-phone">
              Phone Number
            </label>

            <input
              id="register-phone"
              name="phone"
              type="tel"
              placeholder="Enter your phone number"
              value={form.phone}
              onChange={handleChange}
              autoComplete="tel"
              maxLength={20}
              disabled={loading}
            />
          </div>

          <div className="register-field">
            <label htmlFor="register-password">
              Password *
            </label>

            <div className="register-password-input">
              <input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="register-field">
            <label htmlFor="register-confirm-password">
              Confirm Password *
            </label>

            <input
              id="register-confirm-password"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              placeholder="Confirm your password"
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              required
              disabled={loading}
            />
          </div>

          <label className="register-show-password">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) =>
                setShowPassword(e.target.checked)
              }
              disabled={loading}
            />
            Show password
          </label>

          <p className="register-password-hint">
            Use at least 8 characters for your password.
          </p>

          {error && (
            <div className="register-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="register-submit"
            disabled={loading}
          >
            {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
          </button>

        </form>

        <p className="register-footer">
          Already have an account?{" "}
          <Link to="/login">Sign In</Link>
        </p>

        <Link to="/shop" className="register-back">
          ← Continue Shopping
        </Link>

      </div>

      <style>{`
        .register-page {
          min-height: 75vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 55px 20px;
          background: #f8f8f8;
        }

        .register-card {
          width: 100%;
          max-width: 490px;
          padding: 40px;
          background: #ffffff;
          border-radius: 12px;
          box-shadow: 0 8px 35px rgba(0,0,0,0.07);
          box-sizing: border-box;
        }

        .register-logo {
          display: block;
          text-align: center;
          font-size: 32px;
          font-weight: 800;
          letter-spacing: 1px;
          color: #171717;
          text-decoration: none;
          margin-bottom: 30px;
        }

        .register-logo span {
          color: #d4a017;
        }

        .register-heading {
          text-align: center;
          margin-bottom: 28px;
        }

        .register-heading > span {
          color: #b58913;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .register-heading h1 {
          color: #171717;
          font-size: 26px;
          margin: 12px 0;
        }

        .register-heading p {
          color: #777777;
          font-size: 14px;
        }

        .register-field {
          margin-bottom: 19px;
        }

        .register-field label {
          display: block;
          color: #333333;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 8px;
        }

        .register-field input {
          width: 100%;
          height: 47px;
          padding: 0 13px;
          border: 1px solid #dddddd;
          border-radius: 6px;
          outline: none;
          font-size: 14px;
          box-sizing: border-box;
          background: #ffffff;
          color: #222222;
          transition: border-color 0.2s ease;
        }

        .register-field input:focus {
          border-color: #d4a017;
        }

        .register-field input:disabled {
          background: #f5f5f5;
        }

        .register-show-password {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #555555;
          font-size: 13px;
          cursor: pointer;
        }

        .register-show-password input {
          accent-color: #b58913;
        }

        .register-password-hint {
          color: #888888;
          font-size: 12px;
          margin: 10px 0 18px;
        }

        .register-error {
          background: #fff0f0;
          color: #c62828;
          border: 1px solid #ffd5d5;
          padding: 12px;
          border-radius: 6px;
          font-size: 13px;
          margin-bottom: 18px;
        }

        .register-submit {
          width: 100%;
          height: 49px;
          background: #171717;
          color: #ffffff;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.5px;
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .register-submit:hover:not(:disabled) {
          background: #b58913;
        }

        .register-submit:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .register-footer {
          text-align: center;
          color: #777777;
          font-size: 13px;
          margin-top: 25px;
        }

        .register-footer a {
          color: #b58913;
          font-weight: 700;
          text-decoration: none;
        }

        .register-back {
          display: block;
          text-align: center;
          border-top: 1px solid #eeeeee;
          padding-top: 20px;
          margin-top: 23px;
          color: #555555;
          font-size: 13px;
          text-decoration: none;
        }

        .register-back:hover {
          color: #b58913;
        }

        @media (max-width: 480px) {
          .register-card {
            padding: 30px 22px;
          }

          .register-heading h1 {
            font-size: 23px;
          }
        }
      `}</style>
    </main>
  );
}

export default Register;
