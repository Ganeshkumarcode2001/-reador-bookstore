
import React, { useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import blogData from "../data/blogData";
import "./BlogDetails.css";

function BlogDetails() {
  const { slug } = useParams();
  const article = blogData.find((item) => item.slug === slug);
  const articleRef = useRef(null);

  useEffect(() => {
    if (!articleRef.current) return;

    const elements =
      articleRef.current.querySelectorAll(".blog-reveal");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) =>
        element.classList.add("is-visible")
      );
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [slug]);

  if (!article) {
    return (
      <main className="blog-not-found">
        <span className="blog-eyebrow">READOR JOURNAL</span>
        <h1>Article not found</h1>
        <p>
          Sorry, we couldn't find the article you're looking for.
        </p>
        <Link to="/blog" className="blog-back-button">
          Back to Blog
        </Link>
      </main>
    );
  }

  const relatedArticles = blogData
    .filter((item) => item.slug !== article.slug)
    .slice(0, 3);

  return (
    <main className="blog-details-page" ref={articleRef}>
      <div className="blog-details-container">

        {/* Back Navigation */}
        <Link to="/blog" className="blog-details-back">
          <span aria-hidden="true">←</span>
          Back to all articles
        </Link>

        {/* Article Header */}
        <header className="blog-article-header blog-reveal">
          <span className="blog-article-category">
            {article.category}
          </span>

          <h1>{article.title}</h1>

          <p className="blog-article-excerpt">
            {article.excerpt}
          </p>

          <div className="blog-article-meta">
            <span>By {article.author}</span>
            <span className="blog-meta-dot">•</span>
            <span>{article.readTime}</span>
          </div>
        </header>

        {/* Main Cover Image */}
        <div className="blog-article-cover blog-reveal">
          <img
            src={article.image}
            alt={article.title}
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        </div>

        {/* Article Content */}
        <article className="blog-article-content">

          {/* Introduction */}
          <section className="blog-introduction blog-reveal">
            <span className="blog-section-label">
              INTRODUCTION
            </span>

            <p>{article.introduction}</p>
          </section>

          {/* Article Sections */}
          {article.sections?.map((section, index) => (
            <section
              className="blog-article-section blog-reveal"
              key={`${article.slug}-section-${index}`}
            >
              <h2>{section.heading}</h2>

              {section.paragraphs?.map(
                (paragraph, paragraphIndex) => (
                  <p
                    key={`${article.slug}-paragraph-${index}-${paragraphIndex}`}
                  >
                    {paragraph}
                  </p>
                )
              )}

              {section.image && (
                <figure className="blog-inline-image">
                  <img
                    src={section.image}
                    alt={section.imageAlt || section.heading}
                    loading="lazy"
                    onError={(event) => {
                      const figure =
                        event.currentTarget.closest("figure");

                      if (figure) {
                        figure.style.display = "none";
                      }
                    }}
                  />

                  {section.imageAlt && (
                    <figcaption>
                      {section.imageAlt}
                    </figcaption>
                  )}
                </figure>
              )}
            </section>
          ))}

          {/* Key Takeaways */}
          {article.lessons?.length > 0 && (
            <section className="blog-key-lessons blog-reveal">
              <span className="blog-section-label">
                KEY TAKEAWAYS
              </span>

              <h2>Lessons to remember</h2>

              <ul>
                {article.lessons.map((lesson, index) => (
                  <li key={`${article.slug}-lesson-${index}`}>
                    {lesson}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Conclusion */}
          <section className="blog-conclusion blog-reveal">
            <span className="blog-section-label">
              FINAL THOUGHTS
            </span>

            <h2>Putting these ideas into practice</h2>

            <p>{article.conclusion}</p>
          </section>
        </article>

        {/* Explore More Banner */}
        <div className="blog-article-footer blog-reveal">
          <div>
            <span className="blog-section-label">
              KEEP EXPLORING
            </span>

            <h2>
              There is always another story to discover.
            </h2>
          </div>

          <Link to="/blog" className="blog-back-button">
            Explore More Articles
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section className="blog-related-section blog-reveal">
            <h2>More from the Reador Journal</h2>

            <div className="blog-related-grid">
              {relatedArticles.map((item) => (
                <Link
                  to={`/blog/${item.slug}`}
                  className="blog-related-card"
                  key={item.id || item.slug}
                >
                  <div className="blog-related-image">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  </div>

                  <span>{item.category}</span>

                  <h3>{item.title}</h3>

                  <p>
                    Read Article <span aria-hidden="true">→</span>
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

      </div>
    </main>
  );
}

export default BlogDetails;
