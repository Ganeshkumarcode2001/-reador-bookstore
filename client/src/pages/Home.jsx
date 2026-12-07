
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../Home.css";

// =========================================
// CUSTOMER TESTIMONIALS
// =========================================

const testimonials = [
  {
    name: "Ananya R.",
    location: "Chennai",
    initials: "AR",
    review:
      "A lovely place to discover books. The collection feels thoughtfully selected, and I found a book I've wanted to read for a long time.",
  },
  {
    name: "Rahul K.",
    location: "Coimbatore",
    initials: "RK",
    review:
      "I enjoy browsing Reador. The website is easy to use, the book selection is great, and the overall shopping experience feels smooth.",
  },
  {
    name: "Priya S.",
    location: "Bengaluru",
    initials: "PS",
    review:
      "I love finding books that inspire me to learn something new. Reador makes discovering my next read enjoyable.",
  },
  {
    name: "Arjun M.",
    location: "Hyderabad",
    initials: "AM",
    review:
      "A clean and welcoming bookstore experience. The featured collections make it easy to explore different genres.",
  },
  {
    name: "Meera V.",
    location: "Kochi",
    initials: "MV",
    review:
      "I came looking for personal development books and found several interesting choices. Looking forward to exploring more.",
  },
  {
    name: "Karthik P.",
    location: "Madurai",
    initials: "KP",
    review:
      "The website has a beautiful design and makes book discovery simple. A great place for anyone who enjoys reading.",
  },
  {
    name: "Divya N.",
    location: "Tiruppur",
    initials: "DN",
    review:
      "Reador makes me want to spend more time discovering new books. I especially like the curated book selections.",
  },
];

// =========================================
// HOME COMPONENT
// =========================================

