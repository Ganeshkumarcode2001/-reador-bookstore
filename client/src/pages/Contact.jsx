
import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Contact.css";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const storeAddress =
  "245 Reading Avenue, Westminster, London, SW1A 1AA, United Kingdom";

const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(
  storeAddress
)}&output=embed`;

const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  storeAddress
)}`;

function Contact() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    message: "",
  });

  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prevForm) => ({
      ...prevForm,
      [name]: value,
    }));

    setSuccess(false);
    setErrorMessage("");
  };

  // =====================================
  // CONTACT FORM SUBMISSION
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSuccess(false);
    setErrorMessage("");
    setLoading(true);

    // Stop waiting if the server takes longer than 30 seconds
    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 30000);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/contact`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
          signal: controller.signal,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to send your message."
        );
      }

      setSuccess(true);

      setForm({
        firstName: "",
        lastName: "",
        phone: "",
        email: "",
        message: "",
      });

    } catch (error) {
      console.error("Contact form submission error:", error);

      if (error.name === "AbortError") {
        setErrorMessage(
          "The request timed out. Please try again later."
        );
      } else {
        setErrorMessage(
          error.message ||
            "Something went wrong. Please try again."
        );
      }

    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  return (
    <main className="reador-contact-page">

      {/* =====================================
          CONTACT HERO
      ===================================== */}

      <section className="contact-hero">
        <span>WE WOULD LOVE TO HEAR FROM YOU</span>

        <h1>
          Get in <em>Touch</em>
        </h1>

        <p>
          Have a question, suggestion or need help?
          We're here to make your reading experience better.
        </p>

        <div>
          <Link to="/">Home</Link> / Contact Us
        </div>
      </section>

      {/* =====================================
          CONTACT MAIN
      ===================================== */}

      <section className="contact-main">

        {/* CONTACT INFORMATION */}

        <div className="contact-information">
          <h2>Get In Touch With Us!</h2>

          <div className="contact-info-grid">

            {/* PHONE */}

            <div className="contact-info-card">
              <span className="contact-icon">☎</span>

              <h3>Phone Number</h3>

              <a href="tel:+442079460123">
                +44 20 7946 0123
              </a>
            </div>

            {/* EMAIL */}

            <div className="contact-info-card">
              <span className="contact-icon">✉</span>

              <h3>Email</h3>

              <a href="mailto:contact@reador.co.uk">
                contact@reador.co.uk
              </a>
            </div>

            {/* LOCATION */}

            <div className="contact-info-card">
              <span className="contact-icon">⌖</span>

              <h3>Location</h3>

              <p>
                245 Reading Avenue,
                Westminster, London,
                SW1A 1AA, United Kingdom
              </p>
            </div>

            {/* WORKING HOURS */}

            <div className="contact-info-card">
              <span className="contact-icon">◷</span>

              <h3>Working Hours</h3>

              <p>Monday – Saturday</p>
              <p>09:00 AM – 06:00 PM</p>

              <span className="contact-closed">
                Sunday – Closed
              </span>
            </div>

          </div>
        </div>

        {/* =====================================
            CONTACT FORM
        ===================================== */}

        <div className="contact-form-section">

          <h2>Contact Us</h2>

          {success && (
            <div className="contact-success" role="status">
              Thank you! Your message has been sent successfully!
            </div>
          )}

          {errorMessage && (
            <div className="contact-error" role="alert">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="contact-form-grid">

              {/* FIRST NAME */}

              <div className="contact-field">
                <label htmlFor="contact-first-name">
                  First Name *
                </label>

                <input
                  id="contact-first-name"
                  type="text"
                  name="firstName"
                  placeholder="Enter first name"
                  value={form.firstName}
                  onChange={handleChange}
                  maxLength={150}
                  required
                />
              </div>

              {/* LAST NAME */}

              <div className="contact-field">
                <label htmlFor="contact-last-name">
                  Last Name
                </label>

                <input
                  id="contact-last-name"
                  type="text"
                  name="lastName"
                  placeholder="Enter last name"
                  value={form.lastName}
                  onChange={handleChange}
                  maxLength={150}
                />
              </div>

              {/* PHONE */}

              <div className="contact-field">
                <label htmlFor="contact-phone">
                  Mobile Number *
                </label>

                <input
                  id="contact-phone"
                  type="tel"
                  name="phone"
                  placeholder="Enter mobile number"
                  value={form.phone}
                  onChange={handleChange}
                  maxLength={30}
                  required
                />
              </div>

              {/* EMAIL */}

              <div className="contact-field">
                <label htmlFor="contact-email">
                  Email Address *
                </label>

                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  placeholder="Enter email address"
                  value={form.email}
                  onChange={handleChange}
                  maxLength={254}
                  required
                />
              </div>

              {/* MESSAGE */}

              <div className="contact-field contact-full">
                <label htmlFor="contact-message">
                  Message *
                </label>

                <textarea
                  id="contact-message"
                  name="message"
                  placeholder="Write your message here..."
                  rows="6"
                  value={form.message}
                  onChange={handleChange}
                  maxLength={5000}
                  required
                />
              </div>

            </div>

            {/* SUBMIT BUTTON */}

            <button
              type="submit"
              className="contact-submit-btn"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Message"}

              {!loading && <span>→</span>}
            </button>

          </form>

        </div>

      </section>

      {/* =====================================
          GOOGLE MAPS LOCATION
      ===================================== */}

      <section className="contact-map-section">

        <div className="contact-map-heading">
          <span>FIND YOUR WAY TO READOR</span>

          <h2>Visit Our <em>Location</em></h2>

          <p>
            Find us on the map and plan your visit.
          </p>
        </div>

        <div className="contact-map-container">

          <iframe
            title="Reador bookstore location on Google Maps"
            src={mapUrl}
            width="100%"
            height="450"
            style={{ border: 0 }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />

        </div>

        <div className="contact-map-footer">

          <div className="contact-map-address">
            <span className="contact-icon">⌖</span>

            <div>
              <h3>Reador Bookstore</h3>
              <p>{storeAddress}</p>
            </div>
          </div>

          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-directions-btn"
          >
            Get Directions <span>↗</span>
          </a>

        </div>

      </section>

    </main>
  );
}

export default Contact;
