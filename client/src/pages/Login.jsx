
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

// Production uses Render; local development uses localhost.
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Login failed.");
      }

      localStorage.setItem("reador_token", data.token);
      localStorage.setItem(
        "reador_customer",
        JSON.stringify(data.customer)
      );

      navigate("/account");
    } catch (err) {
      setError(
        err.message || "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <Link to="/" className="login-logo">
            reador<span>.</span>
          </Link>
          <small>THE ART OF READING</small>
        </div>

        <div className="login-heading">
          <span>WELCOME BACK</span>
          <h1>Sign in to Reador.</h1>
          <p>Continue your reading journey with us.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email Address</label>
          <input
            id="login-email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
            autoComplete="email"
            required
          />

          <div className="login-password-heading">
            <label htmlFor="login-password">Password</label>
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>

          <div className="login-password-wrap">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button
            className="login-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "SIGNING IN..." : "SIGN IN"}
          </button>
        </form>

        <p className="login-register">
          New to Reador?{" "}
          <Link to="/register">Create an Account</Link>
        </p>

        <Link to="/shop" className="login-back">
          ← Continue Shopping
        </Link>
      </div>

      <style>{`
        .login-page {
          min-height: 650px;
          padding: 65px 20px;
          background: #f8f6f1;
          display: flex;
          justify-content: center;
          align-items: center;
          color: #302820;
        }

        .login-card {
          width: 100%;
          max-width: 460px;
          background: #fff;
          padding: 45px;
          border: 1px solid #eee8df;
          border-radius: 10px;
          box-shadow: 0 12px 40px rgba(50,40,30,.05);
        }

        .login-brand {
          text-align: center;
          margin-bottom: 38px;
        }

        .login-logo {
          display: block;
          font-family: Georgia, serif;
          font-size: 42px;
          font-weight: bold;
          color: #302820;
          text-decoration: none;
        }

        .login-logo span { color: #a77b4c; }

        .login-brand small {
          letter-spacing: 3px;
          font-size: 9px;
          color: #a77b4c;
        }

        .login-heading { margin-bottom: 30px; }

        .login-heading > span {
          color: #a77b4c;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .login-heading h1 {
          font-family: Georgia, serif;
          font-size: 30px;
          margin: 10px 0;
        }

        .login-heading p {
          color: #91877d;
          font-size: 13px;
        }

        .login-card form > label,
        .login-password-heading label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 9px;
        }

        .login-card input {
          width: 100%;
          box-sizing: border-box;
          padding: 14px;
          border: 1px solid #e6dfd5;
          border-radius: 5px;
          margin-bottom: 22px;
          outline: none;
          font-size: 13px;
        }

        .login-card input:focus {
          border-color: #a77b4c;
        }

        .login-password-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .login-password-heading a {
          font-size: 12px;
          color: #a77b4c;
          text-decoration: none;
          margin-bottom: 9px;
        }

        .login-password-wrap {
          position: relative;
        }

        .login-password-wrap input {
          padding-right: 65px;
        }

        .login-password-wrap button {
          position: absolute;
          right: 12px;
          top: 13px;
          border: none;
          background: none;
          color: #a77b4c;
          cursor: pointer;
          font-size: 12px;
        }

        .login-error {
          color: #c0392b;
          font-size: 13px;
          margin: -8px 0 15px;
        }

        .login-submit {
          width: 100%;
          padding: 16px;
          border: none;
          border-radius: 4px;
          background: #302820;
          color: white;
          font-weight: 600;
          letter-spacing: 1px;
          cursor: pointer;
          transition: background .25s;
        }

        .login-submit:hover { background: #a77b4c; }
        .login-submit:disabled { opacity: .6; cursor: not-allowed; }

        .login-register {
          text-align: center;
          margin-top: 28px;
          font-size: 13px;
          color: #81796f;
        }

        .login-register a {
          color: #a77b4c;
          font-weight: 600;
          text-decoration: none;
        }

        .login-back {
          display: block;
          text-align: center;
          margin-top: 25px;
          color: #81796f;
          text-decoration: none;
          font-size: 12px;
        }

        @media (max-width: 500px) {
          .login-card { padding: 30px 22px; }
          .login-heading h1 { font-size: 26px; }
        }
      `}</style>
    </main>
  );
}

export default Login;
