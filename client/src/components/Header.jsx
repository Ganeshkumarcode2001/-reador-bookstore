
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useStore } from "../context/StoreContext.jsx";

function Header() {
  const navigate = useNavigate();
  const { cart, wishlist } = useStore();

  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("reador_token"))
  );

  useEffect(() => {
    const updateLoginStatus = () => {
      setIsLoggedIn(Boolean(localStorage.getItem("reador_token")));
    };

    window.addEventListener("storage", updateLoginStatus);

    return () => {
      window.removeEventListener("storage", updateLoginStatus);
    };
  }, []);

  const cartCount = (cart || []).reduce(
    (total, item) => total + Number(item.quantity || 1),
    0
  );

  const wishlistCount = (wishlist || []).length;

  function handleSearch(e) {
    e.preventDefault();
    const value = e.target.search.value.trim();

    if (value) {
      navigate(`/shop?search=${encodeURIComponent(value)}`);
    }
  }

  function handleLogout() {
    // Clear browser login session only.
    // Customer profile in Railway MySQL remains unchanged.
    localStorage.removeItem("reador_token");
    localStorage.removeItem("reador_customer");

    setIsLoggedIn(false);
    navigate("/login", { replace: true });
  }

  return (
    <header className="reador-header reador-header-premium">
      <div className="reador-header-inner">

        {/* LOGO */}
        <Link to="/" className="reador-logo">
          <span className="reador-logo-mark">R</span>
          <span className="reador-logo-text">
            reador<span>.</span>
            <small>THE ART OF READING</small>
          </span>
        </Link>

        {/* SEARCH */}
        <form
          className="reador-search reador-search-premium"
          onSubmit={handleSearch}
        >
          <span className="reador-search-icon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 5 5" />
            </svg>
          </span>

          <input
            type="search"
            name="search"
            placeholder="Search books, authors..."
            aria-label="Search books and authors"
          />

          <button type="submit">Search</button>
        </form>

        {/* HEADER ACTIONS */}
        <div className="reador-actions reador-actions-premium">

          {/* ACCOUNT */}
          <Link
            to={isLoggedIn ? "/account" : "/login"}
            className="reador-header-action"
          >
            <span className="reador-action-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" />
              </svg>
            </span>
            <span className="reador-action-label">Account</span>
          </Link>

          {/* MY ORDERS */}
          <Link to="/my-orders" className="reador-header-action">
            <span className="reador-action-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
                <path d="M9 8h6M9 12h6M9 16h4" />
              </svg>
            </span>
            <span className="reador-action-label">My Orders</span>
          </Link>

          {/* WISHLIST */}
          <Link to="/wishlist" className="reador-header-action">
            <span className="reador-action-icon reador-count-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.8 4.8a5.1 5.1 0 0 0-7.2 0L12 6.4l-1.6-1.6a5.1 5.1 0 0 0-7.2 7.2L12 20l8.8-8a5.1 5.1 0 0 0 0-7.2Z" />
              </svg>

              {wishlistCount > 0 && (
                <span className="reador-header-count">
                  {wishlistCount}
                </span>
              )}
            </span>
            <span className="reador-action-label">Wishlist</span>
          </Link>

          {/* CART */}
          <Link to="/cart" className="reador-header-action">
            <span className="reador-action-icon reador-count-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 1.9-1.5L21 8H6" />
                <circle cx="9.5" cy="20" r="1.3" />
                <circle cx="17" cy="20" r="1.3" />
              </svg>

              {cartCount > 0 && (
                <span className="reador-header-count">
                  {cartCount}
                </span>
              )}
            </span>
            <span className="reador-action-label">Cart</span>
          </Link>

          {/* LOGOUT */}
          {isLoggedIn && (
            <button
              type="button"
              onClick={handleLogout}
              className="reador-header-action"
              style={{
                border: "none",
                background: "transparent",
                cursor: "pointer",
                font: "inherit",
              }}
            >
              <span className="reador-action-label">Logout</span>
            </button>
          )}

        </div>
      </div>
    </header>
  );
}

export default Header;
