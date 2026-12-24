import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Image,
  Save,
  Send,
  LoaderCircle,
  Monitor,
  CheckCircle,
  AlertCircle,
  Plus,
  Trash2,
} from "lucide-react";

import "./HomeEditor.css";

const API_URL = "http://localhost:5000";

const defaultPage = {
  slug: "home",
  title: "Home",
  description: "Welcome to Reador - Your world of books.",
  status: "draft",
  publishedAt: null,
  publishedContent: null,
  sections: [
    {
      sectionKey: "main-hero",
      sectionType: "hero",
      title: "Discover Your Next Great Read",
      subtitle: "Explore a world of knowledge and imagination.",
      description:
        "Find your next favourite book from our carefully selected collection.",
      image: "",
      buttonText: "Shop Now",
      buttonLink: "/shop",
      isVisible: true,
      displayOrder: 1,
      content: {},
    },
    {
      sectionKey: "categories",
      sectionType: "categories",
      title: "Explore by Category",
      subtitle: "FIND YOUR NEXT READ",
      description:
        "There's a book for every mood, moment and ambition.",
      image: "",
      buttonText: "View All Books",
      buttonLink: "/shop",
      isVisible: true,
      displayOrder: 2,
      content: {
        categories: [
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
        ],
      },
    },
    {
      sectionKey: "featured-books",
      sectionType: "featured-books",
      title: "Featured Books",
      subtitle: "Explore our collection",
      description: "Discover books selected for our readers.",
      image: "",
      buttonText: "View All Books",
      buttonLink: "/shop",
      isVisible: true,
      displayOrder: 3,
      content: {},
    },
    {
      sectionKey: "promotional-banner",
      sectionType: "banner",
      title: "Make time for the things that matter.",
      subtitle: "A WORLD BETWEEN THE PAGES",
      description:
        "One chapter at a time. One idea at a time. Let every book take you somewhere new.",
      image: "",
      buttonText: "Find your next book",
      buttonLink: "/shop",
      isVisible: true,
      displayOrder: 4,
      content: {},
    },
  ],
  seo: {
    metaTitle: "Reador | Your World of Books",
    metaDescription: "Discover your next favourite book at Reador.",
    metaKeywords: ["books", "online bookstore", "Reador"],
  },
};

