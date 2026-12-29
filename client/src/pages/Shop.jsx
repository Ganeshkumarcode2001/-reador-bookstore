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

  // Read stock and prices from the live database record.
  const getStock = (book) => {
    const stock = Number(book?.stock);
    return Number.isFinite(stock) ? Math.max(0, Math.floor(stock)) : 0;
  };

  const getCartQuantity = (bookId) =>
    cart.reduce(
      (total, item) =>
        String(item.id) === String(bookId)
          ? total + Number(item.quantity || 1)
          : total,
      0
    );

  const addBookToCart = (book) => {
    const stock = getStock(book);
    const alreadyInCart = getCartQuantity(book.id);

    if (stock <= 0) {
      window.alert("This book is currently out of stock.");
      return;
    }

    if (alreadyInCart >= stock) {
      window.alert(`Only ${stock} copies of this book are available.`);
      return;
    }

    addToCart(book);
  };

  const getDiscount = (book) => {
    const original = Number(book?.original_price);
    const selling = Number(book?.price);

    if (
      !Number.isFinite(original) ||
      !Number.isFinite(selling) ||
      original <= selling ||
      original <= 0
    ) {
      return 0;
    }

    return Math.round(((original - selling) / original) * 100);
  };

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

                    {/* LIVE PRICE, STOCK AND CART */}
                    <div className="reador-book-commerce">
                      <div className="reador-book-price">
                        <small>PRICE</small>
                        <div className="reador-book-price-values">
                          <span className="reador-book-selling-price">
                            ₹{formatPrice(book.price)}
                          </span>
                          {Number(book.original_price) > Number(book.price) && (
                            <del className="reador-book-original-price">
                              ₹{formatPrice(book.original_price)}
                            </del>
                          )}
                          {getDiscount(book) > 0 && (
                            <span className="reador-book-discount">
                              {getDiscount(book)}% OFF
                            </span>
                          )}
                        </div>
                        <span
                          className={`reador-book-stock ${
                            getStock(book) === 0
                              ? "is-out-of-stock"
                              : getStock(book) <= 5
                                ? "is-low-stock"
                                : "is-in-stock"
                          }`}
                        >
                          {getStock(book) === 0
                            ? "Out of stock"
                            : getStock(book) <= 5
                              ? `Only ${getStock(book)} left`
                              : "In stock"}
                        </span>
                      </div>

                      <button
                        className="reador-book-add"
                        type="button"
                        onClick={() => addBookToCart(book)}
                        disabled={
                          getStock(book) === 0 ||
                          getCartQuantity(book.id) >= getStock(book)
                        }
                        title={
                          getStock(book) === 0
                            ? "Currently out of stock"
                            : getCartQuantity(book.id) >= getStock(book)
                              ? "Available stock limit reached"
                              : "Add this book to your cart"
                        }
                      >
                        <span>+</span>
                        {getStock(book) === 0
                          ? "Out of stock"
                          : getCartQuantity(book.id) >= getStock(book)
                            ? "Stock limit reached"
                            : "Add to cart"}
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
          background: #352a21;
        }

        .reador-shop-hero-image {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          z-index: -2;
        }

        .reador-shop-hero-frame::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            rgba(22, 17, 13, 0.82) 0%,
            rgba(22, 17, 13, 0.55) 48%,
            rgba(22, 17, 13, 0.08) 100%
          );
          z-index: -1;
        }

        .reador-shop-hero-overlay {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-start;
          width: min(650px, 75%);
          height: 100%;
          padding: 45px 7%;
          box-sizing: border-box;
          color: #fffaf2;
        }

        .reador-shop-hero-overlay > span {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 3px;
          color: #dfc4a5;
          margin-bottom: 17px;
        }

        .reador-shop-hero-overlay h1 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(32px, 4.2vw, 57px);
          line-height: 1.08;
          font-weight: 500;
          letter-spacing: -1.5px;
        }

        .reador-shop-hero-overlay h1 em {
          display: block;
          font-weight: 400;
          color: #e0c4a3;
        }

        .reador-shop-hero-overlay p {
          max-width: 450px;
          margin: 20px 0 0;
          color: rgba(255, 250, 242, 0.82);
          font-size: 14px;
          line-height: 1.8;
        }

        .reador-shop-hero-rule {
          width: 68px;
          height: 2px;
          margin-top: 25px;
          background: #c49b72;
        }

        .reador-shop-main {
          width: min(1420px, 95.8%);
          margin: 0 auto;
          padding: 45px 0 75px;
        }

        .reador-shop-section-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 25px;
          margin-bottom: 30px;
        }

        .reador-shop-small-label {
          display: inline-block;
          margin-bottom: 11px;
          color: var(--rs-brown);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2.5px;
        }

        .reador-shop-section-heading h2 {
          margin: 0;
          color: var(--rs-ink);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(30px, 3vw, 42px);
          font-weight: 500;
          letter-spacing: -0.8px;
        }

        .reador-shop-section-heading p {
          margin: 10px 0 0;
          color: var(--rs-muted);
          font-size: 14px;
          line-height: 1.7;
        }

        .reador-shop-stats {
          display: flex;
          align-items: center;
          gap: 25px;
        }

        .reador-shop-stat {
          display: grid;
          grid-template-columns: auto auto;
          align-items: center;
          column-gap: 9px;
          color: var(--rs-brown-dark);
        }

        .reador-shop-stat-icon {
          grid-row: span 2;
          font-size: 24px;
          line-height: 1;
        }

        .reador-shop-stat > span:nth-child(2) {
          font-size: 18px;
          font-weight: 700;
        }

        .reador-shop-stat small {
          color: var(--rs-muted);
          font-size: 10px;
        }

        .reador-shop-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 16px 18px;
          border: 1px solid var(--rs-border);
          background: var(--rs-paper);
        }

        .reador-shop-search {
          position: relative;
          display: flex;
          align-items: center;
          flex: 1;
          max-width: 540px;
        }

        .reador-shop-search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--rs-brown);
          font-size: 25px;
          line-height: 1;
        }

        .reador-shop-search input {
          width: 100%;
          min-width: 0;
          height: 44px;
          padding: 0 40px 0 42px;
          border: 1px solid transparent;
          outline: none;
          background: #f7f4ef;
          color: var(--rs-ink);
          font-size: 13px;
          box-sizing: border-box;
          transition: border-color 0.2s ease, background 0.2s ease;
        }

        .reador-shop-search input:focus {
          border-color: #b99474;
          background: #fff;
        }

        .reador-shop-search input::placeholder {
          color: #a59b91;
        }

        .reador-shop-clear {
          position: absolute;
          right: 10px;
          top: 50%;
          transform: translateY(-50%);
          border: 0;
          background: transparent;
          color: var(--rs-muted);
          font-size: 23px;
          cursor: pointer;
        }

        .reador-shop-sort {
          display: flex;
          align-items: center;
          gap: 12px;
          white-space: nowrap;
        }

        .reador-shop-sort > span {
          color: var(--rs-muted);
          font-size: 12px;
        }

        .reador-shop-sort select {
          height: 44px;
          min-width: 175px;
          padding: 0 32px 0 12px;
          border: 1px solid var(--rs-border);
          outline: none;
          background: #fff;
          color: var(--rs-ink);
          font-size: 12px;
          cursor: pointer;
        }

        .reador-shop-sort select:focus {
          border-color: var(--rs-brown);
        }

        .reador-shop-results {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          min-height: 48px;
          color: var(--rs-muted);
          font-size: 12px;
        }

        .reador-shop-results strong {
          color: var(--rs-ink);
        }

        .reador-shop-search-result {
          color: var(--rs-brown-dark);
          font-style: italic;
        }

        .reador-shop-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 27px;
          align-items: stretch;
        }

        .reador-book-card {
          display: flex;
          flex-direction: column;
          min-width: 0;
          overflow: hidden;
          border: 1px solid var(--rs-border);
          background: var(--rs-paper);
          transition:
            transform 0.28s ease,
            box-shadow 0.28s ease,
            border-color 0.28s ease;
        }

        .reador-book-card:hover {
          transform: translateY(-5px);
          border-color: #d6c4b1;
          box-shadow: 0 15px 35px rgba(56, 42, 29, 0.09);
        }

        .reador-book-cover-area {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 300px;
          padding: 30px 25px;
          overflow: hidden;
          background:
            radial-gradient(circle at 50% 38%, #fffdf8 0, #f0ebe3 68%, #e8e0d5 100%);
          box-sizing: border-box;
        }

        .reador-book-number {
          position: absolute;
          top: 17px;
          left: 18px;
          z-index: 2;
          color: #9a8d7e;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 12px;
          letter-spacing: 1px;
        }

        .reador-book-heart {
          position: absolute;
          top: 13px;
          right: 15px;
          z-index: 3;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 37px;
          height: 37px;
          border: 1px solid rgba(126, 96, 72, 0.18);
          border-radius: 50%;
          background: rgba(255, 253, 249, 0.9);
          color: #8d7763;
          font-size: 22px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .reador-book-heart:hover,
        .reador-book-heart.is-wished {
          border-color: #b84c43;
          background: #fff6f4;
          color: #b33a32;
        }

        .reador-book-cover {
          position: relative;
          z-index: 1;
          display: block;
          max-width: 74%;
          max-height: 245px;
          width: auto;
          height: auto;
          object-fit: contain;
          filter: drop-shadow(9px 12px 9px rgba(45, 34, 24, 0.2));
          transition: transform 0.35s ease;
        }

        .reador-book-card:hover .reador-book-cover {
          transform: translateY(-4px) rotate(-1deg);
        }

        .reador-book-fallback {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 175px;
          min-height: 225px;
          padding: 20px;
          border: 7px double rgba(255, 255, 255, 0.35);
          outline: 1px solid rgba(76, 52, 33, 0.25);
          background: linear-gradient(145deg, #7b5b43, #352a22);
          color: #fff8ec;
          text-align: center;
          box-shadow: 10px 15px 18px rgba(45, 34, 24, 0.2);
          box-sizing: border-box;
        }

        .reador-book-fallback span {
          margin-bottom: 24px;
          color: #e5c9a8;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 3px;
        }

        .reador-book-fallback h3 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 21px;
          line-height: 1.3;
        }

        .reador-book-fallback small {
          margin-top: 15px;
          color: #e7d9c8;
          font-size: 10px;
        }

        .reador-book-cover-shadow {
          position: absolute;
          bottom: 22px;
          left: 22%;
          width: 56%;
          height: 13px;
          border-radius: 50%;
          background: rgba(55, 42, 29, 0.15);
          filter: blur(8px);
        }

        .reador-book-details {
          display: flex;
          flex: 1;
          flex-direction: column;
          align-items: flex-start;
          padding: 23px 23px 22px;
        }

        .reador-book-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #9c8d7d;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .reador-book-dot {
          color: #c1a88e;
        }

        .reador-book-title-link {
          color: inherit;
          text-decoration: none;
        }

        .reador-book-title {
          margin: 12px 0 5px;
          color: var(--rs-ink);
          font-family: Georgia, "Times New Roman", serif;
          font-size: 22px;
          font-weight: 500;
          line-height: 1.3;
          transition: color 0.2s ease;
        }

        .reador-book-title-link:hover .reador-book-title {
          color: var(--rs-brown);
        }

        .reador-book-author {
          margin: 0;
          color: var(--rs-brown);
          font-size: 12px;
          font-style: italic;
        }

        .reador-book-description {
          display: -webkit-box;
          min-height: 44px;
          margin: 14px 0 10px;
          overflow: hidden;
          color: #837b72;
          font-size: 12px;
          line-height: 1.8;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
        }

        .reador-view-details {
          display: inline-block;
          margin-top: auto;
          padding: 7px 0 13px;
          color: var(--rs-brown-dark);
          font-size: 11px;
          font-weight: 700;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .reador-view-details:hover {
          color: #a23f32;
        }

        .reador-book-commerce {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 12px;
          width: 100%;
          margin-top: 9px;
          padding-top: 15px;
          border-top: 1px solid var(--rs-border);
        }

        .reador-book-price {
          display: flex;
          flex-direction: column;
          gap: 5px;
          min-width: 0;
        }

        .reador-book-price > small {
          color: #9c8d7d;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .reador-book-price-values {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 7px;
        }

        .reador-book-selling-price {
          color: var(--rs-ink);
          font-size: 17px;
          font-weight: 800;
          white-space: nowrap;
        }

        .reador-book-original-price {
          color: #a49a90;
          font-size: 11px;
          white-space: nowrap;
        }

        .reador-book-discount {
          display: inline-flex;
          align-items: center;
          padding: 4px 6px;
          background: #f8e9e3;
          color: #a43e32;
          font-size: 9px;
          font-weight: 800;
          white-space: nowrap;
        }

        .reador-book-stock {
          display: inline-block;
          font-size: 10px;
          font-weight: 700;
        }

        .reador-book-stock.is-in-stock {
          color: #47805a;
        }

        .reador-book-stock.is-low-stock {
          color: #b07827;
        }

        .reador-book-stock.is-out-of-stock {
          color: #b33a32;
        }

        .reador-book-add {
          display: inline-flex;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 42px;
          padding: 0 15px;
          border: 1px solid var(--rs-brown-dark);
          background: var(--rs-brown-dark);
          color: #fffaf2;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transition:
            color 0.2s ease,
            background 0.2s ease,
            border-color 0.2s ease;
        }

        .reador-book-add > span {
          font-size: 17px;
          line-height: 1;
        }

        .reador-book-add:hover:not(:disabled) {
          border-color: var(--rs-brown);
          background: var(--rs-paper);
          color: var(--rs-brown-dark);
        }

        .reador-book-add:disabled {
          border-color: #d5cec6;
          background: #e9e5df;
          color: #8d857d;
          cursor: not-allowed;
        }

        .reador-shop-message {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 250px;
          padding: 35px 20px;
          border: 1px solid var(--rs-border);
          background: var(--rs-paper);
          text-align: center;
          box-sizing: border-box;
        }

        .reador-shop-message-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          margin-bottom: 12px;
          border-radius: 50%;
          background: #f1e9df;
          color: var(--rs-brown-dark);
          font-family: Georgia, "Times New Roman", serif;
          font-size: 23px;
        }

        .reador-shop-message h3 {
          margin: 0;
          color: var(--rs-ink);
          font-family: Georgia, "Times New Roman", serif;
          font-size: 23px;
          font-weight: 500;
        }

        .reador-shop-message p {
          margin: 10px 0 18px;
          color: var(--rs-muted);
          font-size: 13px;
        }

        .reador-shop-message button {
          min-height: 40px;
          padding: 0 20px;
          border: 1px solid var(--rs-brown-dark);
          background: var(--rs-brown-dark);
          color: white;
          font-size: 12px;
          cursor: pointer;
        }

        .reador-shop-message button:hover {
          background: #fff;
          color: var(--rs-brown-dark);
        }

        .reador-shop-loader {
          width: 35px;
          height: 35px;
          border: 3px solid #e8ded2;
          border-top-color: var(--rs-brown);
          border-radius: 50%;
          animation: reador-shop-spin 0.8s linear infinite;
        }

        @keyframes reador-shop-spin {
          to {
            transform: rotate(360deg);
          }
        }

        .reador-shop-error {
          border-color: #ecd5d1;
          background: #fffaf9;
        }

        .reador-shop-error .reador-shop-message-icon {
          background: #f8e6e3;
          color: #a43e32;
        }

        .reador-shop-bottom-banner {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 255px;
          padding: 45px 20px;
          overflow: hidden;
          background:
            linear-gradient(rgba(42, 32, 24, 0.91), rgba(42, 32, 24, 0.91)),
            #392b20;
          color: #fff8ee;
          text-align: center;
          box-sizing: border-box;
        }

        .reador-shop-bottom-inner {
          max-width: 700px;
        }

        .reador-shop-bottom-inner > span {
          color: #d2b28e;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 3px;
        }

        .reador-shop-bottom-inner h2 {
          margin: 16px 0 10px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(28px, 3.5vw, 42px);
          font-weight: 400;
          line-height: 1.2;
        }

        .reador-shop-bottom-inner p {
          margin: 0;
          color: rgba(255, 248, 238, 0.7);
          font-size: 13px;
          line-height: 1.8;
        }

                @media (max-width: 1100px) {
          .reador-shop-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 22px;
          }

          .reador-book-cover-area {
            height: 280px;
          }

          .reador-book-details {
            padding: 20px;
          }
        }

        @media (max-width: 700px) {
          .reador-shop-hero {
            padding: 15px 12px;
          }

          .reador-shop-hero-frame {
            height: 300px;
          }

          .reador-shop-hero-overlay {
            width: 100%;
            padding: 30px 25px;
          }

          .reador-shop-hero-overlay > span {
            font-size: 9px;
            letter-spacing: 2px;
          }

          .reador-shop-hero-overlay h1 {
            font-size: 34px;
          }

          .reador-shop-hero-overlay p {
            max-width: 310px;
            font-size: 12px;
          }

          .reador-shop-main {
            width: calc(100% - 26px);
            padding: 30px 0 45px;
          }

          .reador-shop-section-heading {
            align-items: flex-start;
            flex-direction: column;
            gap: 20px;
            margin-bottom: 22px;
          }

          .reador-shop-section-heading h2 {
            font-size: 31px;
          }

          .reador-shop-stats {
            gap: 25px;
          }

          .reador-shop-toolbar {
            align-items: stretch;
            flex-direction: column;
            gap: 13px;
            padding: 13px;
          }

          .reador-shop-search {
            max-width: none;
            width: 100%;
          }

          .reador-shop-sort {
            justify-content: space-between;
          }

          .reador-shop-sort select {
            flex: 1;
            min-width: 0;
          }

          .reador-shop-results {
            align-items: flex-start;
            flex-direction: column;
            justify-content: center;
            gap: 5px;
            padding: 10px 0;
          }

          .reador-shop-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 18px;
          }

          .reador-book-card {
            width: 100%;
          }

          .reador-book-cover-area {
            height: 290px;
          }

          .reador-book-cover {
            max-height: 235px;
          }

          .reador-book-details {
            padding: 20px;
          }

          .reador-book-title {
            font-size: 21px;
          }

          .reador-book-commerce {
            align-items: stretch;
            flex-direction: column;
            gap: 13px;
          }

          .reador-book-add {
            width: 100%;
            min-height: 45px;
          }

          .reador-shop-bottom-banner {
            min-height: 220px;
          }
        }

        @media (min-width: 701px) and (max-width: 900px) {
          .reador-shop-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .reador-book-commerce {
            align-items: stretch;
            flex-direction: column;
          }

          .reador-book-add {
            width: 100%;
          }
        }

        @media (max-width: 380px) {
          .reador-shop-hero-overlay h1 {
            font-size: 29px;
          }

          .reador-book-cover-area {
            height: 255px;
          }

          .reador-book-details {
            padding: 16px;
          }

          .reador-book-price-values {
            gap: 5px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .reador-shop *,
          .reador-shop *::before,
          .reador-shop *::after {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </main>
  );
}