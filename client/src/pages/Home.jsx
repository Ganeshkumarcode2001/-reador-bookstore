import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../Home.css";

// =========================================
// API CONFIGURATION
// =========================================

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

// =========================================
// DEFAULT HOME PAGE CONTENT
// =========================================

const DEFAULT_HERO = {
  title: "Books that inspire.\nStories that stay.",
  subtitle: "YOUR NEXT CHAPTER STARTS HERE",
  description:
    "Discover your next favourite read. From timeless classics to modern bestsellers, find books that spark imagination, inspire growth and stay with you long after the last page.",
  image: "/assets/atomic-habits.jpg",
  buttonText: "Explore Collection",
  buttonLink: "/shop",
  isVisible: true,
};

// =========================================
// DEFAULT CATEGORIES
// =========================================

const DEFAULT_CATEGORIES = [
  {
    id: "fiction",
    name: "Fiction",
    subtitle: "Stories & imagination",
    description: "Escape into unforgettable worlds.",
    isVisible: true,
    displayOrder: 1,
  },
  {
    id: "business",
    name: "Business",
    subtitle: "Ideas & success",
    description: "Build knowledge and ambition.",
    isVisible: true,
    displayOrder: 2,
  },
  {
    id: "growth",
    name: "Self Growth",
    subtitle: "Mindset & habits",
    description: "Become a better version of you.",
    isVisible: true,
    displayOrder: 3,
  },
  {
    id: "finance",
    name: "Finance",
    subtitle: "Money & mindset",
    description: "Make smarter money decisions.",
    isVisible: true,
    displayOrder: 4,
  },
];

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
  const [homeContent, setHomeContent] = useState(null);
  const [homeBooks, setHomeBooks] = useState([]);
  const [booksLoading, setBooksLoading] = useState(true);

  const bookstoreVideoRef = useRef(null);

  // =========================================
  // FETCH PUBLISHED HOME PAGE CONTENT
  // =========================================

  useEffect(() => {
    const fetchHomeContent = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/page-content/public/home`
        );

        if (!response.ok) {
          console.warn(
            "Published Home CMS content not available. Using default content."
          );
          return;
        }

        const result = await response.json();

        if (result.success && result.page) {
          setHomeContent(result.page);
        }
      } catch (error) {
        console.error(
          "Unable to load published Home content:",
          error
        );
      }
    };

    fetchHomeContent();
  }, []);

  // =========================================
  // FETCH BOOKS FROM THE EXISTING MYSQL BOOKS API
  // =========================================

  useEffect(() => {
    const controller = new AbortController();

    const fetchBooks = async () => {
      try {
        const response = await fetch(`${API_URL}/api/books`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Books request failed: ${response.status}`);
        }

        const result = await response.json();

        const books = Array.isArray(result)
          ? result
          : Array.isArray(result?.books)
            ? result.books
            : Array.isArray(result?.data)
              ? result.data
              : [];

        setHomeBooks(books);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Unable to load homepage books:", error);
          setHomeBooks([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setBooksLoading(false);
        }
      }
    };

    fetchBooks();

    return () => controller.abort();
  }, []);

  // =========================================
  // BOOK COVER IMAGE HELPER
  // =========================================

  const getHomeBookImage = (book) => {
    const imageMap = {
      "rich dad poor dad": "/assets/rich-dad-poor-dad.jpg",
      "the psychology of money": "/assets/psychology-of-money.jpg",
      "atomic habits": "/assets/atomic-habits.jpg",
    };

    const title = String(book?.title || "").toLowerCase().trim();

    if (imageMap[title]) return imageMap[title];

    let image = String(
      book?.image || book?.image_url || book?.cover_image || ""
    ).trim();

    if (!image) return "/assets/atomic-habits.jpg";

    if (/^(https?:\/\/|data:|blob:)/i.test(image)) {
      return image;
    }

    image = image.replace(/\\/g, "/").replace(/^\/+/, "");
    image = image.replace(/^public\//i, "");

    if (image.startsWith("assets/")) return `/${image}`;

    if (image.startsWith("icons/")) return `/assets/${image}`;

    return `/assets/${image.split("/").pop()}`;
  };

  // =========================================
  // GET HERO CONTENT FROM CMS
  // =========================================

  const heroSection = homeContent?.sections?.find(
    (section) => section.sectionKey === "main-hero"
  );

  const hero = {
    ...DEFAULT_HERO,
    ...(heroSection || {}),
  };

  const heroTitle = hero.title || DEFAULT_HERO.title;
  const heroSubtitle = hero.subtitle || DEFAULT_HERO.subtitle;
  const heroDescription =
    hero.description || DEFAULT_HERO.description;
  const heroImage = hero.image || DEFAULT_HERO.image;

  const heroButtonText =
    hero.buttonText || DEFAULT_HERO.buttonText;

  const heroButtonLink =
    hero.buttonLink || DEFAULT_HERO.buttonLink;

  // =========================================
  // GET CATEGORIES CONTENT FROM CMS
  // =========================================

  const categoriesSection = homeContent?.sections?.find(
    (section) => section.sectionKey === "categories"
  );

  const categoriesContent = categoriesSection?.content || {};

  const categories = Array.isArray(categoriesContent.categories)
    ? categoriesContent.categories
    : DEFAULT_CATEGORIES;

  const visibleCategories = categories
    .filter((category) => category.isVisible !== false)
    .sort(
      (a, b) =>
        (Number(a.displayOrder) || 0) -
        (Number(b.displayOrder) || 0)
    );

  const categorySectionTitle =
    categoriesSection?.title ||
    categoriesContent.title ||
    "Explore by category";

  const categorySectionSubtitle =
    categoriesSection?.subtitle ||
    "FIND YOUR NEXT READ";

  const categorySectionDescription =
    categoriesSection?.description ||
    "There's a book for every mood, moment and ambition.";

  // =========================================
  // GET FEATURED BOOKS FROM PUBLISHED CMS CONTENT
  // =========================================

  const featuredBooksSection = homeContent?.sections?.find(
    (section) => section.sectionKey === "featured-books"
  );

  const featuredBooksContent = featuredBooksSection?.content || {};

  const hasCmsBookSelection = Array.isArray(
    featuredBooksContent.bookIds
  );

  const featuredBookIds = hasCmsBookSelection
    ? featuredBooksContent.bookIds.map((id) => String(id))
    : [];

  const selectedFeaturedBooks = featuredBookIds
    .map((id) =>
      homeBooks.find(
        (book) => String(book.id ?? book._id) === id
      )
    )
    .filter(Boolean);

  const defaultFeaturedBooks = [
    {
      id: "default-atomic-habits",
      title: "Atomic Habits",
      author: "James Clear",
      image: "/assets/atomic-habits.jpg",
      category: "PERSONAL DEVELOPMENT",
      tag: "BESTSELLER",
    },
    {
      id: "default-psychology-of-money",
      title: "The Psychology of Money",
      author: "Morgan Housel",
      image: "/assets/psychology-of-money.jpg",
      category: "FINANCE",
      tag: "POPULAR PICK",
    },
    {
      id: "default-rich-dad-poor-dad",
      title: "Rich Dad Poor Dad",
      author: "Robert Kiyosaki",
      image: "/assets/rich-dad-poor-dad.jpg",
      category: "FINANCIAL LITERACY",
      tag: "READER FAVOURITE",
    },
  ];

  const featuredBooksToDisplay = hasCmsBookSelection
    ? selectedFeaturedBooks
    : defaultFeaturedBooks;

  const featuredBooksTitle =
    featuredBooksSection?.title || "Readers' favourites";

  const featuredBooksSubtitle =
    featuredBooksSection?.subtitle || "HANDPICKED FOR YOU";

  const featuredBooksDescription =
    featuredBooksSection?.description ||
    "Start with the books readers can't stop talking about.";

  const featuredBooksButtonText =
    featuredBooksSection?.buttonText || "Shop all books";

  const featuredBooksButtonLink =
    featuredBooksSection?.buttonLink || "/shop";

  // =========================================
  // GET PROMOTIONAL BANNER CONTENT FROM CMS
  // =========================================

  const promotionalBannerSection = homeContent?.sections?.find(
    (section) => section.sectionKey === "promotional-banner"
  );

  const promotionalBannerTitle =
    promotionalBannerSection?.title ||
    "Make time for\nthe things that matter.";

  const promotionalBannerTitleLines = promotionalBannerTitle
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const promotionalBannerFirstLine =
    promotionalBannerTitleLines[0] || "Make time for";

  const promotionalBannerSecondLine =
    promotionalBannerTitleLines.slice(1).join(" ") ||
    "the things that matter.";

  const promotionalBannerSubtitle =
    promotionalBannerSection?.subtitle || "A WORLD BETWEEN THE PAGES";

  const promotionalBannerDescription =
    promotionalBannerSection?.description ||
    "One chapter at a time. One idea at a time. Let every book take you somewhere new.";

  const promotionalBannerButtonText =
    promotionalBannerSection?.buttonText || "Find your next book";

  const promotionalBannerButtonLink =
    promotionalBannerSection?.buttonLink || "/shop";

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
          HERO SECTION - CMS CONNECTED
      ===================================== */}

      {hero.isVisible !== false && (
        <section className="home-premium-hero">

          <div className="home-hero-left">

            <span className="home-eyebrow">
              {heroSubtitle}
            </span>

            <h1>
              {heroTitle.split("\n").map((line, index) => (
                <React.Fragment key={index}>
                  {index > 0 && <br />}

                  {index === 1 ? (
                    <span>{line}</span>
                  ) : (
                    line
                  )}
                </React.Fragment>
              ))}
            </h1>

            <p>{heroDescription}</p>

            <div className="home-hero-buttons">

              <Link
                to={heroButtonLink}
                className="home-primary-btn"
              >
                {heroButtonText} <span>→</span>
              </Link>

              <Link
                to="/shop"
                className="home-secondary-btn"
              >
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
                src={heroImage}
                alt={heroTitle.replace(/\n/g, " ")}
                className="home-hero-book"
                onError={(event) => {
                  event.currentTarget.src = DEFAULT_HERO.image;
                }}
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
      )}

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
          CATEGORY SECTION - CMS CONNECTED
      ===================================== */}

      {categoriesSection?.isVisible !== false && (
        <section className="home-category-section">

          <div className="home-section-heading">

            <div>
              <span className="home-section-label">
                {categorySectionSubtitle}
              </span>

              <h2>{categorySectionTitle}</h2>

              <p>{categorySectionDescription}</p>
            </div>

            <Link to="/shop" className="home-view-all">
              View all books <span>→</span>
            </Link>

          </div>

          <div className="home-category-grid">

            {visibleCategories.map((category, index) => {
              const categoryStyleClasses = [
                "home-cat-fiction",
                "home-cat-business",
                "home-cat-growth",
                "home-cat-money",
              ];

              const categoryClass =
                categoryStyleClasses[
                  index % categoryStyleClasses.length
                ];

              // Admin saves category names using `name`.
              // `title` remains supported for older saved content.
              const categoryName =
                category.name || category.title || "Category";

              return (
                <Link
                  to={`/shop?category=${encodeURIComponent(
                    categoryName
                  )}`}
                  className={`home-category-card ${categoryClass}`}
                  key={
                    category._id ||
                    category.id ||
                    `${categoryName}-${index}`
                  }
                >

                  <div className="home-category-number">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div className="home-category-content">
                    <span>{category.subtitle || ""}</span>
                    <h3>{categoryName}</h3>
                    <p>{category.description || ""}</p>
                    <span className="home-category-arrow">↗</span>
                  </div>

                </Link>
              );
            })}

          </div>

        </section>
      )}

      {/* =====================================
          FEATURED BOOKS SECTION - CMS CONNECTED
      ===================================== */}

      {featuredBooksSection?.isVisible !== false && (
        <section className="home-book-showcase">

          <div className="home-section-heading">

            <div>
              <span className="home-section-label">
                {featuredBooksSubtitle}
              </span>

              <h2>{featuredBooksTitle}</h2>

              <p>{featuredBooksDescription}</p>
            </div>

            <Link
              to={featuredBooksButtonLink}
              className="home-view-all"
            >
              {featuredBooksButtonText} <span>→</span>
            </Link>

          </div>

          <div className="home-featured-books">

            {featuredBooksToDisplay.map((book, index) => {
              const bookTitle = book.title || "Untitled book";
              const bookAuthor = book.author || "Unknown author";

              const bookImage = book.image
                ? book.image.startsWith("/")
                  ? book.image
                  : getHomeBookImage(book)
                : getHomeBookImage(book);

              const bookCategory =
                book.category ||
                book.genre ||
                (bookTitle.toLowerCase().includes("psychology")
                  ? "FINANCE"
                  : "FEATURED BOOK");

              const defaultTags = [
                "BESTSELLER",
                "POPULAR PICK",
                "READER FAVOURITE",
              ];

              return (
                <Link
                  to="/shop"
                  className="home-featured-book"
                  key={
                    book.id ??
                    book._id ??
                    `${bookTitle}-${index}`
                  }
                >

                  <div className="home-featured-cover">

                    <img
                      src={bookImage}
                      alt={`${bookTitle} by ${bookAuthor}`}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.src =
                          "/assets/atomic-habits.jpg";
                      }}
                    />

                    <span className="home-book-tag">
                      {book.tag ||
                        defaultTags[index % defaultTags.length]}
                    </span>

                  </div>

                  <div className="home-featured-info">
                    <span>{String(bookCategory).toUpperCase()}</span>
                    <h3>{bookTitle}</h3>
                    <p>{bookAuthor}</p>
                  </div>

                </Link>
              );
            })}

            {hasCmsBookSelection &&
              !booksLoading &&
              featuredBookIds.length > 0 &&
              selectedFeaturedBooks.length === 0 && (
                <p className="home-featured-empty">
                  The selected books are currently unavailable.
                </p>
              )}

            {hasCmsBookSelection &&
              featuredBookIds.length === 0 && (
                <p className="home-featured-empty">
                  Featured books will be added soon.
                </p>
              )}

          </div>

        </section>
      )}

      {/* =====================================
          PROMOTIONAL BANNER - CMS CONNECTED
      ===================================== */}

      {promotionalBannerSection?.isVisible !== false && (
        <section className="home-reading-banner">

          <div className="home-reading-banner-content">

            <span className="home-section-label">
              {promotionalBannerSubtitle}
            </span>

            <h2>
              {promotionalBannerFirstLine}
              <br />
              <span>{promotionalBannerSecondLine}</span>
            </h2>

            <p>{promotionalBannerDescription}</p>

            <Link
              to={promotionalBannerButtonLink}
              className="home-banner-btn"
            >
              {promotionalBannerButtonText} <span>→</span>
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
      )}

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