
import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Plus,
  Search,
  Pencil,
  X,
  Package,
  RefreshCw,
  Eye,
  EyeOff,
  Save,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./BooksEditor.css";

const API_URL = "https://reador-backend.onrender.com";

const emptyForm = {
  title: "",
  author: "",
  price: "",
  original_price: "",
  image: "",
  description: "",
  category: "",
  stock: 0,
  is_active: true,
};

export default function BooksEditor() {
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("reador_admin_token");

  async function loadBooks() {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/books/admin`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("reador_admin_token");
        localStorage.removeItem("reador_admin_user");
        navigate("/login", { replace: true });
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to load books.");
      }

      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBooks();
  }, []);

  const filteredBooks = useMemo(() => {
    const term = search.toLowerCase().trim();

    return books.filter((book) =>
      [book.title, book.author, book.category]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term))
    );
  }, [books, search]);

  const activeCount = books.filter(
    (book) => Number(book.is_active) === 1
  ).length;

  function updateField(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setError("");
    setShowForm(true);
  }

  function openEditForm(book) {
    setEditingId(book.id);
    setForm({
      title: book.title || "",
      author: book.author || "",
      price: book.price ?? "",
      original_price: book.original_price ?? "",
      image: book.image || "",
      description: book.description || "",
      category: book.category || "",
      stock: book.stock ?? 0,
      is_active: Number(book.is_active) === 1,
    });
    setMessage("");
    setError("");
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        ...form,
        price: Number(form.price),
        original_price:
          form.original_price === ""
            ? null
            : Number(form.original_price),
        stock: Number(form.stock),
      };

      const url = editingId
        ? `${API_URL}/api/books/${editingId}`
        : `${API_URL}/api/books`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("reador_admin_token");
        localStorage.removeItem("reador_admin_user");
        navigate("/login", { replace: true });
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Could not save book.");
      }

      setMessage(data.message || "Book saved successfully.");
      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadBooks();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function deactivateBook(book) {
    const confirmed = window.confirm(
      `Deactivate "${book.title}"? It will no longer appear in the customer Shop.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/books/${book.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("reador_admin_token");
        localStorage.removeItem("reador_admin_user");
        navigate("/login", { replace: true });
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Could not deactivate book.");
      }

      setMessage(data.message || "Book deactivated.");
      await loadBooks();
    } catch (err) {
      setError(err.message || "Could not deactivate book.");
    }
  }

  async function reactivateBook(book) {
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/books/${book.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ is_active: true }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not activate book.");
      }

      setMessage("Book activated successfully.");
      await loadBooks();
    } catch (err) {
      setError(err.message || "Could not activate book.");
    }
  }

  function discountPercentage(book) {
    const original = Number(book.original_price);
    const selling = Number(book.price);

    if (!original || original <= selling) return 0;

    return Math.round(((original - selling) / original) * 100);
  }

  return (
    <div className="books-editor">
      <header className="books-page-header">
        <div>
          <span className="books-eyebrow">STORE MANAGEMENT</span>
          <h1>Books & Catalogue</h1>
          <p>Manage your Reador book collection, prices and inventory.</p>
        </div>

        <button className="books-add-button" onClick={openAddForm}>
          <Plus size={18} />
          Add New Book
        </button>
      </header>

      <section className="books-stats">
        <div className="books-stat-card">
          <span>Total Books</span>
          <strong>{books.length}</strong>
          <BookOpen size={23} />
        </div>

        <div className="books-stat-card">
          <span>Active Books</span>
          <strong>{activeCount}</strong>
          <Eye size={23} />
        </div>

        <div className="books-stat-card">
          <span>Inactive Books</span>
          <strong>{books.length - activeCount}</strong>
          <EyeOff size={23} />
        </div>
      </section>

      {message && <div className="books-success">{message}</div>}
      {error && <div className="books-error">{error}</div>}

      <section className="books-catalogue">
        <div className="books-toolbar">
          <div>
            <h2>Book Catalogue</h2>
            <p>View and manage all books in your store.</p>
          </div>

          <div className="books-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search title, author or category..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <button
            className="books-refresh"
            onClick={loadBooks}
            title="Refresh books"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {loading ? (
          <div className="books-loading">Loading your books...</div>
        ) : filteredBooks.length === 0 ? (
          <div className="books-empty">
            <Package size={35} />
            <h3>No books found</h3>
            <p>Try another search or add a new book.</p>
          </div>
        ) : (
          <div className="books-table-wrap">
            <table className="books-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredBooks.map((book) => (
                  <tr key={book.id}>
                    <td>
                      <div className="books-book-cell">
                        <div className="books-cover-placeholder">
                          <BookOpen size={22} />
                        </div>
                        <div>
                          <strong>{book.title}</strong>
                          <span>{book.author || "Author not added"}</span>
                        </div>
                      </div>
                    </td>

                    <td>{book.category || "Uncategorized"}</td>

                    <td>
                      <strong>₹{Number(book.price).toFixed(2)}</strong>
                      {Number(book.original_price) > Number(book.price) && (
                        <>
                          <span className="books-original-price">
                            ₹{Number(book.original_price).toFixed(2)}
                          </span>
                          <span className="books-discount">
                            {discountPercentage(book)}% OFF
                          </span>
                        </>
                      )}
                    </td>

                    <td>{book.stock}</td>

                    <td>
                      <span
                        className={`books-status ${
                          Number(book.is_active) === 1
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        {Number(book.is_active) === 1
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="books-actions">
                        <button
                          className="books-edit-action"
                          onClick={() => openEditForm(book)}
                          title="Edit book"
                        >
                          <Pencil size={16} />
                        </button>

                        {Number(book.is_active) === 1 ? (
                          <button
                            className="books-deactivate-action"
                            onClick={() => deactivateBook(book)}
                            title="Deactivate book"
                          >
                            <EyeOff size={16} />
                          </button>
                        ) : (
                          <button
                            className="books-activate-action"
                            onClick={() => reactivateBook(book)}
                            title="Activate book"
                          >
                            <Eye size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && (
        <div className="books-modal-backdrop">
          <section className="books-modal">
            <div className="books-modal-header">
              <div>
                <span className="books-eyebrow">BOOK CATALOGUE</span>
                <h2>{editingId ? "Edit Book" : "Add New Book"}</h2>
              </div>

              <button
                type="button"
                className="books-close"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="books-form-grid">
                <label>
                  Book Title *
                  <input
                    name="title"
                    value={form.title}
                    onChange={updateField}
                    required
                  />
                </label>

                <label>
                  Author
                  <input
                    name="author"
                    value={form.author}
                    onChange={updateField}
                  />
                </label>

                <label>
                  Selling Price (₹) *
                  <input
                    type="number"
                    name="price"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={updateField}
                    required
                  />
                </label>

                <label>
                  Original Price (₹)
                  <input
                    type="number"
                    name="original_price"
                    min="0"
                    step="0.01"
                    value={form.original_price}
                    onChange={updateField}
                  />
                </label>

                <label>
                  Category
                  <input
                    name="category"
                    value={form.category}
                    onChange={updateField}
                    placeholder="e.g. Self Help"
                  />
                </label>

                <label>
                  Available Stock
                  <input
                    type="number"
                    name="stock"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={updateField}
                    required
                  />
                </label>

                <label className="books-full-field">
                  Cover Image Path
                  <input
                    name="image"
                    value={form.image}
                    onChange={updateField}
                    placeholder="/assets/book-cover.jpg"
                  />
                </label>

                <label className="books-full-field">
                  Description
                  <textarea
                    name="description"
                    rows="4"
                    value={form.description}
                    onChange={updateField}
                  />
                </label>

                <label className="books-active-toggle">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={updateField}
                  />
                  Make this book visible in the customer Shop
                </label>
              </div>

              {error && <div className="books-error">{error}</div>}

              <div className="books-form-actions">
                <button
                  type="button"
                  className="books-cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="books-save-button"
                  disabled={saving}
                >
                  <Save size={17} />
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Add Book"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
