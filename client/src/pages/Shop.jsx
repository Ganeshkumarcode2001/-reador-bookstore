
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useStore } from "../context/StoreContext.jsx";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export default function Shop() {
  const [books, setBooks] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  const { cart, wishlist, addToCart, addToWishlist } = useStore();

  // Keep search synchronized with the URL
  useEffect(() => {
    setSearch(searchParams.get("search") || "");
  }, [searchParams]);

  // Search handler
  const handleSearch = (value) => {
    setSearch(value);

    const next = new URLSearchParams(searchParams);

    if (value.trim()) {
      next.set("search", value);
    } else {
      next.delete("search");
    }

    setSearchParams(next);
  };

  // Book cover image mapping
  const getBookImage = (book) => {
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

    if (!image) return "";

    if (/^(https?:\/\/|data:|blob:)/i.test(image)) {
      return image;
    }

    image = image.replace(/\\/g, "/").replace(/^\/+/, "");
    image = image.replace(/^public\//i, "");

    if (image.startsWith("assets/")) {
      return `/${image}`;
    }

    if (image.startsWith("icons/")) {
      return `/assets/${image}`;
    }

    return `/assets/${image.split("/").pop()}`;
  };

  // Fetch books from the configured backend
  useEffect(() => {
    const controller = new AbortController();

    const fetchBooks = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_BASE_URL}/api/books`, {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            `Unable to load books. Server returned ${response.status}.`
          );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error(
            "The books API returned an unexpected response."
          );
        }

        setBooks(data);
      } catch (err) {
        if (err.name === "AbortError") return;

        console.error("Reador books API error:", err);

        setError(
          err?.message ||
            "Unable to connect to the Reador server."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBooks();

    return () => controller.abort();
  }, [retry]);

  // Search and sorting
  const filteredBooks = useMemo(() => {
    const query = search.toLowerCase().trim();

    let result = books.filter((book) => {
      const text =
        `${book?.title || ""} ${book?.author || ""}`.toLowerCase();

      return text.includes(query);
    });

    if (sort === "low") {
      result.sort(
        (a, b) => Number(a.price || 0) - Number(b.price || 0)
      );
    } else if (sort === "high") {
      result.sort(
        (a, b) => Number(b.price || 0) - Number(a.price || 0)
      );
    } else if (sort === "name") {
      result.sort((a, b) =>
        String(a.title || "").localeCompare(String(b.title || ""))
      );
    }

    return result;
  }, [books, search, sort]);

  // Format price
  const formatPrice = (price) => {
    const value = Number(price);
    return Number.isFinite(value) ? value.toFixed(2) : "0.00";
  };

  // Wishlist check
  const isInWishlist = (book) =>
    wishlist.some(
      (item) => String(item.id) === String(book.id)
    );

  // Cart count
  const cartCount = cart.reduce(
    (total, item) => total + Number(item.quantity || 1),
    0
  );

  return (
    <main className="reador-shop">
      {/* VINTAGE SHOP BANNER */}
      <section className="reador-shop-hero">
        <div className="reador-shop-hero-frame">
          <img
            className="reador-shop-hero-image"
            src="/reador-vintage-shop-banner.jpg"
            alt="Vintage open book display at Reador bookstore"
          />

          <div className="reador-shop-hero-overlay">
            <span>THE READOR BOOKSTORE</span>

            <h1>
              The Best Vintage
              <em>Collection of Books</em>
            </h1>

            <p>
              Discover timeless stories, thoughtful ideas and new perspectives.
            </p>

            <div className="reador-shop-hero-rule" />
          </div>
        </div>
      </section>

      {/* SHOP MAIN */}
      <section className="reador-shop-main">
        {/* TITLE */}
        <div className="reador-shop-section-heading">
          <div>
            <span className="reador-shop-small-label">
              CURATED FOR YOU
            </span>

            <h2>Our Book Collection</h2>

            <p>Thoughtfully selected books for curious minds.</p>
          </div>

          <div className="reador-shop-stats">
            <div className="reador-shop-stat">
              <span className="reador-shop-stat-icon">♧</span>
              <span>{cartCount}</span>
              <small>In your cart</small>
            </div>

            <div className="reador-shop-stat">
              <span className="reador-shop-stat-icon">♡</span>
              <span>{wishlist.length}</span>
              <small>Wishlisted</small>
            </div>
          </div>
        </div>

        {/* SEARCH AND SORT */}
        <div className="reador-shop-toolbar">
          <div className="reador-shop-search">
            <span className="reador-shop-search-icon">⌕</span>

            <input
              type="search"
              placeholder="Search by title or author..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              aria-label="Search books by title or author"
            />

            {search && (
              <button
                type="button"
                className="reador-shop-clear"
                onClick={() => handleSearch("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <div className="reador-shop-sort">
            <span>Sort by</span>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort books"
            >
              <option value="default">Recommended</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* RESULTS */}
        <div className="reador-shop-results">
          <span>
            Showing <strong>{filteredBooks.length}</strong> books
          </span>

          {search && (
            <span className="reador-shop-search-result">
              Results for “{search}”
            </span>
          )}
        </div>

        {/* LOADING */}
        {loading && (
          <div className="reador-shop-message">
            <div className="reador-shop-loader" />
            <p>Finding your next favourite book...</p>
          </div>
        )}

        {/* ERROR */}
        {error && !loading && (
          <div className="reador-shop-message reador-shop-error">
            <div className="reador-shop-message-icon">!</div>
            <h3>We couldn't load the books</h3>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
            >
              Try again
            </button>
          </div>
        )}

        {/* EMPTY RESULTS */}
        {!loading && !error && filteredBooks.length === 0 && (
          <div className="reador-shop-message">
            <div className="reador-shop-message-icon">⌕</div>
            <h3>No books found</h3>
            <p>Try a different title or author.</p>

            <button
              type="button"
              onClick={() => handleSearch("")}
            >
              Clear search
            </button>
          </div>
        )}

        {/* BOOK GRID */}
        {!loading && !error && filteredBooks.length > 0 && (
          <div className="reador-shop-grid">
            {filteredBooks.map((book, index) => {
              const image = getBookImage(book);
              const wished = isInWishlist(book);

              return (
                <article
                  className="reador-book-card"
                  key={book.id ?? `${book.title}-${index}`}
                >
                  {/* COVER */}
                  <div className="reador-book-cover-area">
                    <span className="reador-book-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <button
                      type="button"
                      className={`reador-book-heart ${
                        wished ? "is-wished" : ""
                      }`}
                      onClick={() => addToWishlist(book)}
                      aria-label={
                        wished
                          ? "Remove or toggle wishlist"
                          : "Add to wishlist"
                      }
                      title={wished ? "In wishlist" : "Add to wishlist"}
                    >
                      {wished ? "♥" : "♡"}
                    </button>

                    {/* BOOK IMAGE */}
                    {image && (
                      <img
                        className="reador-book-cover"
                        src={image}
                        alt={book.title || "Book cover"}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";

                          const fallback =
                            e.currentTarget.parentElement?.querySelector(
                              ".reador-book-fallback"
                            );

                          if (fallback) {
                            fallback.style.display = "flex";
                          }
                        }}
                      />
                    )}

                    {/* FALLBACK COVER */}
                    <div
                      className="reador-book-fallback"
                      style={{ display: image ? "none" : "flex" }}
                    >
                      <span>READOR</span>
                      <h3>{book.title}</h3>
                      <small>{book.author}</small>
                    </div>

                    <div className="reador-book-cover-shadow" />
                  </div>

                  {/* BOOK INFO */}
                  <div className="reador-book-details">
                    <div className="reador-book-meta">
                      <span>BOOK</span>
                      <span className="reador-book-dot">•</span>
                      <span>READOR EDITION</span>
                    </div>

                    <Link
                      to={`/book/${book.id}`}
                      className="reador-book-title-link"
                    >
                      <h3 className="reador-book-title">
                        {book.title}
                      </h3>
                    </Link>

                    <p className="reador-book-author">
                      by {book.author || "Unknown Author"}
                    </p>

                    <p className="reador-book-description">
                      {book.description ||
                        "A captivating read waiting to become part of your collection."}
                    </p>

                    <Link
                      to={`/book/${book.id}`}
                      className="reador-view-details"
                    >
                      View book details →
                    </Link>

                    {/* PRICE AND CART */}
                    <div className="reador-book-bottom">
                      <div className="reador-book-price">
                        <small>PRICE</small>
                        <span>₹{formatPrice(book.price)}</span>
                      </div>

                      <button
                        className="reador-book-add"
                        type="button"
                        onClick={() => addToCart(book)}
                      >
                        <span>+</span> Add to cart
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* BOTTOM BANNER */}
      <section className="reador-shop-bottom-banner">
        <div className="reador-shop-bottom-inner">
          <span>READ. DISCOVER. GROW.</span>

          <h2>A good book can change everything.</h2>

          <p>
            Make room for stories that inspire a new perspective.
          </p>
        </div>
      </section>

      {/* PAGE STYLES */}
      <style>{`
        .reador-shop {
          --rs-cream: #f8f6f1;
          --rs-paper: #fffdf9;
          --rs-ink: #2e2924;
          --rs-brown: #9b7358;
          --rs-brown-dark: #72523d;
          --rs-muted: #898078;
          --rs-border: #e9e2d9;
          color: var(--rs-ink);
          background: var(--rs-cream);
          width: 100%;
          overflow: hidden;
          font-family: inherit;
        }

        .reador-shop button,
        .reador-shop input,
        .reador-shop select {
          font-family: inherit;
        }

        .reador-shop-hero {
          width: 100%;
          padding: 28px 2.1%;
          background: var(--rs-cream);
          box-sizing: border-box;
        }

        .reador-shop-hero-frame {
          position: relative;
          width: 100%;
          height: clamp(250px, 27vw, 370px);
          overflow: hidden;
          isolation: isolate;
          background: #38251b;
          border: 1px solid #a88668;
          box-shadow: 0 14px 32px rgba(45, 33, 22, 0.16);
        }

        .reador-shop-hero-frame::after {
          content: "";
          position: absolute;
          inset: 10px;
          border: 1px solid rgba(244, 225, 199, 0.58);
          pointer-events: none;
          z-index: 2;
        }

        .reador-shop-hero-image {
          position: absolute;
          inset: 0;
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 54%;
          filter: brightness(0.68) sepia(0.16);
          transform: scale(1.01);
        }

        .reador-shop-hero-frame::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 1;
          background: linear-gradient(
            90deg,
            rgba(35, 22, 15, 0.02) 0%,
            rgba(35, 22, 15, 0.12) 42%,
            rgba(35, 22, 15, 0.88) 100%
          );
          pointer-events: none;
        }

        .reador-shop-hero-overlay {
          position: absolute;
          z-index: 3;
          top: 50%;
          right: 8%;
          width: min(42%, 510px);
          transform: translateY(-50%);
          color: #fff8ed;
          text-align: left;
          padding: 12px 8px 12px 28px;
        }

        .reador-shop-hero-overlay > span {
          display: block;
          color: #d8b895;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 4px;
          margin-bottom: 18px;
        }

        .reador-shop-hero-overlay h1 {
          margin: 0;
          color: #fff8ed;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(30px, 3.7vw, 54px);
          font-weight: 500;
          line-height: 1.08;
          text-shadow: 0 2px 12px rgba(0, 0, 0, 0.25);
        }

        .reador-shop-hero-overlay h1 em {
          display: block;
          margin-top: 5px;
          color: #d5ad88;
          font-weight: 400;
        }

        .reador-shop-hero-overlay p {
          max-width: 390px;
          margin: 17px 0 0;
          color: #f0e3d5;
          font-size: 13px;
          line-height: 1.8;
        }

        .reador-shop-hero-rule {
          width: 58px;
          height: 2px;
          margin-top: 22px;
          background: #c59a73;
        }

        .reador-shop-main {
          max-width: 1440px;
          margin: 0 auto;
          padding: 75px 6%;
        }

        .reador-shop-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 25px;
          margin-bottom: 35px;
        }

        .reador-shop-small-label {
          color: var(--rs-brown);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 3px;
        }

        .reador-shop-section-heading h2 {
          font-family: Georgia, serif;
          font-size: clamp(30px, 4vw, 42px);
          font-weight: 500;
          margin: 12px 0;
        }

        .reador-shop-section-heading p {
          color: var(--rs-muted);
          font-size: 14px;
          margin: 0;
        }

        .reador-shop-stats {
          display: flex;
          gap: 30px;
        }

        .reador-shop-stat {
          display: grid;
          grid-template-columns: auto auto;
          column-gap: 9px;
          align-items: center;
        }

        .reador-shop-stat-icon {
          grid-row: span 2;
          font-size: 24px;
          color: var(--rs-brown);
        }

        .reador-shop-stat > span:nth-child(2) {
          font-size: 17px;
          font-weight: 700;
        }

        .reador-shop-stat small {
          font-size: 10px;
          color: var(--rs-muted);
        }

        .reador-shop-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding: 20px 0;
          border-top: 1px solid var(--rs-border);
          border-bottom: 1px solid var(--rs-border);
        }

        .reador-shop-search {
          display: flex;
          align-items: center;
          gap: 12px;
          width: min(480px, 100%);
          background: var(--rs-paper);
          border: 1px solid var(--rs-border);
          padding: 0 15px;
          min-height: 48px;
        }

        .reador-shop-search-icon {
          font-size: 24px;
          color: var(--rs-brown);
        }

        .reador-shop-search input {
          width: 100%;
          border: 0;
          outline: 0;
          background: transparent;
          color: var(--rs-ink);
          font-size: 13px;
        }

        .reador-shop-clear {
          border: 0;
          background: transparent;
          font-size: 22px;
          cursor: pointer;
          color: var(--rs-muted);
        }

        .reador-shop-sort {
          display: flex;
          align-items: center;
          gap: 12px;
          color: var(--rs-muted);
          font-size: 12px;
        }

        .reador-shop-sort select {
          min-height: 44px;
          padding: 0 30px 0 12px;
          border: 1px solid var(--rs-border);
          background: var(--rs-paper);
          color: var(--rs-ink);
          outline: none;
          cursor: pointer;
        }

        .reador-shop-results {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          padding: 22px 0;
          font-size: 12px;
          color: var(--rs-muted);
        }

        .reador-shop-results strong {
          color: var(--rs-ink);
        }

        .reador-shop-search-result {
          color: var(--rs-brown);
        }

        .reador-shop-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 30px;
        }

        .reador-book-card {
          background: var(--rs-paper);
          border: 1px solid var(--rs-border);
          min-width: 0;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          overflow: hidden;
        }

        .reador-book-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 15px 35px rgba(45, 33, 22, 0.09);
        }

        .reador-book-cover-area {
          height: 390px;
          background: linear-gradient(145deg, #f5f0e8, #e9dfd2);
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 25px;
          overflow: hidden;
        }

        .reador-book-number {
          position: absolute;
          top: 18px;
          left: 20px;
          font-size: 11px;
          letter-spacing: 2px;
          color: #9a8979;
        }

        .reador-book-heart {
          position: absolute;
          top: 15px;
          right: 17px;
          z-index: 3;
          width: 38px;
          height: 38px;
          border: 1px solid rgba(120, 90, 65, 0.2);
          border-radius: 50%;
          background: rgba(255, 253, 249, 0.9);
          color: var(--rs-brown);
          font-size: 21px;
          cursor: pointer;
          transition: 0.25s ease;
        }

        .reador-book-heart:hover,
        .reador-book-heart.is-wished {
          background: var(--rs-brown);
          color: white;
        }

        .reador-book-cover {
          display: block;
          width: 235px;
          height: 330px;
          object-fit: contain;
          position: relative;
          z-index: 1;
          filter: drop-shadow(7px 10px 9px rgba(45, 33, 22, 0.22));
          transition: transform 0.4s ease, filter 0.4s ease;
        }

        .reador-book-card:hover .reador-book-cover {
          transform: scale(1.045) translateY(-3px);
          filter: drop-shadow(10px 15px 12px rgba(45, 33, 22, 0.25));
        }

        .reador-book-fallback {
          width: 210px;
          height: 300px;
          padding: 25px 18px;
          background: linear-gradient(145deg, #72523d, #34251d);
          color: white;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          box-shadow: 8px 12px 18px rgba(45, 33, 22, 0.2);
          z-index: 1;
        }

        .reador-book-fallback span {
          font-size: 10px;
          letter-spacing: 3px;
          opacity: 0.7;
        }

        .reador-book-fallback h3 {
          font-family: Georgia, serif;
          font-size: 22px;
          line-height: 1.3;
          margin: 25px 0;
        }

        .reador-book-fallback small {
          font-size: 11px;
          opacity: 0.75;
        }

        .reador-book-cover-shadow {
          position: absolute;
          bottom: 20px;
          width: 55%;
          height: 12px;
          background: rgba(45, 33, 22, 0.13);
          filter: blur(12px);
          border-radius: 50%;
        }

        .reador-book-details {
          padding: 25px 24px 22px;
        }

        .reador-book-meta {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 9px;
          letter-spacing: 1.8px;
          color: var(--rs-brown);
          font-weight: 700;
          margin-bottom: 13px;
        }

        .reador-book-dot {
          color: #c5b7a9;
        }

        .reador-book-title-link {
          text-decoration: none;
          color: inherit;
        }

        .reador-book-title {
          font-family: Georgia, serif;
          font-size: 22px;
          font-weight: 500;
          line-height: 1.35;
          margin: 0 0 8px;
          min-height: 59px;
        }

        .reador-book-title-link:hover {
          color: var(--rs-brown);
        }

        .reador-book-author {
          font-size: 12px;
          color: var(--rs-muted);
          margin: 0 0 13px;
        }

        .reador-book-description {
          font-size: 12px;
          color: #898078;
          line-height: 1.8;
          margin: 0 0 14px;
          min-height: 65px;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .reador-view-details {
          display: inline-block;
          color: var(--rs-brown);
          font-size: 11px;
          font-weight: 700;
          text-decoration: none;
          margin-bottom: 20px;
        }

        .reador-view-details:hover {
          color: var(--rs-brown-dark);
        }

        .reador-book-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          border-top: 1px solid var(--rs-border);
          padding-top: 18px;
        }

        .reador-book-price {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .reador-book-price small {
          font-size: 9px;
          letter-spacing: 1.5px;
          color: var(--rs-muted);
        }

        .reador-book-price span {
          font-size: 19px;
          font-weight: 700;
          color: var(--rs-ink);
        }

        .reador-book-add {
          border: 0;
          background: var(--rs-brown);
          color: white;
          padding: 12px 17px;
          font-size: 11px;
          cursor: pointer;
          transition: background 0.25s ease;
        }

        .reador-book-add:hover {
          background: var(--rs-brown-dark);
        }

        .reador-book-add span {
          font-size: 15px;
          margin-right: 4px;
        }

        .reador-shop-message {
          text-align: center;
          padding: 65px 20px;
          color: var(--rs-muted);
        }

        .reador-shop-message h3 {
          color: var(--rs-ink);
          font-family: Georgia, serif;
          font-size: 25px;
          font-weight: 500;
        }

        .reador-shop-message p {
          font-size: 13px;
          line-height: 1.7;
        }

        .reador-shop-message button {
          margin-top: 12px;
          border: 0;
          background: var(--rs-brown);
          color: white;
          padding: 12px 22px;
          cursor: pointer;
        }

        .reador-shop-message-icon {
          font-size: 35px;
          color: var(--rs-brown);
        }

        .reador-shop-loader {
          width: 35px;
          height: 35px;
          border: 3px solid var(--rs-border);
          border-top-color: var(--rs-brown);
          border-radius: 50%;
          margin: 0 auto 18px;
          animation: readorShopSpin 0.8s linear infinite;
        }

        @keyframes readorShopSpin {
          to {
            transform: rotate(360deg);
          }
        }

        .reador-shop-error {
          color: #a34b42;
        }

        .reador-shop-bottom-banner {
          background:
            radial-gradient(
              circle at 85% 50%,
              rgba(255, 255, 255, 0.08),
              transparent 30%
            ),
            #342a23;
          color: white;
          padding: 65px 25px;
          text-align: center;
        }

        .reador-shop-bottom-inner > span {
          color: #c9a98c;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 4px;
        }

        .reador-shop-bottom-inner h2 {
          font-family: Georgia, serif;
          font-size: clamp(28px, 4vw, 42px);
          font-weight: 500;
          margin: 18px 0 12px;
        }

        .reador-shop-bottom-inner p {
          color: #d0c5ba;
          font-size: 13px;
          line-height: 1.8;
        }

        /* TABLET */
        @media (max-width: 1000px) {
          .reador-shop-main {
            padding: 60px 5%;
          }

          .reador-shop-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 24px;
          }

          .reador-book-cover-area {
            height: 350px;
          }

          .reador-book-cover {
            width: 220px;
            height: 295px;
          }

          .reador-book-fallback {
            width: 190px;
            height: 270px;
          }
        }

        /* MOBILE */
        @media (max-width: 650px) {
          .reador-shop-hero {
            padding: 18px 14px;
          }

          .reador-shop-hero-frame {
            height: 260px;
          }

          .reador-shop-hero-frame::before {
            background: linear-gradient(
              90deg,
              rgba(35, 22, 15, 0.2),
              rgba(35, 22, 15, 0.82)
            );
          }

          .reador-shop-hero-overlay {
            right: 5%;
            width: 56%;
            padding-left: 12px;
          }

          .reador-shop-hero-overlay > span {
            font-size: 8px;
            letter-spacing: 2.5px;
            margin-bottom: 12px;
          }

          .reador-shop-hero-overlay h1 {
            font-size: clamp(25px, 5vw, 36px);
          }

          .reador-shop-hero-overlay p {
            font-size: 11px;
            margin-top: 10px;
          }

          .reador-shop-hero-rule {
            margin-top: 14px;
          }

          .reador-shop-main {
            padding: 45px 18px;
          }

          .reador-shop-section-heading {
            align-items: flex-start;
            flex-direction: column;
            gap: 22px;
          }

          .reador-shop-stats {
            gap: 25px;
          }

          .reador-shop-toolbar {
            align-items: stretch;
            flex-direction: column;
          }

          .reador-shop-search {
            width: 100%;
            box-sizing: border-box;
          }

          .reador-shop-sort {
            justify-content: space-between;
          }

          .reador-shop-sort select {
            flex: 1;
            max-width: 220px;
          }

          .reador-shop-results {
            flex-wrap: wrap;
          }

          .reador-shop-grid {
            grid-template-columns: 1fr;
            gap: 25px;
          }

          .reador-book-cover-area {
            height: 370px;
          }

          .reador-book-cover {
            width: 230px;
            height: 305px;
          }

          .reador-book-fallback {
            width: 200px;
            height: 280px;
          }

          .reador-book-details {
            padding: 23px 20px;
          }

          .reador-book-title {
            min-height: auto;
          }

          .reador-book-description {
            min-height: 65px;
          }

          .reador-shop-bottom-banner {
            padding: 50px 20px;
          }
        }

        /* SMALL MOBILE */
        @media (max-width: 380px) {
          .reador-shop-hero {
            padding: 14px 10px;
          }

          .reador-shop-hero-frame {
            height: 225px;
          }

          .reador-shop-hero-overlay {
            right: 4%;
            width: 62%;
          }

          .reador-shop-hero-overlay h1 {
            font-size: 24px;
          }

          .reador-shop-hero-overlay p {
            font-size: 10px;
          }

          .reador-shop-main {
            padding-left: 14px;
            padding-right: 14px;
          }

          .reador-book-cover-area {
            height: 340px;
          }

          .reador-book-cover {
            width: 205px;
            height: 275px;
          }

          .reador-book-fallback {
            width: 180px;
            height: 255px;
          }

          .reador-book-bottom {
            align-items: flex-start;
            flex-direction: column;
          }

          .reador-book-add {
            width: 100%;
          }
        }

        /* REDUCED MOTION */
        @media (prefers-reduced-motion: reduce) {
          .reador-shop *,
          .reador-shop *::before,
          .reador-shop *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </main>
  );
}
