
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
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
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

    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            full_name: form.full_name.trim(),
            email: form.email.trim().toLowerCase(),
            phone: form.phone.trim(),
            password: form.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Registration failed.");
      }

      if (data.token) {
        localStorage.setItem("reador_token", data.token);
      }

      if (data.customer) {
        localStorage.setItem(
          "reador_customer",
          JSON.stringify(data.customer)
        );
      }

      navigate(data.token ? "/account" : "/login");

    } catch (err) {
      setError(err.message || "Unable to create your account.");

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">

      <div className="register-card">

        {/* BRAND LOGO */}
        <Link to="/" className="register-logo">
          READOR<span>.</span>
        </Link>

        {/* PAGE HEADING */}
        <div className="register-heading">
          <span>JOIN THE READOR COMMUNITY</span>

          <h1>Create your account</h1>

          <p>
            Discover your next favourite book with us.
          </p>
        </div>

        {/* REGISTER FORM */}
        <form onSubmit={handleSubmit}>

          {/* FULL NAME */}
          <label htmlFor="register-name">
            Full Name
          </label>

          <input
            id="register-name"
            name="full_name"
            type="text"
            placeholder="Enter your full name"
            value={form.full_name}
            onChange={handleChange}
            autoComplete="name"
            required
          />

          {/* EMAIL */}
          <label htmlFor="register-email">
            Email Address
          </label>

          <input
            id="register-email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />

          {/* PHONE */}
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
          />

          {/* PASSWORD */}
          <label htmlFor="register-password">
            Password
          </label>

          <input
            id="register-password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Create a password"
            value={form.password}
            onChange={handleChange}
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            required
          />

          {/* CONFIRM PASSWORD */}
          <label htmlFor="register-confirm-password">
            Confirm Password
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
          />

          {/* SHOW PASSWORD */}
          <label className="register-show-password">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) =>
                setShowPassword(e.target.checked)
              }
            />

            Show password
          </label>

          {/* ERROR MESSAGE */}
          {error && (
            <p className="register-error" role="alert">
              {error}
            </p>
          )}

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            className="register-submit"
            disabled={loading}
          >
            {loading
              ? "CREATING ACCOUNT..."
              : "CREATE ACCOUNT"}
          </button>

        </form>

        {/* LOGIN LINK */}
        <p className="register-footer">
          Already have an account?{" "}
          <Link to="/login">
            Sign In
          </Link>
        </p>

        {/* SHOPPING LINK */}
        <Link to="/shop" className="register-back">
          ← Continue Shopping
        </Link>

      </div>

    </main>
  );
}

export default Register;
