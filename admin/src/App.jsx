
import { useEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  BookOpen,
  House,
  LayoutDashboard,
  ShoppingBag,
  Users,
  FileText,
  Settings,
  LogOut,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ArrowRight,
} from "lucide-react";

import "./App.css";
import HomeEditor from "./pages/HomeEditor";
import BooksEditor from "./pages/BooksEditor";

const API_URL = "https://reador-backend.onrender.com";

// ==========================================
// ADMIN LOGIN PAGE
// ==========================================

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Login failed.");
      }

      // Store Admin authentication token
      localStorage.setItem("reador_admin_token", data.token);

      // Store Admin profile information
      localStorage.setItem(
        "reador_admin_user",
        JSON.stringify(data.admin)
      );

      navigate("/dashboard");

    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the server. Check that your backend is running."
          : err.message
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">

      {/* LEFT SIDE - BRANDING */}

      <section className="login-visual">

        <div className="visual-brand">

          <div className="brand-icon">
            <BookOpen size={25} />
          </div>

          <span>READOR</span>

        </div>

        <div className="visual-content">

          <span className="eyebrow">
            ADMINISTRATION PORTAL
          </span>

          <h1>
            Manage your store.
            <br />
            Grow your story.
          </h1>

          <p>
            Your central workspace to manage books, orders,
            customers and everything that makes Reador special.
          </p>

          <div className="visual-decoration">
            <BookOpen size={90} strokeWidth={0.8} />
          </div>

        </div>

        <p className="visual-footer">
          READOR · YOUR WORLD OF BOOKS
        </p>

      </section>

      {/* RIGHT SIDE - LOGIN FORM */}

      <section className="login-panel">

        <div className="login-card">

          <div className="mobile-brand">
            <BookOpen size={25} />
            READOR
          </div>

          <span className="login-label">
            WELCOME BACK
          </span>

          <h2>Admin Sign In</h2>

          <p className="login-description">
            Enter your administrator credentials to continue.
          </p>

          <form onSubmit={handleLogin}>

            {/* EMAIL FIELD */}

            <label htmlFor="email">
              Email address
            </label>

            <div className="input-wrap">

              <Mail size={18} />

              <input
                id="email"
                type="email"
                placeholder="Enter your admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />

            </div>

            {/* PASSWORD FIELD */}

            <label htmlFor="password">
              Password
            </label>

            <div className="input-wrap">

              <LockKeyhole size={18} />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>

            </div>

            {/* ERROR MESSAGE */}

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            {/* LOGIN BUTTON */}

            <button
              className="login-button"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Signing in..."
                : "Sign In to Dashboard"}

              {!loading && <ArrowRight size={18} />}

            </button>

          </form>

          <p className="login-security">
            <LockKeyhole size={14} />
            Secure administrator access
          </p>

        </div>

        <p className="copyright">
          © {new Date().getFullYear()} Reador. All rights reserved.
        </p>

      </section>

    </main>
  );
}


// ==========================================
// ADMIN DASHBOARD
// ==========================================

