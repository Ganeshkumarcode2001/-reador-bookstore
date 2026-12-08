
import { useState } from "react";
import { Link } from "react-router-dom";

// Production uses Render; local development uses localhost.
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to send reset link."
        );
      }

      setMessage(data.message);
    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="forgot-password-page" style={styles.page}>
      <div className="forgot-password-card" style={styles.card}>
        <Link to="/" style={styles.logo}>
          reador<span>.</span>
        </Link>

        <div style={styles.icon}>✉</div>

        <h1 style={styles.heading}>Forgot Password?</h1>

        <p style={styles.description}>
          Don't worry! Enter the email address associated with your
          Reador account. We'll send you a secure link to reset your password.
        </p>

        {message ? (
          <div style={styles.successBox}>
            <div style={styles.successIcon}>✓</div>

            <h3 style={styles.successTitle}>Check your email</h3>

            <p style={styles.successText}>{message}</p>

            <p style={styles.note}>
              If your account exists, you should receive an email shortly.
              The reset link expires in 15 minutes.
            </p>

            <button
              type="button"
              style={styles.button}
              onClick={() => {
                setMessage("");
                setEmail("");
              }}
            >
              Try Another Email
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <label style={styles.label}>Email Address</label>

            <input
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              required
            />

            {error && <p style={styles.error}>{error}</p>}

            <button
              type="submit"
              disabled={loading}
              style={{
                ...styles.button,
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}

        <Link to="/login" style={styles.backLink}>
          ← Back to Login
        </Link>
      </div>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "70vh",
    background: "#f8f5ef",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "55px 20px",
  },

  card: {
    width: "100%",
    maxWidth: "490px",
    background: "#fff",
    padding: "45px",
    borderRadius: "8px",
    boxShadow: "0 8px 35px rgba(0,0,0,0.06)",
    boxSizing: "border-box",
    textAlign: "center",
  },

  logo: {
    display: "block",
    color: "#9b7048",
    fontSize: "32px",
    fontWeight: "800",
    textDecoration: "none",
    marginBottom: "30px",
  },

  icon: {
    width: "65px",
    height: "65px",
    borderRadius: "50%",
    background: "#f5eee6",
    color: "#9b7048",
    fontSize: "29px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    margin: "0 auto 20px",
  },

  heading: {
    color: "#29251f",
    fontSize: "28px",
    margin: "0 0 12px",
  },

  description: {
    color: "#777",
    fontSize: "14px",
    lineHeight: "1.8",
    marginBottom: "30px",
  },

  label: {
    display: "block",
    textAlign: "left",
    color: "#40382f",
    fontSize: "14px",
    fontWeight: "600",
    marginBottom: "9px",
  },

  input: {
    width: "100%",
    padding: "15px",
    border: "1px solid #ded8cf",
    borderRadius: "4px",
    fontSize: "14px",
    boxSizing: "border-box",
    outlineColor: "#9b7048",
  },

  button: {
    width: "100%",
    padding: "15px",
    marginTop: "22px",
    background: "#9b7048",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
  },

  backLink: {
    display: "inline-block",
    marginTop: "28px",
    color: "#9b7048",
    fontSize: "14px",
    fontWeight: "600",
    textDecoration: "none",
  },

  error: {
    color: "#c0392b",
    fontSize: "13px",
    textAlign: "left",
    marginTop: "12px",
  },

  successBox: {
    background: "#f6faf5",
    border: "1px solid #dcebd9",
    borderRadius: "6px",
    padding: "22px 17px",
  },

  successIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    background: "#e2f1df",
    color: "#347a3c",
    fontSize: "25px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    margin: "0 auto 12px",
  },

  successTitle: {
    color: "#29251f",
    margin: "0 0 10px",
  },

  successText: {
    color: "#486b46",
    fontSize: "14px",
    lineHeight: "1.7",
  },

  note: {
    color: "#777",
    fontSize: "12px",
    lineHeight: "1.6",
  },
};

export default ForgotPassword;
