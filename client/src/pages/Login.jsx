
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
        throw new Error("The server returned an invalid response.");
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

      // Save the authenticated customer session.
      localStorage.setItem("reador_token", data.token);
      localStorage.setItem(
        "reador_customer",
        JSON.stringify(data.customer)
      );

      // Open the customer dashboard.
      navigate("/account", { replace: true });
    } catch (err) {
      console.error("Reador login error:", err);

      setError(
        err.message ||
          "Unable to connect to Reador. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="reador-login">
      <style>{`
        .reador-login {
          min-height: 85vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 65px 20px;
          background: #f7f4ee;
          font-family: Arial, sans-serif;
        }

        .reador-login * {
          box-sizing: border-box;
        }

        .login-card {
          width: 100%;
          max-width: 470px;
          padding: 45px 42px;
          background: #ffffff;
          border: 1px solid #eae4d9;
          border-radius: 12px;
          box-shadow: 0 12px 40px rgba(42, 32, 20, 0.07);
        }

        .login-brand {
          text-align: center;
          margin-bottom: 32px;
        }

        .login-brand a {
          color: #29231e;
          font-family: Georgia, serif;
          font-size: 39px;
          font-weight: bold;
          text-decoration: none;
          letter-spacing: -2px;
        }

        .login-brand a span {
          color: #b28a4b;
        }

        .login-brand p {
          color: #77716a;
          font-size: 13px;
          margin-top: 9px;
          letter-spacing: 1px;
        }

        .login-title {
          text-align: center;
          margin-bottom: 30px;
        }

        .login-title h1 {
          color: #29231e;
          font-family: Georgia, serif;
          font-size: 29px;
          font-weight: 500;
          margin: 0 0 10px;
        }

        .login-title p {
          color: #77716a;
          font-size: 14px;
          line-height: 1.6;
          margin: 0;
        }

        .login-field {
          margin-bottom: 21px;
        }

        .login-field label {
          display: block;
          color: #38322c;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 9px;
        }

        .login-field input {
          width: 100%;
          height: 49px;
          border: 1px solid #ded8ce;
          border-radius: 5px;
          padding: 0 14px;
          background: #fff;
          color: #29231e;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .login-field input:focus {
          border-color: #b28a4b;
          box-shadow: 0 0 0 3px rgba(178, 138, 75, 0.12);
        }

        .login-password-wrap {
          position: relative;
        }

        .login-password-wrap input {
          padding-right: 75px;
        }

        .login-show-password {
          position: absolute;
          top: 50%;
          right: 13px;
          transform: translateY(-50%);
          border: 0;
          background: transparent;
          color: #9a773f;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
        }

        .login-forgot {
          display: flex;
          justify-content: flex-end;
          margin-top: -8px;
          margin-bottom: 23px;
        }

        .login-forgot a,
        .login-create a {
          color: #a47c3e;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
        }

        .login-forgot a:hover,
        .login-create a:hover {
          color: #735126;
          text-decoration: underline;
        }

        .login-error {
          padding: 12px 14px;
          margin-bottom: 20px;
          color: #a32c2c;
          background: #fff0ef;
          border: 1px solid #f1ceca;
          border-radius: 5px;
          font-size: 13px;
          line-height: 1.5;
        }

        .login-submit {
          width: 100%;
          height: 51px;
          border: 0;
          border-radius: 5px;
          background: #29231e;
          color: #fff;
          font-size: 14px;
          font-weight: 600;
          letter-spacing: 1px;
          cursor: pointer;
          transition: background 0.2s, transform 0.2s;
        }

        .login-submit:hover:not(:disabled) {
          background: #a47c3e;
          transform: translateY(-1px);
        }

        .login-submit:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .login-create {
          text-align: center;
          margin-top: 27px;
          color: #77716a;
          font-size: 13px;
          line-height: 1.8;
        }

        .login-divider {
          height: 1px;
          background: #eee9e1;
          margin: 27px 0 20px;
        }

        .login-home {
          display: block;
          text-align: center;
          color: #77716a;
          font-size: 13px;
          text-decoration: none;
        }

        .login-home:hover {
          color: #a47c3e;
        }

        @media (max-width: 520px) {
          .reador-login {
            padding: 35px 14px;
          }

          .login-card {
            padding: 35px 23px;
          }

          .login-title h1 {
            font-size: 25px;
          }
        }
      `}</style>

      <section className="login-card">
        <div className="login-brand">
          <Link to="/">
            Read<span>or</span>
          </Link>
          <p>YOUR WORLD OF BOOKS</p>
        </div>

        <div className="login-title">
          <h1>Welcome Back</h1>
          <p>Sign in to continue your reading journey.</p>
        </div>

        {error && (
          <div className="login-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="login-field">
            <label htmlFor="reador-email">Email Address</label>
            <input
              id="reador-email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="reador-password">Password</label>

            <div className="login-password-wrap">
              <input
                id="reador-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="login-show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "HIDE" : "SHOW"}
              </button>
            </div>
          </div>

          <div className="login-forgot">
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "SIGNING IN..." : "SIGN IN"}
          </button>
        </form>

        <div className="login-create">
          Don't have an account?{" "}
          <Link to="/register">Create Account</Link>
        </div>

        <div className="login-divider" />

        <Link to="/" className="login-home">
          ← Continue Shopping
        </Link>
      </section>
    </main>
  );
}

export default Login;
