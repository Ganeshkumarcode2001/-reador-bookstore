
import React, { useState } from "react";
import { Link } from "react-router-dom";
import blogData from "../data/blogData";
import "./Blog.css";

const categories = [
  "All Articles",
  "Personal Development",
  "Finance",
  "Productivity",
  "Lifestyle & Wellbeing",
  "Fiction & Inspiration"
];

function Blog() {
  const [visibleCount, setVisibleCount] = useState(6);
  const [activeCategory, setActiveCategory] = useState("All Articles");

  const filteredArticles =
    activeCategory === "All Articles"
      ? blogData
      : blogData.filter((article) => {
          if (activeCategory === "Personal Development") {
            return (
              article.category === "Personal Development" ||
              article.category === "Mindset & Personal Growth"
            );
          }

          if (activeCategory === "Lifestyle & Wellbeing") {
            return article.category === "Lifestyle & Wellbeing";
          }

          if (activeCategory === "Fiction & Inspiration") {
            return article.category === "Fiction & Inspiration";
          }

          return article.category === activeCategory;
        });

  const visibleArticles = filteredArticles.slice(0, visibleCount);

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setVisibleCount(6);
  };

  const getArticleImage = (article) => {
    return article.sections?.find((section) => section.image)?.image ||
      article.image;
  };

  const handleImageError = (event) => {
    event.currentTarget.style.display = "none";
  };

  const featuredArticle = blogData[0];

  return (
    <main className="reador-blog-page">

      {/* HERO */}
      <section className="reador-blog-hero">
        <div className="reador-blog-hero-content">
          <span className="reador-blog-eyebrow">
            THE READOR JOURNAL
          </span>

          <h1>
            Book Insights
            <br />
            for <em>Curious Minds.</em>
          </h1>

          <p>
            Thoughtful articles, reading guides and timeless lessons
            from books that inspire growth, focus and a better life.
          </p>

          <a
            href="#blog-articles"
            className="reador-blog-primary-btn"
          >
            Explore Articles <span>→</span>
          </a>
        </div>

        <div className="reador-blog-hero-image">
          <img
            src="/assets/blog-hero-reader.jpg"
            alt="A woman enjoying a book in a cosy library"
            onError={handleImageError}
          />
        </div>
      </section>

      {/* CATEGORY NAVIGATION */}
      <nav className="reador-blog-categories" aria-label="Blog categories">
        {categories.map((category) => (
          <button
            type="button"
            key={category}
            className={
              activeCategory === category
                ? "reador-category-btn active"
                : "reador-category-btn"
            }
            onClick={() => handleCategoryChange(category)}
          >
            {category}
          </button>
        ))}
      </nav>

      {/* FEATURED ARTICLE */}
      {activeCategory === "All Articles" && featuredArticle && (
        <section className="reador-featured-section">
          <div className="reador-featured-image">
            <img
              src={getArticleImage(featuredArticle)}
              alt="A peaceful reading space"
              onError={handleImageError}
            />
          </div>

          <div className="reador-featured-content">
            <span className="reador-blog-eyebrow">
              FEATURED ARTICLE
            </span>

            <h2>{featuredArticle.title}</h2>

            <p>{featuredArticle.excerpt}</p>

            <div className="reador-featured-meta">
              <span>By {featuredArticle.author}</span>
              <span>{featuredArticle.readTime}</span>
            </div>

            <Link to={`/blog/${featuredArticle.slug}`}>
              Read Featured Article <span>→</span>
            </Link>
          </div>
        </section>
      )}

      {/* ARTICLES */}
      <section className="reador-articles-section" id="blog-articles">
        <div className="reador-articles-heading">
          <div>
            <span className="reador-blog-eyebrow">
              THE READOR COLLECTION
            </span>

            <h2>
              {activeCategory === "All Articles"
                ? "Latest Articles"
                : activeCategory}
            </h2>
          </div>

          <p>
            Explore ideas from books that inform, inspire and stay with you.
          </p>
        </div>

        <div className="reador-articles-grid">
          {visibleArticles.map((article) => (
            <article className="reador-article-card" key={article.id}>
              <Link
                to={`/blog/${article.slug}`}
                className="reador-article-image"
              >
                <img
                  src={getArticleImage(article)}
                  alt={article.title}
                  loading="lazy"
                  onError={handleImageError}
                />
              </Link>

              <div className="reador-article-info">
                <span className="reador-article-category">
                  {article.category}
                </span>

                <h3>
                  <Link to={`/blog/${article.slug}`}>
                    {article.title}
                  </Link>
                </h3>

                <p>{article.excerpt}</p>

                <div className="reador-article-meta">
                  <span>By {article.author}</span>
                  <span>{article.readTime}</span>
                </div>

                <Link
                  to={`/blog/${article.slug}`}
                  className="reador-article-link"
                >
                  Read Article <span>→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>

        {visibleArticles.length === 0 && (
          <p className="reador-no-articles">
            No articles found in this category.
          </p>
        )}

        {visibleCount < filteredArticles.length && (
          <div className="reador-load-more-wrapper">
            <button
              type="button"
              className="reador-load-more-btn"
              onClick={() =>
                setVisibleCount((previous) =>
                  Math.min(previous + 3, filteredArticles.length)
                )
              }
            >
              View More Articles <span>→</span>
            </button>
          </div>
        )}
      </section>

      {/* FOOTER BANNER */}
      <section className="reador-blog-quote">
        <span className="reador-blog-eyebrow">
          THE READOR JOURNAL
        </span>

        <h2>
          Find a story.
          <br />
          <em>Discover a new perspective.</em>
        </h2>

        <Link to="/shop" className="reador-quote-btn">
          Explore Books <span>→</span>
        </Link>
      </section>

    </main>
  );
}

export default Blog;
