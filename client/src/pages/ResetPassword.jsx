
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Reset link is missing. Please request a new reset link.");
      return;
    }

    if (password.length < 8 || password.length > 72) {
      setError("Password must be between 8 and 72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/reset-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token, password }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update password.");
      }

      setSuccess(true);
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={styles.page}>
      <div style={styles.card}>
        <Link to="/" style={styles.logo}>reador<span>.</span></Link>

        {success ? (
          <>
            <div style={styles.successIcon}>✓</div>
            <h1 style={styles.heading}>Password Updated!</h1>
            <p style={styles.description}>
              Your Reador password has been changed successfully.
              You can now sign in using your new password.
            </p>
            <Link to="/login" style={styles.button}>
              Continue to Login
            </Link>
          </>
        ) : (
          <>
            <div style={styles.icon}>🔒</div>

            <h1 style={styles.heading}>Create New Password</h1>

            <p style={styles.description}>
              Choose a strong password for your Reador account.
            </p>

            <form onSubmit={handleSubmit}>
              <label style={styles.label}>New Password</label>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
                minLength={8}
                maxLength={72}
                required
              />

              <label style={styles.label}>Confirm New Password</label>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={styles.input}
                required
              />

              <label style={styles.showPassword}>
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                />
                Show password
              </label>

              <p style={styles.hint}>
                Password must contain at least 8 characters.
              </p>

              {error && <p style={styles.error}>{error}</p>}

              <button
                type="submit"
                disabled={loading}
                style={{
                  ...styles.button,
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? "Updating Password..." : "Update Password"}
              </button>
            </form>
          </>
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
    fontSize: "38px",
    marginBottom: "15px",
  },
  successIcon: {
    width: "65px",
    height: "65px",
    borderRadius: "50%",
    background: "#e4f2e1",
    color: "#347a3c",
    fontSize: "34px",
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
    marginTop: "18px",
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
  showPassword: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#666",
    fontSize: "13px",
    marginTop: "15px",
  },
  hint: {
    textAlign: "left",
    color: "#888",
    fontSize: "12px",
  },
  error: {
    color: "#c0392b",
    fontSize: "13px",
    textAlign: "left",
    marginTop: "12px",
  },
  button: {
    display: "block",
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
    textDecoration: "none",
    boxSizing: "border-box",
  },
  backLink: {
    display: "inline-block",
    marginTop: "28px",
    color: "#9b7048",
    fontSize: "14px",
    fontWeight: "600",
    textDecoration: "none",
  },
};

export default ResetPassword;
