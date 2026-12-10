
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError("Please enter your email address and password.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: normalizedEmail,
          password,
        }),
      });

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
          data.message || "Invalid email or password. Please try again."
        );
      }

      // Store the authenticated session.
      localStorage.setItem("reador_token", data.token);

      // Store customer details returned by the real backend.
      localStorage.setItem(
        "reador_customer",
        JSON.stringify(data.customer)
      );

      // Open the customer account after successful authentication.
      navigate("/account", { replace: true });

    } catch (err) {
      console.error("Reador login error:", err);

      setError(
        err.message ||
        "Unable to connect to Reador. Please check your internet connection."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">

          <div className="login-logo">
            <Link to="/" className="logo-text">
              Read<span>or</span>
            </Link>
            <p>Welcome back to Reador</p>
          </div>

          <div className="login-heading">
            <h1>Login to Your Account</h1>
            <p>Enter your details to access your account.</p>
          </div>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>

              <input
                id="email"
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                maxLength={255}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <div className="password-label">
                <label htmlFor="password">Password</label>

                <Link to="/forgot-password">
                  Forgot Password?
                </Link>
              </div>

              <div className="password-input">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  disabled={loading}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="login-register">
            <p>
              Don't have an account?{" "}
              <Link to="/register">Create Account</Link>
            </p>
          </div>

          <div className="login-footer">
            <Link to="/">← Continue Shopping</Link>
          </div>

        </div>
      </div>

      <style>{`
        .login-page {
          min-height: 75vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 55px 20px;
          background: #f8f8f8;
        }

        .login-container {
          width: 100%;
          max-width: 480px;
        }

        .login-card {
          background: #ffffff;
          padding: 42px;
          border-radius: 12px;
          box-shadow: 0 8px 35px rgba(0, 0, 0, 0.07);
        }

        .login-logo {
          text-align: center;
          margin-bottom: 32px;
        }

        .logo-text {
          font-size: 34px;
          font-weight: 800;
          color: #111111;
          text-decoration: none;
          letter-spacing: -1px;
        }

        .logo-text span {
          color: #d4a017;
        }

        .login-logo p {
          color: #777777;
          margin-top: 8px;
          font-size: 14px;
        }

        .login-heading {
          text-align: center;
          margin-bottom: 28px;
        }

        .login-heading h1 {
          font-size: 25px;
          color: #171717;
          margin-bottom: 9px;
        }

        .login-heading p {
          font-size: 14px;
          color: #777777;
        }

        .login-error {
          background: #fff0f0;
          color: #c62828;
          border: 1px solid #ffd5d5;
          padding: 12px 14px;
          border-radius: 6px;
          font-size: 13px;
          margin-bottom: 20px;
        }

        .form-group {
          margin-bottom: 22px;
        }

        .form-group label {
          display: block;
          font-size: 14px;
          font-weight: 600;
          color: #333333;
          margin-bottom: 9px;
        }

        .form-group input {
          width: 100%;
          height: 48px;
          padding: 0 14px;
          border: 1px solid #dddddd;
          border-radius: 6px;
          outline: none;
          font-size: 14px;
          color: #222222;
          background: #ffffff;
          box-sizing: border-box;
          transition: border-color 0.2s ease;
        }

        .form-group input:focus {
          border-color: #d4a017;
        }

        .form-group input:disabled {
          background: #f5f5f5;
          cursor: not-allowed;
        }

        .password-label {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .password-label a {
          font-size: 12px;
          color: #b58913;
          text-decoration: none;
          margin-bottom: 9px;
        }

        .password-label a:hover,
        .login-register a:hover,
        .login-footer a:hover {
          text-decoration: underline;
        }

        .password-input {
          position: relative;
        }

        .password-input input {
          padding-right: 65px;
        }

        .password-toggle {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          border: none;
          background: transparent;
          color: #a17a12;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
        }

        .password-toggle:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }

        .login-button {
          width: 100%;
          height: 49px;
          border: none;
          border-radius: 6px;
          background: #171717;
          color: #ffffff;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .login-button:hover:not(:disabled) {
          background: #b58913;
        }

        .login-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .login-register {
          text-align: center;
          margin-top: 25px;
          font-size: 13px;
          color: #777777;
        }

        .login-register a {
          color: #b58913;
          font-weight: 600;
          text-decoration: none;
        }

        .login-footer {
          text-align: center;
          border-top: 1px solid #eeeeee;
          padding-top: 20px;
          margin-top: 25px;
        }

        .login-footer a {
          color: #555555;
          font-size: 13px;
          text-decoration: none;
        }

        @media (max-width: 480px) {
          .login-card {
            padding: 30px 22px;
          }

          .login-heading h1 {
            font-size: 22px;
          }
        }
      `}</style>
    </div>
  );
}

export default Login;
