
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const StoreContext = createContext(null);

// ===============================
// NORMALIZE BOOK IMAGE PATHS
// ===============================
const normalizeBook = (book) => {
  if (!book) return book;

  let image =
    book.image ||
    book.image_url ||
    book.cover_image ||
    "";

  // Keep external images unchanged
  if (image && !/^(https?:|data:|blob:)/i.test(image)) {
    image = image
      .replace(/^\.\/+/, "")
      .replace(/^\/+/, "")
      .replace(/^public\//, "");

    if (image.startsWith("assets/")) {
      // Already inside assets
    } else if (image.startsWith("icons/")) {
      image = `assets/${image}`;
    } else if (image.includes("/")) {
      image = `assets/${image}`;
    } else {
      image = `assets/icons/${image}`;
    }

    image = `/${image}`;
  }

  return {
    ...book,
    image,
  };
};

// ===============================
// LOAD SAVED DATA
// ===============================
const getStoredBooks = (key) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key)) || [];

    return Array.isArray(saved)
      ? saved.map(normalizeBook)
      : [];
  } catch {
    return [];
  }
};

// ===============================
// TOAST NOTIFICATION
// ===============================
function ToastNotification({ toast }) {
  if (!toast) return null;

  return (
    <div
      key={toast.id}
      className={`reador-toast ${toast.type}`}
    >
      <span className="reador-toast-icon">
        {toast.type === "success" ? "✓" : "♡"}
      </span>

      <span className="reador-toast-message">
        {toast.message}
      </span>
    </div>
  );
}

// ===============================
// STORE PROVIDER
// ===============================
export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() =>
    getStoredBooks("reador_cart")
  );

  const [wishlist, setWishlist] = useState(() =>
    getStoredBooks("reador_wishlist")
  );

  const [toast, setToast] = useState(null);

  // ===============================
  // SHOW NOTIFICATION
  // ===============================
  const showToast = (message, type = "success") => {
    setToast({
      message,
      type,
      id: Date.now(),
    });
  };

  // Automatically hide notification
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 2500);

    return () => clearTimeout(timer);
  }, [toast]);

  // ===============================
  // SAVE CART
  // ===============================
  useEffect(() => {
    localStorage.setItem(
      "reador_cart",
      JSON.stringify(cart)
    );
  }, [cart]);

  // ===============================
  // SAVE WISHLIST
  // ===============================
  useEffect(() => {
    localStorage.setItem(
      "reador_wishlist",
      JSON.stringify(wishlist)
    );
  }, [wishlist]);

  // ===============================
  // ADD TO CART WITH STOCK VALIDATION
  // ===============================
  const addToCart = (book) => {
    const updatedBook = normalizeBook(book);
    const availableStock = Number(updatedBook.stock ?? 0);

    const currentQuantity = cart.filter(
      (item) =>
        String(item.id) === String(updatedBook.id)
    ).length;

    if (availableStock <= 0) {
      showToast(
        "This book is currently out of stock.",
        "info"
      );
      return;
    }

    if (currentQuantity >= availableStock) {
      showToast(
        `Only ${availableStock} copies are available.`,
        "info"
      );
      return;
    }

    setCart((previous) => [
      ...previous,
      updatedBook,
    ]);

    showToast(
      `${updatedBook.title || updatedBook.book_title || "Book"} added to cart!`,
      "success"
    );
  };

  // ===============================
  // REMOVE FROM CART
  // ===============================
  const removeFromCart = (bookId) => {
    setCart((previous) =>
      previous.filter(
        (book) => String(book.id) !== String(bookId)
      )
    );

    showToast("Item removed from cart", "info");
  };

  // ===============================
  // DECREASE CART QUANTITY
  // ===============================
  const decrementCartItem = (bookId) => {
    setCart((previous) => {
      const index = previous.findIndex(
        (book) => String(book.id) === String(bookId)
      );

      if (index === -1) return previous;

      return previous.filter(
        (_, i) => i !== index
      );
    });
  };

  // ===============================
  // ADD TO WISHLIST
  // ===============================
  const addToWishlist = (book) => {
    const updatedBook = normalizeBook(book);

    const alreadyExists = wishlist.some(
      (item) => String(item.id) === String(updatedBook.id)
    );

    if (alreadyExists) {
      showToast(
        "This book is already in your wishlist!",
        "info"
      );
      return;
    }

    setWishlist((previous) => [
      ...previous,
      updatedBook,
    ]);

    showToast(
      `${updatedBook.title || updatedBook.book_title || "Book"} added to wishlist!`,
      "success"
    );
  };

  // ===============================
  // REMOVE FROM WISHLIST
  // ===============================
  const removeFromWishlist = (bookId) => {
    setWishlist((previous) =>
      previous.filter(
        (book) => String(book.id) !== String(bookId)
      )
    );

    showToast("Item removed from wishlist", "info");
  };

  // ===============================
  // CLEAR CART
  // ===============================
  const clearCart = () => {
    setCart([]);
    showToast("Cart cleared", "info");
  };

  // ===============================
  // PROVIDER
  // ===============================
  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        removeFromCart,
        decrementCartItem,
        addToWishlist,
        removeFromWishlist,
        clearCart,
        showToast,
      }}
    >
      {children}

      <ToastNotification toast={toast} />
    </StoreContext.Provider>
  );
}

// ===============================
// CUSTOM STORE HOOK
// ===============================
export function useStore() {
  return useContext(StoreContext);
}
