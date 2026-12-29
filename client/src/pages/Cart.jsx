import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext.jsx";

export default function Cart() {
  const {
    cart,
    addToCart,
    decrementCartItem,
    removeFromCart,
  } = useStore();

  // Group duplicate books and calculate quantity
  const groupedCart = cart.reduce((items, book) => {
    const existing = items.find(
      (item) => String(item.id) === String(book.id)
    );

    if (existing) {
      existing.quantity += 1;
    } else {
      items.push({ ...book, quantity: 1 });
    }

    return items;
  }, []);

  // Calculate total quantity
  const totalItems = groupedCart.reduce(
    (sum, book) => sum + book.quantity,
    0
  );

  // Calculate subtotal
  const subtotal = groupedCart.reduce(
    (sum, book) =>
      sum + Number(book.price || 0) * book.quantity,
    0
  );

  // Format price
  const formatPrice = (price) => {
    const value = Number(price);
    return Number.isFinite(value) ? value.toFixed(2) : "0.00";
  };

  // Get book image
  const getBookImage = (book) => {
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

    return `/assets/${image.split("/").pop()}`;
  };

  return (
    <main className="premium-cart">

      {/* Breadcrumb */}
      <div className="cart-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/shop">Shop</Link>
        <span>/</span>
        <span>Shopping Cart</span>
      </div>

      {/* Page Heading */}
      <section className="cart-heading">
        <div>
          <span className="cart-eyebrow">
            YOUR READING JOURNEY
          </span>

          <h1>Shopping Cart</h1>

          <p>
            Review your selected books before checkout.
          </p>
        </div>

        <div className="cart-count">
          {totalItems} {totalItems === 1 ? "Item" : "Items"}
        </div>
      </section>

      {/* Empty Cart */}
      {cart.length === 0 ? (
        <section className="cart-empty">

          <div className="empty-icon">
            ♧
          </div>

          <span className="cart-eyebrow">
            A NEW STORY AWAITS
          </span>

          <h2>Your cart is waiting for a good book.</h2>

          <p>
            Discover your next favourite read in our collection.
          </p>

          <Link to="/shop" className="cart-primary">
            Explore Books
            <span> →</span>
          </Link>

        </section>
      ) : (
        <section className="cart-layout">

          {/* Cart Products */}
          <div className="cart-products">

            <div className="cart-table-heading">
              <span>PRODUCT DETAILS</span>
              <span>QUANTITY</span>
              <span>SUBTOTAL</span>
            </div>

            {groupedCart.map((book) => {
              const bookImage = getBookImage(book);
              const availableStock = Math.max(
                0,
                Number(book.stock ?? 0)
              );
              const isStockLimitReached =
                book.quantity >= availableStock;

              return (
                <article
                  className="cart-product"
                  key={book.id}
                >

                  {/* Book Information */}
                  <div className="cart-product-info">

                    <div className="cart-cover">

                      {bookImage && (
                        <img
                          src={bookImage}
                          alt={book.title}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";

                            const fallback =
                              e.currentTarget.parentElement.querySelector(
                                ".cart-cover-fallback"
                              );

                            if (fallback) {
                              fallback.style.display = "flex";
                            }
                          }}
                        />
                      )}

                      <div
                        className="cart-cover-fallback"
                        style={{
                          display: bookImage ? "none" : "flex",
                        }}
                      >
                        <span>READOR</span>
                        <strong>{book.title}</strong>
                      </div>

                    </div>

                    <div className="cart-product-text">

                      <span className="cart-product-label">
                        BOOK COLLECTION
                      </span>

                      <h3>{book.title}</h3>

                      <p>By {book.author}</p>

                      <span className="cart-unit-price">
                        ₹{formatPrice(book.price)} each
                      </span>

                      <button
                        type="button"
                        className="cart-remove-link"
                        onClick={() => removeFromCart(book.id)}
                      >
                        Remove item
                      </button>

                    </div>

                  </div>

                  {/* Quantity Controls */}
                  <div className="cart-quantity">

                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => decrementCartItem(book.id)}
                    >
                      −
                    </button>

                    <span>{book.quantity}</span>

                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={isStockLimitReached}
                      title={
                        isStockLimitReached
                          ? `Only ${availableStock} copies are available`
                          : "Increase quantity"
                      }
                      onClick={() => addToCart(book)}
                    >
                      +
                    </button>

                  </div>

                  {/* Item Subtotal */}
                  <strong className="cart-line-total">
                    ₹{formatPrice(
                      Number(book.price) * book.quantity
                    )}
                  </strong>

                </article>
              );
            })}

            {/* Continue Shopping */}
            <div className="cart-continue">
              <Link to="/shop">
                <span>←</span> Continue Shopping
              </Link>
            </div>

          </div>

          {/* Order Summary */}
          <aside className="cart-summary">

            <span className="cart-eyebrow">
              ORDER OVERVIEW
            </span>

            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Items ({totalItems})</span>
              <span>₹{formatPrice(subtotal)}</span>
            </div>

            <div className="summary-row">
              <span>Shipping</span>
              <span className="summary-shipping">
                Calculated at checkout
              </span>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-total">
              <strong>Subtotal</strong>
              <strong>₹{formatPrice(subtotal)}</strong>
            </div>

            <p className="summary-note">
              Shipping and applicable charges will be confirmed
              at checkout.
            </p>

            {/* Proceed to Checkout */}
            <Link
              to="/checkout"
              className="checkout-cart-button"
            >
              Proceed to Checkout
              <span>→</span>
            </Link>

            {/* Trust Information */}
            <div className="cart-trust">

              <div>
                <span>✓</span>
                Secure shopping experience
              </div>

              <div>
                <span>✓</span>
                Carefully selected books
              </div>

              <div>
                <span>✓</span>
                Customer support available
              </div>

            </div>

            {/* Shopping Note */}
            <div className="cart-summary-note">
              <span>READOR</span>
              <p>
                Thank you for choosing books that inspire,
                educate and grow with you.
              </p>
            </div>

          </aside>

        </section>
      )}

      {/* CSS */}
      <style>{`

        /* =====================================
           READOR PREMIUM CART
        ===================================== */

        .premium-cart {
          --cart-cream: #f8f6f1;
          --cart-paper: #fffdf9;
          --cart-ink: #302a24;
          --cart-brown: #9b7358;
          --cart-border: #e8e0d6;
          --cart-muted: #8d8177;

          max-width: 1450px;
          margin: auto;
          padding: 35px 5.5% 90px;
          color: var(--cart-ink);
          min-height: 550px;
          background: var(--cart-cream);
          box-sizing: border-box;
        }

        .premium-cart *,
        .premium-cart *::before,
        .premium-cart *::after {
          box-sizing: border-box;
        }

        /* Breadcrumb */

        .cart-breadcrumb {
          display: flex;
          gap: 12px;
          align-items: center;
          flex-wrap: wrap;
          color: #a09589;
          font-size: 12px;
          margin-bottom: 45px;
        }

        .cart-breadcrumb a {
          color: var(--cart-brown);
          text-decoration: none;
          transition: color .2s;
        }

        .cart-breadcrumb a:hover {
          color: var(--cart-ink);
        }

        /* Heading */

        .cart-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 38px;
          padding-bottom: 30px;
          border-bottom: 1px solid var(--cart-border);
        }

        .cart-eyebrow {
          display: inline-block;
          color: var(--cart-brown);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 2.5px;
        }

        .cart-heading h1 {
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(34px, 4vw, 48px);
          font-weight: 400;
          letter-spacing: -1px;
          margin: 13px 0;
          color: var(--cart-ink);
        }

        .cart-heading p {
          color: var(--cart-muted);
          margin: 0;
          font-size: 14px;
          line-height: 1.7;
        }

        .cart-count {
          border: 1px solid var(--cart-border);
          background: #f0e9df;
          padding: 13px 23px;
          border-radius: 2px;
          color: var(--cart-brown);
          font-family: Georgia, serif;
          font-size: 14px;
          white-space: nowrap;
        }

        /* Main Layout */

        .cart-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 350px;
          gap: 35px;
          align-items: start;
        }

        /* Cart Products */

        .cart-products {
          border: 1px solid var(--cart-border);
          background: var(--cart-paper);
          min-width: 0;
        }

        /* Table Header */

        .cart-table-heading {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 130px 130px;
          align-items: center;
          padding: 19px 24px;
          background: #f0e9df;
          color: #8d8177;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.6px;
        }

        .cart-table-heading span:nth-child(2),
        .cart-table-heading span:nth-child(3) {
          text-align: center;
        }

        /* Product Row */

        .cart-product {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 130px 130px;
          align-items: center;
          gap: 10px;
          padding: 25px 24px;
          border-top: 1px solid var(--cart-border);
          transition: background .25s;
        }

        .cart-product:hover {
          background: #fcfaf6;
        }

        .cart-product-info {
          display: flex;
          align-items: center;
          gap: 22px;
          min-width: 0;
        }

        /* Book Cover */

        .cart-cover {
          width: 100px;
          height: 138px;
          flex-shrink: 0;
          background: #eee6dc;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          padding: 10px;
        }

        .cart-cover img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          transition: transform .35s ease;
        }

        .cart-product:hover .cart-cover img {
          transform: scale(1.04);
        }

        .cart-cover-fallback {
          display: none;
          position: absolute;
          inset: 0;
          background: #72523d;
          color: #fffdf9;
          padding: 12px;
          text-align: center;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          font-size: 11px;
        }

        .cart-cover-fallback span {
          color: #e0c5a6;
          letter-spacing: 2px;
          font-size: 9px;
        }

        .cart-cover-fallback strong {
          font-family: Georgia, serif;
          font-weight: 400;
          line-height: 1.4;
        }

        /* Product Information */

        .cart-product-text {
          min-width: 0;
        }

        .cart-product-label {
          display: block;
          color: var(--cart-brown);
          font-size: 8px;
          letter-spacing: 1.6px;
          margin-bottom: 9px;
        }

        .cart-product-text h3 {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 19px;
          font-weight: 400;
          line-height: 1.4;
          margin: 0 0 8px;
          color: var(--cart-ink);
        }

        .cart-product-text p {
          color: var(--cart-muted);
          font-size: 12px;
          margin: 0 0 10px;
        }

        .cart-unit-price {
          color: var(--cart-brown);
          font-size: 12px;
        }

        .cart-remove-link {
          display: block;
          padding: 0;
          border: 0;
          background: none;
          color: #a46f5a;
          cursor: pointer;
          font-size: 11px;
          margin-top: 13px;
          transition: color .2s;
        }

        .cart-remove-link:hover {
          color: #6e3f2f;
          text-decoration: underline;
        }

        /* Quantity Controls */

        .cart-quantity {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 11px;
        }

        .cart-quantity button {
          width: 31px;
          height: 31px;
          border: 1px solid var(--cart-border);
          background: var(--cart-paper);
          color: var(--cart-brown);
          cursor: pointer;
          font-size: 18px;
          transition: .2s;
        }

        .cart-quantity button:hover:not(:disabled) {
          background: var(--cart-brown);
          color: white;
          border-color: var(--cart-brown);
        }

        .cart-quantity button:disabled {
          opacity: .4;
          cursor: not-allowed;
          background: #eee9e2;
          color: #a09589;
          border-color: var(--cart-border);
        }

        .cart-quantity span {
          min-width: 16px;
          text-align: center;
          font-size: 13px;
          color: var(--cart-ink);
        }

        .cart-line-total {
          font-family: Georgia, serif;
          font-size: 15px;
          font-weight: 600;
          text-align: center;
          white-space: nowrap;
          color: var(--cart-ink);
        }

        /* Continue Shopping */

        .cart-continue {
          padding: 23px 24px;
          border-top: 1px solid var(--cart-border);
        }

        .cart-continue a {
          text-decoration: none;
          color: var(--cart-brown);
          font-size: 12px;
          letter-spacing: .3px;
          transition: color .2s;
        }

        .cart-continue a:hover {
          color: var(--cart-ink);
        }

        .cart-continue a span {
          margin-right: 7px;
        }

        /* Order Summary */

        .cart-summary {
          padding: 28px;
          border: 1px solid var(--cart-border);
          background: var(--cart-paper);
          position: sticky;
          top: 25px;
        }

        .cart-summary h2 {
          font-family: Georgia, "Times New Roman", serif;
          margin: 13px 0 30px;
          font-size: 27px;
          font-weight: 400;
          color: var(--cart-ink);
        }

        .summary-row,
        .summary-total {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          margin: 21px 0;
          font-size: 12px;
          color: #81776e;
        }

        .summary-row span:last-child {
          text-align: right;
          color: var(--cart-ink);
        }

        .summary-shipping {
          max-width: 125px;
          line-height: 1.5;
          color: var(--cart-brown) !important;
        }

        .summary-divider {
          border-top: 1px solid var(--cart-border);
          margin: 24px 0;
        }

        .summary-total {
          font-size: 17px;
          color: var(--cart-ink);
          align-items: center;
        }

        .summary-total strong {
          font-weight: 600;
        }

        .summary-total strong:last-child {
          color: var(--cart-brown);
          white-space: nowrap;
        }

        .summary-note {
          color: #988d82;
          font-size: 11px;
          line-height: 1.8;
          margin-top: 17px;
        }

        /* Checkout Button */

        .checkout-cart-button {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          padding: 16px 19px;
          margin-top: 23px;
          background: var(--cart-brown);
          color: white;
          text-decoration: none;
          border: 1px solid var(--cart-brown);
          font-size: 12px;
          font-weight: 600;
          transition: background .25s, transform .25s;
        }

        .checkout-cart-button:hover {
          background: #72523d;
          border-color: #72523d;
          transform: translateY(-2px);
        }

        .checkout-cart-button span {
          font-size: 18px;
        }

        /* Trust Information */

        .cart-trust {
          display: grid;
          gap: 14px;
          margin-top: 27px;
          padding-top: 23px;
          border-top: 1px solid var(--cart-border);
          color: #82796e;
          font-size: 11px;
        }

        .cart-trust div {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .cart-trust div span {
          color: #77916d;
          font-size: 13px;
        }

        /* Brand Note */

        .cart-summary-note {
          margin-top: 26px;
          padding: 17px;
          background: #f3ede4;
          text-align: center;
        }

        .cart-summary-note span {
          color: var(--cart-brown);
          font-family: Georgia, serif;
          font-size: 15px;
          font-weight: 600;
          letter-spacing: 2px;
        }

        .cart-summary-note p {
          color: #897e72;
          font-family: Georgia, serif;
          font-size: 11px;
          line-height: 1.7;
          margin: 9px 0 0;
        }

        /* Empty Cart */

        .cart-empty {
          text-align: center;
          padding: 85px 20px;
          border: 1px solid var(--cart-border);
          background: var(--cart-paper);
        }

        .empty-icon {
          font-family: Georgia, serif;
          font-size: 60px;
          color: var(--cart-brown);
          margin-bottom: 15px;
        }

        .cart-empty h2 {
          font-family: Georgia, serif;
          font-weight: 400;
          font-size: clamp(22px, 3vw, 30px);
          color: var(--cart-ink);
          margin: 15px 0;
        }

        .cart-empty p {
          color: var(--cart-muted);
          font-size: 13px;
          margin-bottom: 28px;
          line-height: 1.7;
        }

        .cart-primary {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding: 14px 27px;
          background: var(--cart-brown);
          color: white;
          text-decoration: none;
          font-size: 12px;
          transition: .25s;
        }

        .cart-primary:hover {
          background: #72523d;
          transform: translateY(-2px);
        }

        /* Tablet */

        @media(max-width: 1050px) {
          .cart-layout {
            grid-template-columns: 1fr;
            gap: 25px;
          }

          .cart-summary {
            position: static;
          }
        }

        /* Small Laptop */

        @media(max-width: 800px) {
          .cart-table-heading {
            grid-template-columns: minmax(0, 1fr) 110px 110px;
          }

          .cart-product {
            grid-template-columns: minmax(0, 1fr) 110px 110px;
            padding: 20px;
          }

          .cart-product-info {
            gap: 15px;
          }

          .cart-cover {
            width: 85px;
            height: 120px;
          }

          .cart-product-text h3 {
            font-size: 16px;
          }
        }

        /* Mobile */

        @media(max-width: 600px) {

          .premium-cart {
            padding: 25px 15px 55px;
          }

          .cart-breadcrumb {
            margin-bottom: 28px;
            font-size: 11px;
          }

          .cart-heading {
            align-items: flex-start;
            gap: 12px;
            margin-bottom: 25px;
            padding-bottom: 22px;
          }

          .cart-heading h1 {
            font-size: 30px;
          }

          .cart-heading p {
            font-size: 12px;
          }

          .cart-count {
            padding: 10px 12px;
            font-size: 11px;
          }

          .cart-table-heading {
            display: none;
          }

          .cart-product {
            grid-template-columns: 1fr;
            gap: 17px;
            padding: 18px;
          }

          .cart-product-info {
            gap: 15px;
          }

          .cart-cover {
            width: 82px;
            height: 115px;
          }

          .cart-product-text {
            flex: 1;
          }

          .cart-product-text h3 {
            font-size: 16px;
          }

          .cart-product-text p {
            font-size: 11px;
          }

          .cart-quantity {
            justify-content: flex-start;
            margin-left: 97px;
          }

          .cart-line-total {
            text-align: left;
            margin-left: 97px;
            font-size: 14px;
          }

          .cart-continue {
            padding: 20px;
          }

          .cart-summary {
            padding: 22px;
          }

          .cart-summary h2 {
            font-size: 24px;
          }

          .cart-empty {
            padding: 55px 17px;
          }

          .cart-empty h2 {
            font-size: 23px;
          }
        }

        /* Very Small Mobile */

        @media(max-width: 380px) {

          .premium-cart {
            padding-left: 12px;
            padding-right: 12px;
          }

          .cart-heading h1 {
            font-size: 26px;
          }

          .cart-count {
            padding: 9px 10px;
            font-size: 10px;
          }

          .cart-product {
            padding: 14px;
          }

          .cart-product-info {
            gap: 12px;
          }

          .cart-cover {
            width: 72px;
            height: 105px;
          }

          .cart-product-text h3 {
            font-size: 14px;
          }

          .cart-quantity,
          .cart-line-total {
            margin-left: 84px;
          }

          .cart-summary {
            padding: 18px;
          }
        }

      `}</style>
    </main>
  );
} 