
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useStore } from "../context/StoreContext.jsx";

export default function Shop() {
  const [books, setBooks] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  // Fetch books from backend
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("http://localhost:5000/api/books");

        if (!response.ok) {
          throw new Error("Unable to load books");
        }

        const data = await response.json();
        setBooks(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err?.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  // Search and sorting
  const filteredBooks = useMemo(() => {
    const query = search.toLowerCase().trim();

    let result = books.filter((book) => {
      const text = `${book?.title || ""} ${book?.author || ""}`.toLowerCase();
      return text.includes(query);
    });

    if (sort === "low") {
      result.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sort === "high") {
      result.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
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
    wishlist.some((item) => String(item.id) === String(book.id));

  // Cart count
  const cartCount = cart.reduce(
    (total, item) => total + Number(item.quantity || 1),
    0
  );

  return (
    <main className="reador-shop">
      {/* SHOP HERO */}
      <section className="reador-shop-hero">
        <div className="reador-shop-hero-content">
          <span className="reador-shop-eyebrow">
            THE READOR BOOKSTORE
          </span>

          <h1>
            Find your next <span>great read.</span>
          </h1>

          <p>
            Explore stories, ideas, and knowledge that stay with you long
            after the last page.
          </p>

          <div className="reador-shop-hero-line" />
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
            <p>{error}. Please make sure your server is running.</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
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

                    {/* WISHLIST BUTTON */}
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

        /* HERO */
        .reador-shop-hero {
          min-height: 340px;
          background:
            radial-gradient(circle at 80% 20%, #e8d9c8 0%, transparent 36%),
            linear-gradient(120deg, #eee7dc, #f8f5ef 60%, #e9dfd2);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 65px 25px;
          position: relative;
        }

        .reador-shop-hero::before {
          content: "READOR";
          position: absolute;
          font-size: clamp(100px, 17vw, 230px);
          font-weight: 800;
          letter-spacing: 16px;
          color: rgba(130, 99, 76, 0.045);
          white-space: nowrap;
          pointer-events: none;
        }

        .reador-shop-hero-content {
          position: relative;
          text-align: center;
          max-width: 700px;
          z-index: 1;
        }

        .reador-shop-eyebrow {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 4px;
          color: var(--rs-brown);
        }

        .reador-shop-hero h1 {
          font-family: Georgia, serif;
          font-size: clamp(38px, 5vw, 62px);
          font-weight: 500;
          line-height: 1.15;
          margin: 22px 0 15px;
          color: var(--rs-ink);
        }

        .reador-shop-hero h1 span {
          color: var(--rs-brown);
          font-style: italic;
        }

        .reador-shop-hero p {
          color: #766d64;
          font-size: 15px;
          line-height: 1.9;
          max-width: 540px;
          margin: 0 auto;
        }

        .reador-shop-hero-line {
          width: 55px;
          height: 2px;
          background: var(--rs-brown);
          margin: 25px auto 0;
        }

        /* MAIN */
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

        /* STATS */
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

        /* TOOLBAR */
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

        /* RESULTS */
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

        /* BOOK GRID */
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

        /* LARGER BOOK COVER AREA */
        .reador-book-cover-area {
          height: 390px;
          background: linear-gradient(145deg, #f0e9df, #e7ded2);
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
          background: rgba(255, 253, 249, 0.85);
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
          max-height: 320px;
          max-width: 245px;
          width: auto;
          height: auto;
          object-fit: contain;
          position: relative;
          z-index: 1;
          box-shadow: 8px 12px 18px rgba(45, 33, 22, 0.18);
          transition: transform 0.4s ease;
        }

        .reador-book-card:hover .reador-book-cover {
          transform: scale(1.04);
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

        /* BOOK DETAILS */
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

        /* THREE-LINE DESCRIPTION */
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

        /* PRICE AND CART */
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

        /* LOADING AND MESSAGES */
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

        /* BOTTOM BANNER */
        .reador-shop-bottom-banner {
          background:
            radial-gradient(circle at 85% 50%, rgba(255,255,255,0.08), transparent 30%),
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
            max-width: 220px;
            max-height: 285px;
          }

          .reador-book-fallback {
            width: 190px;
            height: 270px;
          }
        }

        /* MOBILE */
        @media (max-width: 650px) {
          .reador-shop-hero {
            min-height: 300px;
            padding: 55px 20px;
          }

          .reador-shop-hero::before {
            font-size: 85px;
            letter-spacing: 7px;
          }

          .reador-shop-hero h1 {
            font-size: 38px;
          }

          .reador-shop-hero p {
            font-size: 13px;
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
            max-width: 230px;
            max-height: 300px;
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
          .reador-shop-main {
            padding-left: 14px;
            padding-right: 14px;
          }

          .reador-shop-hero h1 {
            font-size: 33px;
          }

          .reador-book-cover-area {
            height: 340px;
          }

          .reador-book-cover {
            max-width: 205px;
            max-height: 270px;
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
      `}</style>
    </main>
  );
}
