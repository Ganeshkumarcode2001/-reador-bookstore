
import { NavLink } from "react-router-dom";

function Navbar() {
  return (
    <nav className="reador-navbar reador-navbar-premium">
      <div className="reador-nav-inner">

        <NavLink to="/" end className="reador-nav-link">
          Home
        </NavLink>

        <NavLink to="/shop" className="reador-nav-link">
          Shop
        </NavLink>

        <NavLink to="/blog" className="reador-nav-link">
          Blog
        </NavLink>

        <NavLink to="/wishlist" className="reador-nav-link">
          Wishlist
        </NavLink>

        <NavLink to="/cart" className="reador-nav-link">
          Cart
        </NavLink>

        <NavLink to="/contact" className="reador-nav-link">
          Contact Us
        </NavLink>

      </div>
    </nav>
  );
}

export default Navbar;