export default function HomeEditor() {
  const navigate = useNavigate();

  const [page, setPage] = useState(defaultPage);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const [availableBooks, setAvailableBooks] = useState([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [booksError, setBooksError] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const token = localStorage.getItem("reador_admin_token");

  function showMessage(text, type = "success") {
    setMessage(text);
    setMessageType(type);
  }

  async function handleApiResponse(response) {
    let data;

    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem("reador_admin_token");
      localStorage.removeItem("reador_admin_user");
      navigate("/login", { replace: true });

      throw new Error(
        "Your Admin session has expired. Please log in again."
      );
    }

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Something went wrong. Please try again."
      );
    }

    return data;
  }

  // =========================================
  // NORMALIZE PAGE DATA
  // =========================================

  function normalizePage(pageData) {
    const receivedSections = Array.isArray(pageData.sections)
      ? pageData.sections
      : [];

    const normalizedSections = defaultPage.sections.map(
      (defaultSection) => {
        const existingSection = receivedSections.find(
          (section) =>
            section.sectionKey === defaultSection.sectionKey
        );

        if (!existingSection) {
          return {
            ...defaultSection,
            content: {
              ...defaultSection.content,
            },
          };
        }

        return {
          ...defaultSection,
          ...existingSection,
          content: {
            ...defaultSection.content,
            ...(existingSection.content || {}),
          },
        };
      }
    );

    const additionalSections = receivedSections.filter(
      (section) =>
        !defaultPage.sections.some(
          (defaultSection) =>
            defaultSection.sectionKey === section.sectionKey
        )
    );

    return {
      ...defaultPage,
      ...pageData,
      sections: [
        ...normalizedSections,
        ...additionalSections,
      ],
      seo: {
        ...defaultPage.seo,
        ...(pageData.seo || {}),
        metaKeywords: Array.isArray(pageData.seo?.metaKeywords)
          ? pageData.seo.metaKeywords
          : defaultPage.seo.metaKeywords,
      },
    };
  }

  // =========================================
  // LOAD HOMEPAGE CONTENT
  // =========================================

  useEffect(() => {
    let active = true;

    async function loadHomePage() {
      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/page-content/home`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 404) {
          if (active) {
            setPage(defaultPage);
            setHasUnsavedChanges(false);
          }
          return;
        }

        const data = await handleApiResponse(response);

        if (active && data.page) {
          setPage(normalizePage(data.page));
          setHasUnsavedChanges(false);
        }
      } catch (error) {
        if (active) {
          showMessage(error.message, "error");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadHomePage();

    return () => {
      active = false;
    };
  }, [token, navigate]);

  // =========================================
  // LOAD AVAILABLE BOOKS
  // =========================================

  useEffect(() => {
    let active = true;

    async function loadAvailableBooks() {
      try {
        setBooksLoading(true);
        setBooksError("");

        const response = await fetch(`${API_URL}/api/books`);

        if (!response.ok) {
          throw new Error("Unable to load books from the server.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error(
            "Unexpected books API response. Expected a list of books."
          );
        }

        if (active) {
          setAvailableBooks(data);
        }
      } catch (error) {
        if (active) {
          setBooksError(error.message || "Unable to load books.");
        }
      } finally {
        if (active) {
          setBooksLoading(false);
        }
      }
    }

    loadAvailableBooks();

    return () => {
      active = false;
    };
  }, []);

  // =========================================
  // UPDATE PAGE INFORMATION
  // =========================================

  function updatePage(field, value) {
    setPage((previous) => ({
      ...previous,
      [field]: value,
    }));

    setHasUnsavedChanges(true);
  }

  // =========================================
  // UPDATE HERO SECTION
  // =========================================

  function updateHero(field, value) {
    setPage((previous) => ({
      ...previous,
      sections: previous.sections.map((section) =>
        section.sectionKey === "main-hero"
          ? {
              ...section,
              [field]: value,
            }
          : section
      ),
    }));

    setHasUnsavedChanges(true);
  }

  // =========================================
  // UPDATE ANY SECTION
  // =========================================

  function updateSection(sectionKey, field, value) {
    setPage((previous) => ({
      ...previous,
      sections: previous.sections.map((section) =>
        section.sectionKey === sectionKey
          ? {
              ...section,
              [field]: value,
            }
          : section
      ),
    }));

    setHasUnsavedChanges(true);
  }

  // =========================================
  // UPDATE CATEGORY
  // =========================================

  function updateCategory(categoryId, field, value) {
    setPage((previous) => ({
      ...previous,
      sections: previous.sections.map((section) => {
        if (section.sectionKey !== "categories") {
          return section;
        }

        return {
          ...section,
          content: {
            ...(section.content || {}),
            categories: (
              section.content?.categories || []
            ).map((category) =>
              category.id === categoryId
                ? {
                    ...category,
                    [field]: value,
                  }
                : category
            ),
          },
        };
      }),
    }));

    setHasUnsavedChanges(true);
  }

  // =========================================
  // ADD CATEGORY
  // =========================================

  function addCategory() {
    const currentCategories =
      categoriesSection.content?.categories || [];

    const newCategory = {
      id: `category-${Date.now()}`,
      name: "New Category",
      subtitle: "",
      description: "",
      isVisible: true,
      displayOrder: currentCategories.length + 1,
    };

    updateSection("categories", "content", {
      ...(categoriesSection.content || {}),
      categories: [
        ...currentCategories,
        newCategory,
      ],
    });

    showMessage("New category added.", "success");
  }

  // =========================================
  // DELETE CATEGORY
  // =========================================

  function deleteCategory(categoryId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    const currentCategories =
      categoriesSection.content?.categories || [];

    updateSection("categories", "content", {
      ...(categoriesSection.content || {}),
      categories: currentCategories.filter(
        (category) => category.id !== categoryId
      ),
    });

    showMessage("Category deleted.", "success");
  }

  // =========================================
  // GET HERO SECTION
  // =========================================

  const hero =
    page.sections.find(
      (section) => section.sectionKey === "main-hero"
    ) || defaultPage.sections[0];

  // =========================================
  // GET CATEGORIES SECTION
  // =========================================

  const categoriesSection =
    page.sections.find(
      (section) => section.sectionKey === "categories"
    ) || defaultPage.sections[1];

  const categories = [
    ...(categoriesSection.content?.categories || []),
  ].sort(
    (a, b) =>
      Number(a.displayOrder || 0) -
      Number(b.displayOrder || 0)
  );

  // =========================================
  // GET FEATURED BOOKS SECTION
  // =========================================

  const featuredBooks =
    page.sections.find(
      (section) => section.sectionKey === "featured-books"
    ) || defaultPage.sections[2];

  const selectedFeaturedBookIds = Array.isArray(
    featuredBooks.content?.bookIds
  )
    ? featuredBooks.content.bookIds.map(String)
    : [];

  const selectedFeaturedBooks = selectedFeaturedBookIds
    .map((bookId) =>
      availableBooks.find((book) => String(book.id) === bookId)
    )
    .filter(Boolean);

  // =========================================
  // GET PROMOTIONAL BANNER SECTION
  // =========================================

  const promotionalBanner =
    page.sections.find(
      (section) => section.sectionKey === "promotional-banner"
    ) || defaultPage.sections[3];

  // =========================================
  // SELECT / DESELECT FEATURED BOOK
  // =========================================

  function toggleFeaturedBook(bookId) {
    const id = String(bookId);
    const currentIds = selectedFeaturedBookIds;

    const nextIds = currentIds.includes(id)
      ? currentIds.filter((currentId) => currentId !== id)
      : [...currentIds, id];

    updateSection("featured-books", "content", {
      ...(featuredBooks.content || {}),
      bookIds: nextIds,
    });
  }

  // =========================================
  // GET DRAFT PAYLOAD
  // =========================================

  function getDraftPayload() {
    return {
      slug: "home",
      title: "Home",
      description: page.description || "",
      sections: page.sections,
      seo: page.seo,
    };
  }

  // =========================================
  // SAVE DRAFT
  // =========================================

  async function saveDraft() {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/page-content/home`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(getDraftPayload()),
        }
      );

      const data = await handleApiResponse(response);

      if (data.page) {
        setPage(normalizePage(data.page));
      }

      setHasUnsavedChanges(false);

      showMessage(
        "Homepage draft saved successfully! Your published website has not been changed.",
        "success"
      );
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setSaving(false);
    }
  }

  // =========================================
  // PUBLISH HOMEPAGE
  // =========================================

  async function publishHomePage() {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to publish the latest homepage content? This will update the public Reador website."
    );

    if (!confirmed) return;

    setPublishing(true);
    setMessage("");

    try {
      const saveResponse = await fetch(
        `${API_URL}/api/page-content/home`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(getDraftPayload()),
        }
      );

      const saveData = await handleApiResponse(saveResponse);

      if (saveData.page) {
        setPage(normalizePage(saveData.page));
      }

      const publishResponse = await fetch(
        `${API_URL}/api/page-content/home/publish`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const publishData = await handleApiResponse(
        publishResponse
      );

      if (publishData.page) {
        setPage(normalizePage(publishData.page));
      }

      setHasUnsavedChanges(false);

      showMessage(
        "Homepage published successfully!",
        "success"
      );
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setPublishing(false);
    }
  }

  // =========================================
  // PAGE PUBLISH STATUS
  // =========================================

  const pageIsPublished = page.status === "published";

  function getComparableContent(content) {
    return {
      title: content?.title || "",
      description: content?.description || "",
      sections: (content?.sections || []).map((section) => ({
        sectionKey: section.sectionKey || "",
        sectionType: section.sectionType || "",
        title: section.title || "",
        subtitle: section.subtitle || "",
        description: section.description || "",
        image: section.image || "",
        buttonText: section.buttonText || "",
        buttonLink: section.buttonLink || "",
        isVisible: section.isVisible !== false,
        displayOrder: section.displayOrder || 0,
        content: section.content || {},
      })),
      seo: {
        metaTitle: content?.seo?.metaTitle || "",
        metaDescription: content?.seo?.metaDescription || "",
        metaKeywords: content?.seo?.metaKeywords || [],
      },
    };
  }

  const publishedVersion = page.publishedContent;

  const hasUnpublishedChanges =
    pageIsPublished &&
    publishedVersion &&
    JSON.stringify(getComparableContent(page)) !==
      JSON.stringify(getComparableContent(publishedVersion));

  const statusLabel = !pageIsPublished
    ? "Draft"
    : hasUnpublishedChanges
      ? "Unpublished Changes"
      : "Published";

  const statusClass =
    statusLabel === "Published" ? "published" : "draft";

  // =========================================
  // LOADING SCREEN
  // =========================================

  if (loading) {
    return (
      <div className="editor-loading">
        <LoaderCircle className="spin" size={28} />
        <p>Loading homepage editor...</p>
      </div>
    );
  }

  // =========================================
  // HOMEPAGE EDITOR UI
  // =========================================

  return (
    <div className="home-editor-page">

      {/* TOP HEADER */}

      <header className="editor-header">
        <div className="editor-heading">
          <button
            type="button"
            className="editor-back-button"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft size={18} />
            Dashboard
          </button>

          <span className="editor-eyebrow">
            WEBSITE CONTENT MANAGEMENT
          </span>

          <h1>Home Page Editor</h1>

          <p>
            Manage the content displayed on your Reador homepage.
          </p>
        </div>

        <div className="editor-actions">
          <span className={`editor-status ${statusClass}`}>
            {statusLabel}
          </span>

          <button
            type="button"
            className="editor-save-button"
            onClick={saveDraft}
            disabled={saving || publishing}
          >
            {saving ? (
              <LoaderCircle size={17} className="spin" />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Saving..." : "Save Draft"}
          </button>

          <button
            type="button"
            className="editor-publish-button"
            onClick={publishHomePage}
            disabled={saving || publishing}
          >
            {publishing ? (
              <LoaderCircle size={17} className="spin" />
            ) : (
              <Send size={17} />
            )}
            {publishing ? "Publishing..." : "Publish"}
          </button>
        </div>
      </header>

      {/* SUCCESS OR ERROR MESSAGE */}

      {message && (
        <div className={`editor-message ${messageType}`}>
          {messageType === "success" ? (
            <CheckCircle size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          {message}
        </div>
      )}

      {/* EDITOR CONTENT */}

      <div className="editor-content">

        {/* LEFT SIDE - EDITING */}

        <div className="editor-main">

          {/* PAGE INFORMATION */}

          <section className="editor-card">
            <div className="editor-card-heading">
              <div>
                <span>01</span>
                <h2>Page Information</h2>
              </div>
            </div>

            <label>Page Name</label>
            <input
              type="text"
              value={page.title}
              disabled
            />

            <label>Page Description</label>
            <textarea
              rows={3}
              value={page.description}
              onChange={(e) =>
                updatePage("description", e.target.value)
              }
              placeholder="Enter homepage description"
            />
          </section>

          {/* HERO SECTION */}

          <section className="editor-card">
            <div className="editor-card-heading">
              <div>
                <span>02</span>
                <h2>Homepage Hero Banner</h2>
              </div>

              <label className="visibility-control">
                <input
                  type="checkbox"
                  checked={hero.isVisible !== false}
                  onChange={(e) =>
                    updateHero("isVisible", e.target.checked)
                  }
                />

                {hero.isVisible !== false ? (
                  <Eye size={16} />
                ) : (
                  <EyeOff size={16} />
                )}
                Visible
              </label>
            </div>

            <label>Banner Heading</label>
            <input
              type="text"
              value={hero.title || ""}
              onChange={(e) =>
                updateHero("title", e.target.value)
              }
              placeholder="Enter banner heading"
            />

            <label>Banner Subtitle</label>
            <input
              type="text"
              value={hero.subtitle || ""}
              onChange={(e) =>
                updateHero("subtitle", e.target.value)
              }
              placeholder="Enter banner subtitle"
            />

            <label>Banner Description</label>
            <textarea
              rows={4}
              value={hero.description || ""}
              onChange={(e) =>
                updateHero("description", e.target.value)
              }
              placeholder="Enter banner description"
            />

            <label>Banner Image URL</label>

            <div className="editor-input-icon">
              <Image size={18} />
              <input
                type="url"
                value={hero.image || ""}
                onChange={(e) =>
                  updateHero("image", e.target.value)
                }
                placeholder="Paste your banner image URL"
              />
            </div>

            <p className="editor-help">
              Enter a publicly accessible image URL. Direct file
              uploading will be added separately.
            </p>

            <div className="editor-two-columns">
              <div>
                <label>Button Text</label>
                <input
                  type="text"
                  value={hero.buttonText || ""}
                  onChange={(e) =>
                    updateHero("buttonText", e.target.value)
                  }
                  placeholder="Shop Now"
                />
              </div>

              <div>
                <label>Button Link</label>
                <input
                  type="text"
                  value={hero.buttonLink || ""}
                  onChange={(e) =>
                    updateHero("buttonLink", e.target.value)
                  }
                  placeholder="/shop"
                />
              </div>
            </div>
          </section>

          {/* CATEGORIES SECTION */}

          <section className="editor-card">
            <div className="editor-card-heading">
              <div>
                <span>03</span>
                <h2>Homepage Categories</h2>
              </div>

              <label className="visibility-control">
                <input
                  type="checkbox"
                  checked={categoriesSection.isVisible !== false}
                  onChange={(e) =>
                    updateSection(
                      "categories",
                      "isVisible",
                      e.target.checked
                    )
                  }
                />

                {categoriesSection.isVisible !== false ? (
                  <Eye size={16} />
                ) : (
                  <EyeOff size={16} />
                )}
                Visible
              </label>
            </div>

            <label>Section Heading</label>
            <input
              type="text"
              value={categoriesSection.title || ""}
              onChange={(e) =>
                updateSection(
                  "categories",
                  "title",
                  e.target.value
                )
              }
              placeholder="Explore by Category"
            />

            <label>Section Subtitle</label>
            <input
              type="text"
              value={categoriesSection.subtitle || ""}
              onChange={(e) =>
                updateSection(
                  "categories",
                  "subtitle",
                  e.target.value
                )
              }
              placeholder="FIND YOUR NEXT READ"
            />

            <label>Section Description</label>
            <textarea
              rows={3}
              value={categoriesSection.description || ""}
              onChange={(e) =>
                updateSection(
                  "categories",
                  "description",
                  e.target.value
                )
              }
              placeholder="Enter category section description"
            />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
                margin: "24px 0 16px",
                flexWrap: "wrap",
              }}
            >
              <h3 style={{ margin: 0 }}>
                Manage Categories ({categories.length})
              </h3>

              <button
                type="button"
                className="editor-save-button"
                onClick={addCategory}
              >
                <Plus size={17} />
                Add Category
              </button>
            </div>

            {categories.length === 0 && (
              <p className="editor-help">
                No categories added yet. Click Add Category to
                create your first category.
              </p>
            )}

            {categories.map((category, index) => (
              <div
                key={category.id || index}
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  padding: "18px",
                  marginBottom: "16px",
                  background: "#fafafa",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "16px",
                    flexWrap: "wrap",
                  }}
                >
                  <strong>Category {index + 1}</strong>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "14px",
                    }}
                  >
                    <label className="visibility-control">
                      <input
                        type="checkbox"
                        checked={category.isVisible !== false}
                        onChange={(e) =>
                          updateCategory(
                            category.id,
                            "isVisible",
                            e.target.checked
                          )
                        }
                      />

                      {category.isVisible !== false ? (
                        <Eye size={16} />
                      ) : (
                        <EyeOff size={16} />
                      )}
                      Visible
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        deleteCategory(category.id)
                      }
                      title="Delete category"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        border: "1px solid #fecaca",
                        background: "#fff1f2",
                        color: "#dc2626",
                        padding: "8px 12px",
                        borderRadius: "8px",
                        cursor: "pointer",
                      }}
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>

                <label>Category Name</label>
                <input
                  type="text"
                  value={category.name || ""}
                  onChange={(e) =>
                    updateCategory(
                      category.id,
                      "name",
                      e.target.value
                    )
                  }
                  placeholder="Enter category name"
                />

                <label>Category Subtitle</label>
                <input
                  type="text"
                  value={category.subtitle || ""}
                  onChange={(e) =>
                    updateCategory(
                      category.id,
                      "subtitle",
                      e.target.value
                    )
                  }
                  placeholder="Enter category subtitle"
                />

                <label>Category Description</label>
                <textarea
                  rows={2}
                  value={category.description || ""}
                  onChange={(e) =>
                    updateCategory(
                      category.id,
                      "description",
                      e.target.value
                    )
                  }
                  placeholder="Enter category description"
                />

                <label>Display Order</label>
                <input
                  type="number"
                  min="1"
                  value={category.displayOrder ?? index + 1}
                  onChange={(e) =>
                    updateCategory(
                      category.id,
                      "displayOrder",
                      Number(e.target.value)
                    )
                  }
                />
              </div>
            ))}

            <label>View All Button Text</label>
            <input
              type="text"
              value={categoriesSection.buttonText || ""}
              onChange={(e) =>
                updateSection(
                  "categories",
                  "buttonText",
                  e.target.value
                )
              }
              placeholder="View All Books"
            />

            <label>View All Button Link</label>
            <input
              type="text"
              value={categoriesSection.buttonLink || ""}
              onChange={(e) =>
                updateSection(
                  "categories",
                  "buttonLink",
                  e.target.value
                )
              }
              placeholder="/shop"
            />
          </section>

          {/* FEATURED BOOKS SECTION */}

          <section className="editor-card">
            <div className="editor-card-heading">
              <div>
                <span>04</span>
                <h2>Featured Books Section</h2>
              </div>

              <label className="visibility-control">
                <input
                  type="checkbox"
                  checked={featuredBooks.isVisible !== false}
                  onChange={(e) =>
                    updateSection(
                      "featured-books",
                      "isVisible",
                      e.target.checked
                    )
                  }
                />

                {featuredBooks.isVisible !== false ? (
                  <Eye size={16} />
                ) : (
                  <EyeOff size={16} />
                )}
                Visible
              </label>
            </div>

            <label>Section Heading</label>
            <input
              type="text"
              value={featuredBooks.title || ""}
              onChange={(e) =>
                updateSection(
                  "featured-books",
                  "title",
                  e.target.value
                )
              }
              placeholder="Featured Books"
            />

            <label>Section Subtitle</label>
            <input
              type="text"
              value={featuredBooks.subtitle || ""}
              onChange={(e) =>
                updateSection(
                  "featured-books",
                  "subtitle",
                  e.target.value
                )
              }
              placeholder="Explore our collection"
            />

            <label>Button Text</label>
            <input
              type="text"
              value={featuredBooks.buttonText || ""}
              onChange={(e) =>
                updateSection(
                  "featured-books",
                  "buttonText",
                  e.target.value
                )
              }
              placeholder="View All Books"
            />

            <label>Button Link</label>
            <input
              type="text"
              value={featuredBooks.buttonLink || ""}
              onChange={(e) =>
                updateSection(
                  "featured-books",
                  "buttonLink",
                  e.target.value
                )
              }
              placeholder="/shop"
            />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
                margin: "24px 0 12px",
                flexWrap: "wrap",
              }}
            >
              <h3 style={{ margin: 0 }}>
                Select Featured Books ({selectedFeaturedBookIds.length})
              </h3>
            </div>

            <p className="editor-help">
              Choose the books you want to feature on the homepage.
              Your selection is saved with the homepage draft.
            </p>

            {booksLoading && (
              <p className="editor-help">
                <LoaderCircle
                  size={15}
                  className="spin"
                  style={{
                    verticalAlign: "middle",
                    marginRight: "6px",
                  }}
                />
                Loading books from your store...
              </p>
            )}

            {!booksLoading && booksError && (
              <div className="editor-message error">
                <AlertCircle size={18} />
                {booksError}
              </div>
            )}

            {!booksLoading &&
              !booksError &&
              availableBooks.length === 0 && (
                <p className="editor-help">
                  No books were found. Check that your backend is running
                  and the /api/books endpoint is available.
                </p>
              )}

            {!booksLoading &&
              !booksError &&
              availableBooks.length > 0 && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: "12px",
                    marginTop: "14px",
                  }}
                >
                  {availableBooks.map((book) => {
                    const isSelected =
                      selectedFeaturedBookIds.includes(
                        String(book.id)
                      );

                    return (
                      <label
                        key={book.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          padding: "12px",
                          border: isSelected
                            ? "1px solid #9b7653"
                            : "1px solid #e5e7eb",
                          borderRadius: "10px",
                          background: isSelected
                            ? "#fbf7f2"
                            : "#fff",
                          cursor: "pointer",
                          minWidth: 0,
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() =>
                            toggleFeaturedBook(book.id)
                          }
                          style={{ flexShrink: 0 }}
                        />

                        {book.image ? (
                          <img
                            src={book.image}
                            alt={book.title || "Book cover"}
                            style={{
                              width: "48px",
                              height: "64px",
                              objectFit: "cover",
                              borderRadius: "5px",
                              flexShrink: 0,
                            }}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: "48px",
                              height: "64px",
                              borderRadius: "5px",
                              background: "#f1f1f1",
                              display: "grid",
                              placeItems: "center",
                              color: "#777",
                              fontSize: "10px",
                              flexShrink: 0,
                            }}
                          >
                            No image
                          </div>
                        )}

                        <span style={{ minWidth: 0 }}>
                          <strong
                            style={{
                              display: "block",
                              fontSize: "13px",
                              lineHeight: 1.4,
                            }}
                          >
                            {book.title || "Untitled book"}
                          </strong>

                          <span
                            style={{
                              display: "block",
                              fontSize: "11px",
                              color: "#777",
                              marginTop: "4px",
                            }}
                          >
                            {book.author || "Unknown author"}
                          </span>

                          <span
                            style={{
                              display: "block",
                              fontSize: "12px",
                              marginTop: "4px",
                            }}
                          >
                            ₹{Number(book.price || 0).toFixed(2)}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
          </section>

          {/* PROMOTIONAL BANNER SECTION */}

          <section className="editor-card">
            <div className="editor-card-heading">
              <div>
                <span>05</span>
                <h2>Promotional Banner</h2>
              </div>

              <label className="visibility-control">
                <input
                  type="checkbox"
                  checked={promotionalBanner.isVisible !== false}
                  onChange={(e) =>
                    updateSection(
                      "promotional-banner",
                      "isVisible",
                      e.target.checked
                    )
                  }
                />

                {promotionalBanner.isVisible !== false ? (
                  <Eye size={16} />
                ) : (
                  <EyeOff size={16} />
                )}
                Visible
              </label>
            </div>

            <label>Small Banner Label</label>
            <input
              type="text"
              value={promotionalBanner.subtitle || ""}
              onChange={(e) =>
                updateSection(
                  "promotional-banner",
                  "subtitle",
                  e.target.value
                )
              }
              placeholder="A WORLD BETWEEN THE PAGES"
            />

            <label>Banner Heading</label>
            <textarea
              rows={2}
              value={promotionalBanner.title || ""}
              onChange={(e) =>
                updateSection(
                  "promotional-banner",
                  "title",
                  e.target.value
                )
              }
              placeholder="Make time for the things that matter."
            />

            <label>Banner Description</label>
            <textarea
              rows={3}
              value={promotionalBanner.description || ""}
              onChange={(e) =>
                updateSection(
                  "promotional-banner",
                  "description",
                  e.target.value
                )
              }
              placeholder="Enter promotional banner description"
            />

            <div className="editor-two-columns">
              <div>
                <label>Button Text</label>
                <input
                  type="text"
                  value={promotionalBanner.buttonText || ""}
                  onChange={(e) =>
                    updateSection(
                      "promotional-banner",
                      "buttonText",
                      e.target.value
                    )
                  }
                  placeholder="Find your next book"
                />
              </div>

              <div>
                <label>Button Link</label>
                <input
                  type="text"
                  value={promotionalBanner.buttonLink || ""}
                  onChange={(e) =>
                    updateSection(
                      "promotional-banner",
                      "buttonLink",
                      e.target.value
                    )
                  }
                  placeholder="/shop"
                />
              </div>
            </div>

            <p className="editor-help">
              Changes appear on the customer homepage only after you save
              and publish the homepage.
            </p>
          </section>

          {/* SEO SECTION */}

          <section className="editor-card">
            <div className="editor-card-heading">
              <div>
                <span>06</span>
                <h2>SEO Settings</h2>
              </div>
            </div>

            <label>Meta Title</label>
            <input
              type="text"
              value={page.seo.metaTitle || ""}
              onChange={(e) =>
                updatePage("seo", {
                  ...page.seo,
                  metaTitle: e.target.value,
                })
              }
              placeholder="Enter SEO title"
            />

            <label>Meta Description</label>
            <textarea
              rows={3}
              value={page.seo.metaDescription || ""}
              onChange={(e) =>
                updatePage("seo", {
                  ...page.seo,
                  metaDescription: e.target.value,
                })
              }
              placeholder="Enter SEO description"
            />

            <label>Meta Keywords</label>
            <input
              type="text"
              value={(page.seo.metaKeywords || []).join(", ")}
              onChange={(e) =>
                updatePage("seo", {
                  ...page.seo,
                  metaKeywords: e.target.value
                    .split(",")
                    .map((word) => word.trim())
                    .filter(Boolean),
                })
              }
              placeholder="books, bookstore, Reador"
            />
          </section>
        </div>

        {/* RIGHT SIDE - PREVIEW */}

        <aside className="editor-preview">
          <div className="preview-heading">
            <Monitor size={18} />
            <h3>Content Preview</h3>
          </div>

          <div className="preview-browser">
            <div className="preview-browser-top">
              <span />
              <span />
              <span />
            </div>

            <div className="preview-brand">
              READOR
            </div>

            {/* HERO PREVIEW */}

            {hero.isVisible !== false && (
              <div className="preview-hero">
                {hero.image && (
                  <img
                    src={hero.image}
                    alt="Homepage banner preview"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                )}

                <div className="preview-hero-content">
                  <h2>{hero.title}</h2>
                  <h4>{hero.subtitle}</h4>
                  <p>{hero.description}</p>

                  <span className="preview-button">
                    {hero.buttonText}
                  </span>
                </div>
              </div>
            )}

            {/* CATEGORIES PREVIEW */}

            {categoriesSection.isVisible !== false && (
              <div
                style={{
                  padding: "20px 14px",
                  background: "#fff",
                }}
              >
                <h3 style={{ marginBottom: "6px" }}>
                  {categoriesSection.title}
                </h3>

                <p
                  style={{
                    fontSize: "10px",
                    marginBottom: "12px",
                  }}
                >
                  {categoriesSection.subtitle}
                </p>

                <p
                  style={{
                    fontSize: "11px",
                    marginBottom: "14px",
                  }}
                >
                  {categoriesSection.description}
                </p>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "8px",
                  }}
                >
                  {categories
                    .filter(
                      (category) => category.isVisible !== false
                    )
                    .map((category) => (
                      <div
                        key={category.id}
                        style={{
                          border: "1px solid #e5e7eb",
                          borderRadius: "8px",
                          padding: "10px",
                          minWidth: 0,
                        }}
                      >
                        <strong
                          style={{
                            display: "block",
                            fontSize: "11px",
                          }}
                        >
                          {category.name}
                        </strong>

                        <span
                          style={{
                            display: "block",
                            fontSize: "9px",
                            marginTop: "4px",
                          }}
                        >
                          {category.subtitle}
                        </span>
                      </div>
                    ))}
                </div>

                <span
                  className="preview-button"
                  style={{
                    display: "inline-block",
                    marginTop: "12px",
                  }}
                >
                  {categoriesSection.buttonText}
                </span>
              </div>
            )}

            {/* FEATURED BOOKS PREVIEW */}

            {featuredBooks.isVisible !== false && (
              <div className="preview-featured">
                <h3>{featuredBooks.title}</h3>
                <p>{featuredBooks.subtitle}</p>

                {selectedFeaturedBooks.length > 0 ? (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(2, minmax(0, 1fr))",
                      gap: "10px",
                      margin: "12px 0",
                    }}
                  >
                    {selectedFeaturedBooks.map((book) => (
                      <div
                        key={book.id}
                        style={{
                          minWidth: 0,
                          padding: "8px",
                          border: "1px solid #e5e7eb",
                          borderRadius: "7px",
                          background: "#fff",
                        }}
                      >
                        {book.image && (
                          <img
                            src={book.image}
                            alt={book.title || "Book cover"}
                            style={{
                              width: "100%",
                              height: "90px",
                              objectFit: "contain",
                              marginBottom: "6px",
                            }}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        )}

                        <strong
                          style={{
                            display: "block",
                            fontSize: "10px",
                            lineHeight: 1.4,
                          }}
                        >
                          {book.title}
                        </strong>

                        <span style={{ fontSize: "9px" }}>
                          ₹{Number(book.price || 0).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p
                    style={{
                      fontSize: "10px",
                      margin: "12px 0",
                    }}
                  >
                    No featured books selected yet.
                  </p>
                )}

                <span>{featuredBooks.buttonText}</span>
              </div>
            )}

            {/* PROMOTIONAL BANNER PREVIEW */}

            {promotionalBanner.isVisible !== false && (
              <div
                style={{
                  margin: "14px",
                  padding: "20px 14px",
                  borderRadius: "10px",
                  background: "#f5eee6",
                  color: "#3b3028",
                }}
              >
                <span
                  style={{
                    display: "block",
                    fontSize: "9px",
                    letterSpacing: "1.2px",
                    marginBottom: "10px",
                  }}
                >
                  {promotionalBanner.subtitle}
                </span>

                <h3
                  style={{
                    fontSize: "17px",
                    lineHeight: 1.35,
                    margin: "0 0 10px",
                  }}
                >
                  {promotionalBanner.title}
                </h3>

                <p
                  style={{
                    fontSize: "10px",
                    lineHeight: 1.6,
                    margin: "0 0 14px",
                  }}
                >
                  {promotionalBanner.description}
                </p>

                <span className="preview-button">
                  {promotionalBanner.buttonText}
                </span>
              </div>
            )}
          </div>

          <div className="preview-note">
            <Eye size={16} />
            Preview of your current editor content.
            It does not represent the published website yet.
          </div>

          <div className="preview-note">
            <CheckCircle size={16} />

            {pageIsPublished
              ? "A published version is available separately."
              : "This homepage has not been published yet."}
          </div>
        </aside>
      </div>

      {/* BOTTOM ACTIONS */}

      <footer className="editor-footer">
        <button
          type="button"
          className="editor-save-button"
          onClick={saveDraft}
          disabled={saving || publishing}
        >
          {saving ? (
            <LoaderCircle size={17} className="spin" />
          ) : (
            <Save size={17} />
          )}

          {saving ? "Saving..." : "Save Draft"}
        </button>

        <button
          type="button"
          className="editor-publish-button"
          onClick={publishHomePage}
          disabled={saving || publishing}
        >
          {publishing ? (
            <LoaderCircle size={17} className="spin" />
          ) : (
            <Send size={17} />
          )}

          {publishing
            ? "Publishing..."
            : "Publish Homepage"}
        </button>
      </footer>
    </div>
  );
}