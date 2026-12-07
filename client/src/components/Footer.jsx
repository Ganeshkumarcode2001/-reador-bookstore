
import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  const socialLinks = [
    {
      name: "Instagram",
      url: "https://www.instagram.com/",
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" className="reador-social-fill" />
        </svg>
      )
    },
    {
      name: "Facebook",
      url: "https://www.facebook.com/",
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14 21v-8h3l.5-4H14V7c0-1.2.4-2 2-2h2V1.4C17.3 1.2 16.3 1 15 1c-3.5 0-5.5 2.1-5.5 5.8V9H6v4h3.5v8H14z" />
        </svg>
      )
    },
    {
      name: "X",
      url: "https://x.com/",
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.5 22H2.3l7.3-8.4L1.8 2h6.5l4.5 6.8L18.9 2zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20z" />
        </svg>
      )
    },
    {
      name: "YouTube",
      url: "https://www.youtube.com/",
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z" />
        </svg>
      )
    }
  ];

  return (
    <footer className="reador-footer">
      <div className="reador-footer-inner">

        {/* BRAND */}
        <div className="reador-footer-main">

          <div className="reador-footer-brand-section">
            <Link to="/" className="reador-footer-brand">
              reador<span>.</span>
            </Link>

            <p className="reador-footer-tagline">
              The Art of Reading
            </p>

            <p className="reador-footer-description">
              Discover stories, explore new ideas and find inspiration
              in every chapter. Your next favourite book starts here.
            </p>

            <div className="reador-footer-socials">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ${social.name}`}
                  title={social.name}
                  className="reador-social-link"
                >
                  {social.icon}
                </a>
              ))}

              <a
                href="mailto:"
                aria-label="Send an email"
                title="Email"
                className="reador-social-link"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m3 6 9 7 9-7" />
                </svg>
              </a>
            </div>
          </div>

          {/* QUICK LINKS */}
          <div className="reador-footer-column">
            <h4>Explore</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/shop">Shop</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/blog">Our Blog</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          {/* CUSTOMER LINKS */}
          <div className="reador-footer-column">
            <h4>Customer Care</h4>
            <ul>
              <li><Link to="/my-account">My Account</Link></li>
              <li><Link to="/wishlist">My Wishlist</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
              <li><Link to="/my-orders">My Orders</Link></li>
              <li><Link to="/contact">Help & Support</Link></li>
            </ul>
          </div>

          {/* CONNECT */}
          <div className="reador-footer-column reador-footer-connect">
            <h4>Stay Connected</h4>
            <p>
              Follow us for reading inspiration, new arrivals
              and stories worth sharing.
            </p>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="reador-footer-connect-link"
            >
              Explore Instagram <span>↗</span>
            </a>
          </div>

        </div>

        {/* COPYRIGHT */}
        <div className="reador-footer-bottom">
          <p className="reador-footer-copyright">
            © 2026 <span>Reador Bookstore.</span> All Rights Reserved.
          </p>

          <p className="reador-footer-bottom-note">
            Made for the love of reading.
          </p>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
