
import React from "react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="reador-footer">
      <div className="reador-footer-inner">

        <div className="reador-footer-brand-section">
          <h3 className="reador-footer-brand">reador.</h3>
          <p className="reador-footer-tagline">
            The Art of Reading
          </p>
        </div>

        <p className="reador-footer-copyright">
          © 2026 <span>Reador Bookstore.</span> All Rights Reserved.
        </p>

      </div>
    </footer>
  );
}

export default Footer;
