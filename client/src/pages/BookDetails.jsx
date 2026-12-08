
import { useEffect, useState } from "react";

import { Link, useParams } from "react-router-dom";

import { useStore } from "../context/StoreContext.jsx";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");



export default function BookDetails() {

  const { id } = useParams();



  const [book, setBook] = useState(null);

  const [books, setBooks] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [cartMessage, setCartMessage] = useState("");



  const { wishlist, addToCart, addToWishlist } = useStore();



  // Fetch books from backend

  useEffect(() => {

    const fetchBooks = async () => {

      try {

        setLoading(true);

        setError("");



        const response = await fetch(`${API_BASE_URL}/api/books`);



        if (!response.ok) {

          throw new Error("Unable to load book details");

        }



        const data = await response.json();

        const allBooks = Array.isArray(data) ? data : [];



        setBooks(allBooks);



        const selectedBook = allBooks.find(

          (item) => String(item.id) === String(id)

        );



        setBook(selectedBook || null);

      } catch (err) {

        setError(err.message || "Something went wrong");

      } finally {

        setLoading(false);

      }

    };



    fetchBooks();

  }, [id]);



  // Book image handler

  const getBookImage = (item) => {

    const imageMap = {

      "rich dad poor dad": "/assets/rich-dad-poor-dad.jpg",

      "the psychology of money": "/assets/psychology-of-money.jpg",

      "atomic habits": "/assets/atomic-habits.jpg",

    };



    const title = String(item?.title || "").toLowerCase().trim();



    if (imageMap[title]) return imageMap[title];



    let image = String(

      item?.image || item?.image_url || item?.cover_image || ""

    ).trim();



    if (!image) return "";



    // External image URL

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



  // Format price

  const formatPrice = (price) => {

    const value = Number(price);

    return Number.isFinite(value) ? value.toFixed(2) : "0.00";

  };



  // Wishlist status

  const isInWishlist = (item) =>

    wishlist.some((wish) => String(wish.id) === String(item.id));



  // Add book to cart

  const handleAddToCart = () => {
    if (!book) return;

    for (let i = 0; i < quantity; i++) {
      addToCart(book);
    }

    setCartMessage(
      `${quantity} ${quantity === 1 ? "copy" : "copies"} of ${book.title} added to your cart!`
    );
  };



  // Add book to wishlist

  const handleAddToWishlist = () => {

    if (book) {

      addToWishlist(book);

    }

  };



  // Related books

  const relatedBooks = books

    .filter((item) => String(item.id) !== String(id))

    .slice(0, 4);



  // Loading state

  if (loading) {

    return (

      <main className="reador-details-message">

        <div className="reador-details-loader"></div>

        <p>Loading book details...</p>

      </main>

    );

  }



  // Error state

  if (error) {

    return (

      <main className="reador-details-message">

        <h2>Unable to load book</h2>

        <p>{error}</p>

        <Link to="/shop">Back to Shop</Link>

      </main>

    );

  }



  // Book not found

  if (!book) {

    return (

      <main className="reador-details-message">

        <h2>Book not found</h2>

        <p>This book may no longer be available.</p>

        <Link to="/shop">Explore our books</Link>

      </main>

    );

  }



  const image = getBookImage(book);



  return (

    <main className="reador-book-details-page">

      {/* Breadcrumb */}

      <div className="reador-details-breadcrumb">

        <Link to="/">Home</Link>

        <span>/</span>

        <Link to="/shop">Shop</Link>

        <span>/</span>

        <span>{book.title}</span>

      </div>



      {/* Main Book Details */}

      <section className="reador-details-layout">

        {/* Book Cover */}

        <div className="reador-details-visual">

          <div className="reador-details-cover-bg">

            {image ? (

              <img

                src={image}

                alt={book.title}

                className="reador-details-cover"

                onError={(e) => {

                  e.currentTarget.style.display = "none";



                  const fallback =

                    e.currentTarget.parentElement.querySelector(

                      ".reador-details-fallback"

                    );



                  if (fallback) {

                    fallback.style.display = "flex";

                  }

                }}

              />

            ) : null}



            <div

              className="reador-details-fallback"

              style={{ display: image ? "none" : "flex" }}

            >

              <span>READOR</span>

              <h2>{book.title}</h2>

              <p>{book.author}</p>

            </div>

          </div>



          <div className="reador-details-image-caption">

            <span>READOR BOOK COLLECTION</span>

            <span>01 / BOOK</span>

          </div>

        </div>



        {/* Book Information */}

        <div className="reador-details-info">

          <span className="reador-details-eyebrow">

            DISCOVER SOMETHING NEW

          </span>



          <h1>{book.title}</h1>



          <p className="reador-details-author">

            Written by{" "}

            <strong>{book.author || "Unknown Author"}</strong>

          </p>



          <div className="reador-details-divider"></div>



          <p className="reador-details-description">

            {book.description ||

              "Discover a new perspective, explore inspiring ideas, and make this book a part of your reading journey."}

          </p>



          {/* Price */}

          <div className="reador-details-price">

            <span>PRICE</span>

            <strong>₹{formatPrice(book.price)}</strong>

          </div>



          {/* Quantity & Add to Cart */}

          <div className="reador-details-purchase">

            <div className="reador-details-quantity">

              <button

                type="button"

                onClick={() =>

                  setQuantity((q) => Math.max(1, q - 1))

                }

                aria-label="Decrease quantity"

              >

                −

              </button>



              <span>{quantity}</span>



              <button

                type="button"

                onClick={() => setQuantity((q) => q + 1)}

                aria-label="Increase quantity"

              >

                +

              </button>

            </div>



            <button

              type="button"

              className="reador-details-cart-btn"

              onClick={handleAddToCart}

            >

              Add to Cart <span>＋</span>

            </button>

          </div>

          {cartMessage && (
            <p
              className="reador-details-cart-feedback"
              role="status"
              aria-live="polite"
            >
              ✓ {cartMessage}
            </p>
          )}

          {/* Wishlist */}

          <button

            type="button"

            className={`reador-details-wishlist-btn ${

              isInWishlist(book) ? "active" : ""

            }`}

            onClick={handleAddToWishlist}

          >

            {isInWishlist(book)

              ? "♥ Added to Wishlist"

              : "♡ Add to Wishlist"}

          </button>



          {/* Benefits */}

          <div className="reador-details-benefits">

            <div>

              <span>✦</span>

              <p>Carefully curated reads</p>

            </div>



            <div>

              <span>↗</span>

              <p>Discover something inspiring</p>

            </div>

          </div>

        </div>

      </section>



      {/* Related Books */}

      {relatedBooks.length > 0 && (

        <section className="reador-related-section">

          <div className="reador-related-heading">

            <span>KEEP EXPLORING</span>

            <h2>More to discover</h2>

          </div>



          <div className="reador-related-grid">

            {relatedBooks.map((item) => {

              const relatedImage = getBookImage(item);



              return (

                <Link

                  to={`/book/${item.id}`}

                  className="reador-related-card"

                  key={item.id}

                >

                  <div className="reador-related-cover">

                    {relatedImage ? (

                      <img

                        src={relatedImage}

                        alt={item.title}

                        onError={(e) => {

                          e.currentTarget.style.display = "none";

                        }}

                      />

                    ) : (

                      <div className="reador-related-placeholder">

                        <span>READOR</span>

                        <strong>{item.title}</strong>

                      </div>

                    )}

                  </div>



                  <h3>{item.title}</h3>

                  <p>{item.author}</p>

                  <strong>₹{formatPrice(item.price)}</strong>

                </Link>

              );

            })}

          </div>

        </section>

      )}



      {/* CSS */}

      <style>{`

        .reador-book-details-page {

          --rd-cream: #f8f6f1;

          --rd-paper: #fffdf9;

          --rd-ink: #302a24;

          --rd-brown: #9b7358;

          --rd-border: #e8e0d6;

          background: var(--rd-cream);

          color: var(--rd-ink);

          padding: 35px 5.5% 90px;

          overflow: hidden;

        }



        .reador-details-breadcrumb {

          display: flex;

          gap: 12px;

          align-items: center;

          flex-wrap: wrap;

          color: #a09589;

          font-size: 11px;

          margin-bottom: 45px;

        }



        .reador-details-breadcrumb a {

          color: var(--rd-brown);

          text-decoration: none;

        }



        .reador-details-breadcrumb a:hover {

          text-decoration: underline;

        }



        .reador-details-layout {

          max-width: 1250px;

          margin: 0 auto;

          display: grid;

          grid-template-columns: 1fr 1fr;

          gap: 80px;

          align-items: center;

        }



        .reador-details-visual {

          min-width: 0;

        }



        .reador-details-cover-bg {

          min-height: 540px;

          background: linear-gradient(145deg, #eee6dc, #e3d8cb);

          display: flex;

          justify-content: center;

          align-items: center;

          padding: 55px;

          position: relative;

        }



        .reador-details-cover {

          max-height: 440px;

          max-width: 100%;

          object-fit: contain;

          box-shadow: 15px 20px 30px rgba(43, 32, 23, .2);

          transition: transform .4s ease;

        }



        .reador-details-cover-bg:hover .reador-details-cover {

          transform: translateY(-5px) rotate(-1deg);

        }



        .reador-details-fallback {

          width: 250px;

          height: 360px;

          background: linear-gradient(145deg, #775c44, #382b20);

          color: #f7f0e5;

          text-align: center;

          flex-direction: column;

          justify-content: center;

          align-items: center;

          padding: 30px;

          gap: 22px;

          box-shadow: 15px 20px 30px rgba(43, 32, 23, .2);

        }



        .reador-details-fallback span {

          color: #cdb18b;

          font-size: 10px;

          letter-spacing: 4px;

        }



        .reador-details-fallback h2 {

          font-family: Georgia, serif;

          font-weight: 400;

          line-height: 1.4;

          font-size: 28px;

        }



        .reador-details-fallback p {

          font-size: 12px;

          color: #ddcbb6;

        }



        .reador-details-image-caption {

          display: flex;

          justify-content: space-between;

          gap: 10px;

          color: #a08a75;

          font-size: 9px;

          letter-spacing: 2px;

          padding-top: 17px;

        }



        .reador-details-info {

          padding: 10px 0;

        }



        .reador-details-eyebrow {

          font-size: 10px;

          letter-spacing: 3px;

          color: var(--rd-brown);

          font-weight: 700;

        }



        .reador-details-info h1 {

          font-family: Georgia, "Times New Roman", serif;

          font-weight: 400;

          font-size: clamp(35px, 4vw, 55px);

          line-height: 1.2;

          letter-spacing: -1px;

          margin: 22px 0;

        }



        .reador-details-author {

          font-size: 14px;

          color: #8d8177;

        }



        .reador-details-author strong {

          color: var(--rd-brown);

          font-weight: 500;

        }



        .reador-details-divider {

          width: 55px;

          height: 1px;

          background: var(--rd-brown);

          margin: 30px 0;

        }



        .reador-details-description {

          font-size: 14px;

          color: #7c746b;

          line-height: 2;

          margin-bottom: 35px;

        }



        .reador-details-price {

          border-top: 1px solid var(--rd-border);

          border-bottom: 1px solid var(--rd-border);

          padding: 23px 0;

          display: flex;

          flex-direction: column;

          gap: 10px;

        }



        .reador-details-price span {

          color: #a08a75;

          font-size: 10px;

          letter-spacing: 2px;

        }



        .reador-details-price strong {

          font-size: 30px;

          font-weight: 600;

        }



        .reador-details-purchase {

          display: flex;

          gap: 12px;

          margin-top: 25px;

        }



        .reador-details-quantity {

          display: flex;

          align-items: center;

          border: 1px solid var(--rd-border);

          background: var(--rd-paper);

          min-width: 120px;

          justify-content: space-around;

        }



        .reador-details-quantity button {

          border: none;

          background: transparent;

          cursor: pointer;

          font-size: 20px;

          color: var(--rd-brown);

          width: 35px;

          height: 45px;

        }



        .reador-details-quantity span {

          font-size: 13px;

        }



        .reador-details-cart-btn {

          background: var(--rd-brown);

          color: white;

          border: 1px solid var(--rd-brown);

          padding: 0 25px;

          min-height: 48px;

          flex: 1;

          font-size: 12px;

          font-weight: 600;

          cursor: pointer;

          display: flex;

          justify-content: space-between;

          align-items: center;

          transition: .25s;

        }



        .reador-details-cart-btn:hover {

          background: #72523d;

        }



        .reador-details-cart-btn span {

          font-size: 17px;

        }



        .reador-details-cart-feedback {
          margin: 12px 0 0;
          padding: 13px 16px;
          background: #edf4eb;
          border: 1px solid #d4e5d0;
          color: #42633d;
          font-size: 13px;
          line-height: 1.6;
          animation: reador-cart-feedback .3s ease;
        }

        @keyframes reador-cart-feedback {
          from {
            opacity: 0;
            transform: translateY(5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .reador-details-cart-feedback {
          margin: 12px 0 0;
          padding: 13px 16px;
          background: #edf4eb;
          border: 1px solid #d4e5d0;
          color: #42633d;
          font-size: 13px;
          line-height: 1.6;
          animation: reador-cart-feedback .3s ease;
        }

        @keyframes reador-cart-feedback {
          from {
            opacity: 0;
            transform: translateY(5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .reador-details-wishlist-btn {

          width: 100%;

          margin-top: 12px;

          height: 48px;

          background: transparent;

          border: 1px solid var(--rd-border);

          color: var(--rd-brown);

          cursor: pointer;

          font-size: 12px;

          transition: .25s;

        }



        .reador-details-wishlist-btn:hover,

        .reador-details-wishlist-btn.active {

          background: #eee6dc;

          border-color: #c7b29f;

        }



        .reador-details-benefits {

          display: flex;

          gap: 22px;

          flex-wrap: wrap;

          margin-top: 30px;

          border-top: 1px solid var(--rd-border);

          padding-top: 20px;

        }



        .reador-details-benefits > div {

          display: flex;

          gap: 9px;

          align-items: center;

        }



        .reador-details-benefits span {

          color: var(--rd-brown);

          font-size: 15px;

        }



        .reador-details-benefits p {

          color: #95897f;

          font-size: 10px;

        }



        /* Related Books */

        .reador-related-section {

          max-width: 1250px;

          margin: 100px auto 0;

        }



        .reador-related-heading {

          text-align: center;

          margin-bottom: 40px;

        }



        .reador-related-heading span {

          font-size: 10px;

          color: var(--rd-brown);

          letter-spacing: 3px;

        }



        .reador-related-heading h2 {

          font-family: Georgia, "Times New Roman", serif;

          font-size: 38px;

          font-weight: 400;

          margin: 15px 0;

        }



        .reador-related-grid {

          display: grid;

          grid-template-columns: repeat(4, minmax(0, 1fr));

          gap: 22px;

        }



        .reador-related-card {

          text-decoration: none;

          color: var(--rd-ink);

          transition: transform .3s;

        }



        .reador-related-card:hover {

          transform: translateY(-5px);

        }



        .reador-related-cover {

          height: 260px;

          background: #eee6dc;

          display: flex;

          align-items: center;

          justify-content: center;

          padding: 25px;

        }



        .reador-related-cover img {

          max-width: 100%;

          max-height: 215px;

          object-fit: contain;

          box-shadow: 8px 12px 18px rgba(43, 32, 23, .13);

        }



        .reador-related-placeholder {

          width: 140px;

          height: 190px;

          background: #72523d;

          color: #f7f0e5;

          display: flex;

          flex-direction: column;

          align-items: center;

          justify-content: center;

          padding: 20px;

          text-align: center;

          gap: 20px;

        }



        .reador-related-placeholder span {

          color: #d5b38d;

          letter-spacing: 2px;

          font-size: 9px;

        }



        .reador-related-placeholder strong {

          font-family: Georgia, serif;

          font-weight: 400;

        }



        .reador-related-card h3 {

          font-family: Georgia, serif;

          font-size: 17px;

          font-weight: 400;

          margin: 17px 0 8px;

        }



        .reador-related-card p {

          font-size: 11px;

          color: #998a7d;

          margin: 0 0 10px;

        }



        .reador-related-card > strong {

          font-size: 14px;

        }



        /* Loading & Error */

        .reador-details-message {

          background: #f8f6f1;

          min-height: 400px;

          display: flex;

          flex-direction: column;

          justify-content: center;

          align-items: center;

          text-align: center;

          color: #887d72;

          padding: 30px;

        }



        .reador-details-message h2 {

          font-family: Georgia, serif;

          font-weight: 400;

          color: #302a24;

        }



        .reador-details-message a {

          color: #9b7358;

          margin-top: 15px;

        }



        .reador-details-loader {

          width: 35px;

          height: 35px;

          border: 2px solid #e6ddd2;

          border-top-color: #9b7358;

          border-radius: 50%;

          animation: reador-detail-spin .8s linear infinite;

        }



        @keyframes reador-detail-spin {

          to {

            transform: rotate(360deg);

          }

        }



        /* Tablet */

        @media (max-width: 900px) {

          .reador-details-layout {

            grid-template-columns: 1fr 1fr;

            gap: 40px;

          }



          .reador-details-cover-bg {

            min-height: 430px;

          }



          .reador-details-cover {

            max-height: 350px;

          }



          .reador-related-grid {

            grid-template-columns: repeat(2, minmax(0, 1fr));

          }

        }



        /* Mobile */

        @media (max-width: 650px) {

          .reador-book-details-page {

            padding: 25px 17px 60px;

          }



          .reador-details-breadcrumb {

            margin-bottom: 25px;

          }



          .reador-details-layout {

            grid-template-columns: 1fr;

            gap: 35px;

          }



          .reador-details-cover-bg {

            min-height: 370px;

            padding: 30px;

          }



          .reador-details-cover {

            max-height: 300px;

          }



          .reador-details-info h1 {

            font-size: 38px;

          }



          .reador-details-purchase {

            flex-direction: row;

          }



          .reador-details-cart-btn {

            padding: 0 15px;

          }



          .reador-related-section {

            margin-top: 65px;

          }



          .reador-related-heading h2 {

            font-size: 32px;

          }



          .reador-related-grid {

            grid-template-columns: repeat(2, minmax(0, 1fr));

            gap: 15px;

          }



          .reador-related-cover {

            height: 210px;

            padding: 15px;

          }



          .reador-related-cover img {

            max-height: 175px;

          }

        }

      `}</style>

    </main>

  );

}