function Dashboard() {

  const navigate = useNavigate();
  const location = useLocation();

  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  // VERIFY ADMIN AUTHENTICATION

  useEffect(() => {

    const token = localStorage.getItem("reador_admin_token");

    let isMounted = true;

    async function verifyAdmin() {

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      try {

        const response = await fetch(
          `${API_URL}/api/admin/me`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Session expired. Please login again.");
        }

        if (isMounted) {
          setAdmin(data.admin);
        }

      } catch (error) {

        localStorage.removeItem("reador_admin_token");
        localStorage.removeItem("reador_admin_user");

        if (isMounted) {
          navigate("/login", { replace: true });
        }

      } finally {

        if (isMounted) {
          setChecking(false);
        }

      }
    }

    verifyAdmin();

    return () => {
      isMounted = false;
    };

  }, [navigate]);


  // ADMIN LOGOUT

  function logout() {

    localStorage.removeItem("reador_admin_token");
    localStorage.removeItem("reador_admin_user");

    navigate("/login", { replace: true });

  }


  // SHOW LOADING SCREEN

  if (checking || !admin) {

    return (
      <div className="loading-screen">
        Verifying administrator access...
      </div>
    );

  }


  // SIDEBAR MENU ITEMS

  const menu = [

    {
      icon: LayoutDashboard,
      label: "Dashboard",
      path: "/dashboard",
    },

    {
      icon: House,
      label: "Home Page",
      path: "/home-editor",
    },

    {
      icon: BookOpen,
      label: "Books",
      path: "/books",
    },

    {
      icon: ShoppingBag,
      label: "Orders",
      path: "/orders",
    },

    {
      icon: Users,
      label: "Customers",
      path: "/customers",
    },

    {
      icon: FileText,
      label: "Blog",
      path: "/blog",
    },

    {
      icon: Settings,
      label: "Settings",
      path: "/settings",
    },

  ];


  return (

    <div className="dashboard-layout">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="sidebar-brand">

          <BookOpen size={26} />

          <span>READOR</span>

        </div>

        <p className="sidebar-caption">
          MANAGEMENT
        </p>

        {/* NAVIGATION */}

        <nav>

          {menu.map((item) => {

            const Icon = item.icon;

            const isActive = location.pathname === item.path;

            return (

              <button
                key={item.label}
                type="button"
                className={`nav-item ${
                  isActive ? "active" : ""
                }`}
                onClick={() => navigate(item.path)}
              >

                <Icon size={19} />

                {item.label}

              </button>

            );

          })}

        </nav>

        {/* LOGOUT */}

        <button
          type="button"
          className="logout-button"
          onClick={logout}
        >

          <LogOut size={18} />

          Sign Out

        </button>

      </aside>


      {/* MAIN DASHBOARD CONTENT */}

      <main className="dashboard-main">

        {/* HEADER */}

        <header className="dashboard-header">

          <div>

            <span className="header-eyebrow">
              ADMINISTRATION
            </span>

            <h2>Dashboard</h2>

          </div>

          {/* ADMIN PROFILE */}

          <div className="admin-profile">

            <div className="avatar">

              {admin.name?.charAt(0)?.toUpperCase() || "A"}

            </div>

            <div>

              <strong>{admin.name}</strong>

              <span>{admin.role}</span>

            </div>

          </div>

        </header>


        {/* WELCOME SECTION */}

        <section className="welcome-card">

          <div>

            <span>
              READOR ADMIN CMS
            </span>

            <h1>
              Welcome back, {admin.name}!
            </h1>

            <p>
              Your bookstore management workspace is ready.
            </p>

          </div>

          <BookOpen
            size={72}
            strokeWidth={1}
          />

        </section>


        {/* MANAGEMENT SECTION */}

        <h3 className="section-heading">
          Store Management
        </h3>


        {/* MANAGEMENT CARDS */}

        <div className="dashboard-cards">

          {menu.slice(1).map((item) => {

            const Icon = item.icon;

            return (

              <div
                className="management-card"
                key={item.label}
                onClick={() => navigate(item.path)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" ||
                    event.key === " "
                  ) {
                    event.preventDefault();
                    navigate(item.path);
                  }
                }}
              >

                <div className="management-icon">

                  <Icon size={23} />

                </div>

                <h3>
                  {item.label}
                </h3>

                <p>
                  Manage your store's{" "}
                  {item.label.toLowerCase()}.
                </p>

                <span>

                  {item.label === "Home Page"
                    ? "Edit Home Page"
                    : item.label === "Books"
                      ? "Manage Books"
                      : "Coming next"}

                  <ArrowRight size={15} />

                </span>

              </div>

            );

          })}

        </div>

      </main>

    </div>

  );

}


// ==========================================
// MAIN APPLICATION ROUTES
// ==========================================

export default function App() {

  return (

    <Routes>

      {/* DEFAULT PAGE */}

      <Route
        path="/"
        element={
          <Navigate to="/login" replace />
        }
      />


      {/* ADMIN LOGIN */}

      <Route
        path="/login"
        element={<Login />}
      />


      {/* ADMIN DASHBOARD */}

      <Route
        path="/dashboard"
        element={<Dashboard />}
      />


      {/* HOME PAGE EDITOR */}

      <Route
        path="/home-editor"
        element={<HomeEditor />}
      />


      {/* BOOKS MANAGEMENT */}

      <Route
        path="/books"
        element={<BooksEditor />}
      />


      {/* UNKNOWN ROUTES */}

      <Route
        path="*"
        element={
          <Navigate to="/login" replace />
        }
      />

    </Routes>

  );

}
