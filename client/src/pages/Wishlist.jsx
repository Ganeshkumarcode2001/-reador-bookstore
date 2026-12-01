
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext.jsx";

export default function Wishlist() {
  const {
    wishlist,
    addToCart,
    removeFromWishlist,
  } = useStore();

  return (
    <main className="premium-wishlist">
      <div className="wishlist-breadcrumb">
        <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / Wishlist
      </div>

      <section className="wishlist-heading">
        <div>
          <span>YOUR PERSONAL COLLECTION</span>
          <h1>My Wishlist <span>♡</span></h1>
          <p>All the books you love, saved in one place.</p>
        </div>

        <div className="wishlist-count">
          {wishlist.length} Saved Books
        </div>
      </section>

      {wishlist.length === 0 ? (
        <section className="wishlist-empty">
          <div>♡</div>
          <h2>Your wishlist is waiting to be filled.</h2>
          <p>Save the books you love and find them here anytime.</p>
          <Link to="/shop">Discover Books</Link>
        </section>
      ) : (
        <>
          <div className="wishlist-toolbar">
            <h2>Saved Books</h2>
            <span>{wishlist.length} books saved for later</span>
          </div>

          <section className="wishlist-grid">
            {wishlist.map((book) => (
              <article className="wishlist-card" key={book.id}>
                <div className="wishlist-cover">
                  <img
                    src={book.image}
                    alt={book.title}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      e.currentTarget.nextElementSibling.style.display = "grid";
                    }}
                  />

                  <div className="wishlist-cover-fallback">
                    <span>READOR</span>
                    <strong>{book.title}</strong>
                  </div>

                  <button
                    className="wishlist-heart"
                    onClick={() => removeFromWishlist(book.id)}
                    aria-label="Remove from wishlist"
                  >
                    ♥
                  </button>
                </div>

                <div className="wishlist-details">
                  <h3>{book.title}</h3>
                  <p>By {book.author}</p>

                  <div className="wishlist-price">
                    ₹{Number(book.price).toFixed(2)}
                  </div>

                  <button
                    className="wishlist-add"
                    onClick={() => addToCart(book)}
                  >
                    Add to Cart
                  </button>

                  <button
                    className="wishlist-remove"
                    onClick={() => removeFromWishlist(book.id)}
                  >
                    Remove from Wishlist
                  </button>
                </div>
              </article>
            ))}
          </section>
        </>
      )}

      <style>{`
        .premium-wishlist {
          max-width: 1450px;
          margin: auto;
          padding: 35px 30px 80px;
          color: #26364d;
          min-height: 550px;
        }

        .wishlist-breadcrumb {
          color: #888;
          font-size: 13px;
          margin-bottom: 38px;
        }

        .wishlist-breadcrumb a {
          color: #26364d;
          text-decoration: none;
        }

        .wishlist-breadcrumb a:hover {
          color: #bd3022;
        }

        .wishlist-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 55px;
        }

        .wishlist-heading > div:first-child > span {
          color: #bd3022;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2.5px;
        }

        .wishlist-heading h1 {
          font-size: 36px;
          margin: 12px 0;
        }

        .wishlist-heading h1 span {
          color: #bd3022;
        }

        .wishlist-heading p {
          color: #858585;
        }

        .wishlist-count {
          padding: 13px 22px;
          border-radius: 30px;
          background: #f8f3ed;
          font-size: 13px;
          font-weight: 600;
        }

        .wishlist-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 22px;
        }

        .wishlist-toolbar h2 {
          font-size: 23px;
          margin: 0;
        }

        .wishlist-toolbar span {
          color: #888;
          font-size: 13px;
        }

        .wishlist-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 25px;
        }

        .wishlist-card {
          border: 1px solid #eee;
          border-radius: 10px;
          overflow: hidden;
          background: white;
          transition: transform .25s, box-shadow .25s;
        }

        .wishlist-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 28px #00000012;
        }

        .wishlist-cover {
          height: 290px;
          background: #f8f3ed;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          position: relative;
        }

        .wishlist-cover img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .wishlist-cover-fallback {
          display: none;
          width: 155px;
          height: 225px;
          background: #26364d;
          color: white;
          text-align: center;
          padding: 20px;
          place-content: center;
          gap: 20px;
          overflow-wrap: anywhere;
        }

        .wishlist-cover-fallback span {
          color: #f2c9a7;
          letter-spacing: 3px;
        }

        .wishlist-heart {
          position: absolute;
          top: 15px;
          right: 15px;
          width: 38px;
          height: 38px;
          border: 1px solid #eee;
          border-radius: 50%;
          background: white;
          color: #bd3022;
          cursor: pointer;
          font-size: 17px;
        }

        .wishlist-details {
          padding: 22px;
        }

        .wishlist-details h3 {
          font-size: 20px;
          margin: 0 0 8px;
        }

        .wishlist-details p {
          color: #888;
          font-size: 14px;
        }

        .wishlist-price {
          color: #bd3022;
          font-size: 21px;
          font-weight: 700;
          margin: 18px 0;
        }

        .wishlist-add,
        .wishlist-remove {
          width: 100%;
          padding: 13px;
          border-radius: 5px;
          cursor: pointer;
          font-weight: 600;
          margin-top: 9px;
          transition: .2s;
        }

        .wishlist-add {
          background: #bd3022;
          border: 1px solid #bd3022;
          color: white;
        }

        .wishlist-add:hover {
          background: #98251b;
        }

        .wishlist-remove {
          background: white;
          border: 1px solid #bd3022;
          color: #bd3022;
        }

        .wishlist-remove:hover {
          background: #fff5f3;
        }

        .wishlist-empty {
          text-align: center;
          padding: 80px 20px;
          border: 1px solid #eee;
          border-radius: 10px;
        }

        .wishlist-empty > div {
          font-size: 55px;
          color: #bd3022;
        }

        .wishlist-empty p {
          color: #888;
          margin-bottom: 28px;
        }

        .wishlist-empty a {
          display: inline-block;
          background: #bd3022;
          color: white;
          text-decoration: none;
          padding: 14px 28px;
          border-radius: 5px;
          font-weight: 600;
        }

        @media(max-width: 900px) {
          .wishlist-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media(max-width: 600px) {
          .premium-wishlist {
            padding: 25px 15px 50px;
          }

          .wishlist-heading {
            align-items: flex-start;
            gap: 15px;
          }

          .wishlist-heading h1 {
            font-size: 27px;
          }

          .wishlist-grid {
            grid-template-columns: 1fr;
          }

          .wishlist-toolbar {
            align-items: flex-start;
            gap: 10px;
            flex-direction: column;
          }
        }
      `}</style>
    </main>
  );
}