function Home() {
  const [rating, setRating] = useState(0);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const bookstoreVideoRef = useRef(null);

  // =========================================
  // RATING COUNTER ANIMATION
  // =========================================

  useEffect(() => {
    const startTime = Date.now();
    const duration = 1800;

    const timer = setInterval(() => {
      const progress = Math.min(
        (Date.now() - startTime) / duration,
        1
      );

      setRating(Number((progress * 4.8).toFixed(1)));

      if (progress >= 1) {
        clearInterval(timer);
      }
    }, 30);

    return () => clearInterval(timer);
  }, []);

  // =========================================
  // AUTOMATIC TESTIMONIAL SLIDER
  // Changes every 4 seconds
  // =========================================

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial((current) => {
        return (current + 1) % testimonials.length;
      });
    }, 4000);

    return () => clearInterval(timer);
  }, []);

  // =========================================
  // BOOKSTORE VIDEO SCROLL AUTOPLAY
  // Play muted when visible
  // Pause when not visible
  // =========================================

  useEffect(() => {
    const video = bookstoreVideoRef.current;

    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      {
        threshold: 0.35,
      }
    );

    observer.observe(video);

    return () => {
      observer.disconnect();
      video.pause();
    };
  }, []);

  // =========================================
  // OPEN VIDEO IN NEW TAB WITH SOUND
  // =========================================

  const openBookstoreVideo = () => {
    window.open(
      "/reador-video-player.html",
      "_blank",
      "noopener,noreferrer"
    );
  };

  // =========================================
  // HOME PAGE UI
  // =========================================

  return (
    <main className="reador-home-new">

      {/* =====================================
          HERO SECTION
      ===================================== */}

      <section className="home-premium-hero">

        <div className="home-hero-left">

          <span className="home-eyebrow">
            YOUR NEXT CHAPTER STARTS HERE
          </span>

          <h1>
            Books that inspire.
            <br />
            <span>Stories that stay.</span>
          </h1>

          <p>
            Discover your next favourite read. From timeless classics
            to modern bestsellers, find books that spark imagination,
            inspire growth and stay with you long after the last page.
          </p>

          <div className="home-hero-buttons">

            <Link to="/shop" className="home-primary-btn">
              Explore Collection <span>→</span>
            </Link>

            <Link to="/shop" className="home-secondary-btn">
              Discover Books
            </Link>

          </div>

          <div className="home-trust-row">

            <div className="home-trust-item">
              <strong>Curated</strong>
              <span>Collections</span>
            </div>

            <div className="home-trust-divider"></div>

            <div className="home-trust-item">
              <strong>Every Page</strong>
              <span>Inspires You</span>
            </div>

            <div className="home-trust-divider"></div>

            <div className="home-trust-item">
              <strong>Every Reader</strong>
              <span>Belongs Here</span>
            </div>

          </div>

        </div>

        <div className="home-hero-right">

          <div className="home-hero-image-wrap">

            <div className="home-hero-image-bg"></div>

            <img
              src="/assets/atomic-habits.jpg"
              alt="Atomic Habits book"
              className="home-hero-book"
            />

            <div className="home-floating-note">

              <span className="home-note-icon">✦</span>

              <div>
                <strong>A little reading</strong>
                <span>Changes everything</span>
              </div>

            </div>

            <div className="home-hero-badge">
              <span>READ</span>
              <strong>MORE.</strong>
              <span>LIVE MORE.</span>
            </div>

          </div>

        </div>

      </section>

      {/* =====================================
          BENEFITS STRIP
      ===================================== */}

      <section className="home-benefits-strip">

        <div className="home-benefit">
          <span className="home-benefit-icon">♡</span>

          <div>
            <strong>Books for every reader</strong>
            <span>Discover your next favourite</span>
          </div>
        </div>

        <div className="home-benefit">
          <span className="home-benefit-icon">✧</span>

          <div>
            <strong>Curated collections</strong>
            <span>Explore books worth reading</span>
          </div>
        </div>

        <div className="home-benefit">
          <span className="home-benefit-icon">↗</span>

          <div>
            <strong>Grow with every page</strong>
            <span>Ideas that inspire your life</span>
          </div>
        </div>

      </section>

      {/* =====================================
          CATEGORY SECTION
      ===================================== */}

      <section className="home-category-section">

        <div className="home-section-heading">

          <div>
            <span className="home-section-label">
              FIND YOUR NEXT READ
            </span>

            <h2>Explore by category</h2>

            <p>
              There's a book for every mood, moment and ambition.
            </p>
          </div>

          <Link to="/shop" className="home-view-all">
            View all books <span>→</span>
          </Link>

        </div>

        <div className="home-category-grid">

          <Link
            to="/shop"
            className="home-category-card home-cat-fiction"
          >
            <div className="home-category-number">01</div>

            <div className="home-category-content">
              <span>Stories & imagination</span>
              <h3>Fiction</h3>
              <p>Escape into unforgettable worlds.</p>
              <span className="home-category-arrow">↗</span>
            </div>
          </Link>

          <Link
            to="/shop"
            className="home-category-card home-cat-business"
          >
            <div className="home-category-number">02</div>

            <div className="home-category-content">
              <span>Ideas & success</span>
              <h3>Business</h3>
              <p>Build knowledge and ambition.</p>
              <span className="home-category-arrow">↗</span>
            </div>
          </Link>

          <Link
            to="/shop"
            className="home-category-card home-cat-growth"
          >
            <div className="home-category-number">03</div>

            <div className="home-category-content">
              <span>Mindset & habits</span>
              <h3>Self Growth</h3>
              <p>Become a better version of you.</p>
              <span className="home-category-arrow">↗</span>
            </div>
          </Link>

          <Link
            to="/shop"
            className="home-category-card home-cat-money"
          >
            <div className="home-category-number">04</div>

            <div className="home-category-content">
              <span>Money & mindset</span>
              <h3>Finance</h3>
              <p>Make smarter money decisions.</p>
              <span className="home-category-arrow">↗</span>
            </div>
          </Link>

        </div>

      </section>

      {/* =====================================
          FEATURED BOOKS SECTION
      ===================================== */}

      <section className="home-book-showcase">

        <div className="home-section-heading">

          <div>
            <span className="home-section-label">
              HANDPICKED FOR YOU
            </span>

            <h2>Readers' favourites</h2>

            <p>
              Start with the books readers can't stop talking about.
            </p>
          </div>

          <Link to="/shop" className="home-view-all">
            Shop all books <span>→</span>
          </Link>

        </div>

        <div className="home-featured-books">

          <Link to="/shop" className="home-featured-book">

            <div className="home-featured-cover">

              <img
                src="/assets/atomic-habits.jpg"
                alt="Atomic Habits by James Clear"
              />

              <span className="home-book-tag">
                BESTSELLER
              </span>

            </div>

            <div className="home-featured-info">
              <span>PERSONAL DEVELOPMENT</span>
              <h3>Atomic Habits</h3>
              <p>James Clear</p>
            </div>

          </Link>

          <Link to="/shop" className="home-featured-book">

            <div className="home-featured-cover">

              <img
                src="/assets/psychology-of-money.jpg"
                alt="The Psychology of Money by Morgan Housel"
              />

              <span className="home-book-tag">
                POPULAR PICK
              </span>

            </div>

            <div className="home-featured-info">
              <span>FINANCE</span>
              <h3>The Psychology of Money</h3>
              <p>Morgan Housel</p>
            </div>

          </Link>

          <Link to="/shop" className="home-featured-book">

            <div className="home-featured-cover">

              <img
                src="/assets/rich-dad-poor-dad.jpg"
                alt="Rich Dad Poor Dad by Robert Kiyosaki"
              />

              <span className="home-book-tag">
                READER FAVOURITE
              </span>

            </div>

            <div className="home-featured-info">
              <span>FINANCIAL LITERACY</span>
              <h3>Rich Dad Poor Dad</h3>
              <p>Robert Kiyosaki</p>
            </div>

          </Link>

        </div>

      </section>

      {/* =====================================
          PROMOTIONAL BANNER
      ===================================== */}

      <section className="home-reading-banner">

        <div className="home-reading-banner-content">

          <span className="home-section-label">
            A WORLD BETWEEN THE PAGES
          </span>

          <h2>
            Make time for
            <br />
            <span>the things that matter.</span>
          </h2>

          <p>
            One chapter at a time. One idea at a time.
            Let every book take you somewhere new.
          </p>

          <Link to="/shop" className="home-banner-btn">
            Find your next book <span>→</span>
          </Link>

        </div>

        <div className="home-banner-decoration">
          <span className="home-banner-star">✳</span>
          <span className="home-banner-circle"></span>
          <span className="home-banner-text">
            READ • DREAM • DISCOVER
          </span>
        </div>

      </section>

      {/* =====================================
          FINAL CTA
      ===================================== */}

      <section className="home-final-cta">

        <span className="home-section-label">
          YOUR JOURNEY STARTS WITH A PAGE
        </span>

        <h2>What will you read next?</h2>

        <p>
          Your next favourite book is waiting to be discovered.
        </p>

        <Link to="/shop" className="home-primary-btn">
          Browse the Bookstore <span>→</span>
        </Link>

      </section>

      {/* =====================================
          READOR BOOKSTORE VIDEO SECTION
      ===================================== */}

      <section className="home-bookstore-video-section">

        <div className="home-bookstore-video-heading">

          <span className="home-section-label">
            THE JOY OF READING
          </span>

          <h2>
            Every page takes you
            <br />
            <span>somewhere beautiful.</span>
          </h2>

          <p>
            Slow down, discover a new story and experience
            the magic of reading with Reador.
          </p>

        </div>

        <div className="home-bookstore-video-wrapper">

          <video
            ref={bookstoreVideoRef}
            className="home-bookstore-video"
            src="/assets/reador-bookstore-video.mp4"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label="A relaxing bookstore reading experience"
          />

          <div className="home-bookstore-video-overlay">

            <span className="home-video-label">
              A MOMENT WITH A BOOK
            </span>

            <button
              type="button"
              className="home-video-play-button"
              onClick={openBookstoreVideo}
            >
              <span>▶</span>
              Play Video 
            </button>

          </div>

        </div>

      </section>

      {/* =====================================
          CUSTOMER RATING AND TESTIMONIALS
      ===================================== */}

      <section className="home-testimonials-section">

        <div className="home-testimonials-heading">

          <span className="home-section-label">
            KIND WORDS & BOOKISH MOMENTS
          </span>

          <h2>Readers love being here.</h2>

          <p>
            A little inspiration from our sample reader community.
          </p>

        </div>

        {/* RATING PANEL */}

        <div className="home-rating-panel">

          <div className="home-rating-score">

            <strong className="rating-count-animation">
              <span className="rating-number">
                {rating.toFixed(1)}
              </span>
              <span>/5</span>
            </strong>

            <div
              className="home-rating-stars animated-rating-stars"
              aria-label="5 out of 5 stars"
            >
              {"★★★★★".split("").map((star, index) => (
                <span
                  key={index}
                  style={{
                    animationDelay: `${index * 0.15}s`,
                  }}
                >
                  {star}
                </span>
              ))}
            </div>

            <span className="home-rating-caption">
              Sample rating display
            </span>

          </div>

          <div className="home-rating-divider"></div>

          <div className="home-rating-message">

            <span className="home-rating-quote">“</span>

            <div>
              <strong>Every reader has a story.</strong>

              <p>
                Discover books, explore new ideas and find your next
                favourite read with Reador.
              </p>
            </div>

          </div>

        </div>

        {/* TESTIMONIAL SLIDER */}

        <div className="home-testimonials-slider">

          <article
            className="home-testimonial-card home-testimonial-slide"
            key={activeTestimonial}
            aria-live="polite"
          >

            <div className="home-testimonial-top">

              <div className="home-testimonial-person">

                <div className="home-testimonial-avatar">
                  {testimonials[activeTestimonial].initials}
                </div>

                <div className="home-testimonial-details">

                  <h3>
                    {testimonials[activeTestimonial].name}
                  </h3>

                  <span>
                    {testimonials[activeTestimonial].location}
                  </span>

                </div>

              </div>

              <div
                className="home-testimonial-stars"
                aria-label="5 out of 5 stars"
              >
                ★★★★★
              </div>

            </div>

            <p className="home-testimonial-review">
              “{testimonials[activeTestimonial].review}”
            </p>

            <span className="home-testimonial-number">
              READER NOTE 0{activeTestimonial + 1}
            </span>

          </article>

        </div>

        {/* TESTIMONIAL NAVIGATION DOTS */}

        <div className="home-testimonial-indicators">

          {testimonials.map((testimonial, index) => (
            <button
              key={testimonial.initials}
              type="button"
              className={
                activeTestimonial === index
                  ? "home-testimonial-dot active"
                  : "home-testimonial-dot"
              }
              onClick={() => setActiveTestimonial(index)}
              aria-label={`Show testimonial ${index + 1}`}
              aria-current={
                activeTestimonial === index ? "true" : undefined
              }
            />
          ))}

        </div>

        {/* SAMPLE REVIEW DISCLAIMER */}

        <p className="home-testimonials-disclaimer">
          These are sample testimonials for website design preview.
          Customer reviews and ratings will be connected later.
        </p>

      </section>

    </main>
  );
}

export default Home;
