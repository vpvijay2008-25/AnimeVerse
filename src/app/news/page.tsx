
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  ExternalLink,
  Newspaper,
  Clock,
  RefreshCw,
} from "lucide-react";

interface Article {
  id: string;
  title: string;
  description: string;
  link: string;
  date: string;
  image: string;
  source: string;
}

const categories = [
  "All",
  "Anime",
  "Manga",
  "Movies",
  "Games",
];

function getCategory(article: Article) {
  const text = (
    article.title + " " + article.description
  ).toLowerCase();

  if (text.includes("manga") || text.includes("webtoon")) {
    return "Manga";
  }

  if (
    text.includes("movie") ||
    text.includes("film") ||
    text.includes("theater")
  ) {
    return "Movies";
  }

  if (
    text.includes("game") ||
    text.includes("gaming")
  ) {
    return "Games";
  }

  return "Anime";
}

export default function NewsPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadNews() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/news");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error("Unable to load news.");
      }

      setArticles(data.articles || []);
    } catch {
      setError("News could not be loaded. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNews();
  }, []);

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      const matchesSearch = (
        article.title + " " + article.description
      )
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        category === "All" ||
        getCategory(article) === category;

      return matchesSearch && matchesCategory;
    });
  }, [articles, search, category]);

  const featuredArticle = filteredArticles[0];

  return (
    <main className="news-page">
      <section className="news-hero">
        <div className="news-hero-content">
          <span className="news-label">
            <Newspaper size={16} /> ANIMEVERSE NEWS
          </span>

          <h1>
            The World of Anime,
            <span> All in One Place.</span>
          </h1>

          <p>
            Discover the latest anime announcements,
            manga updates, movie releases and gaming news.
          </p>

          <div className="news-search">
            <Search size={20} />

            <input
              type="text"
              placeholder="Search anime news..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="news-content">
        <div className="news-heading">
          <div>
            <span className="news-label">STAY UPDATED</span>
            <h2>Latest Anime News</h2>
          </div>

          <button
            className="news-refresh"
            onClick={loadNews}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="news-categories">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={
                category === item ? "active" : ""
              }
            >
              {item}
            </button>
          ))}
        </div>

        {loading && (
          <div className="news-message">
            Loading the latest anime news...
          </div>
        )}

        {error && (
          <div className="news-message">
            {error}
            <button onClick={loadNews}>Try again</button>
          </div>
        )}

        {!loading && !error && filteredArticles.length === 0 && (
          <div className="news-message">
            No articles found. Try another search.
          </div>
        )}

        {!loading && !error && featuredArticle && (
          <>
            <h3 className="featured-heading">
              Featured Story
            </h3>

            <article className="featured-news">
              {featuredArticle.image ? (
                <img
                  src={featuredArticle.image}
                  alt={featuredArticle.title}
                />
              ) : (
                <div className="news-image-placeholder">
                  ANIMEVERSE
                </div>
              )}

              <div className="featured-details">
                <span className="article-category">
                  {getCategory(featuredArticle)}
                </span>

                <h2>{featuredArticle.title}</h2>

                <p>{featuredArticle.description}</p>

                <small>
                  {featuredArticle.source} ·{" "}
                  {featuredArticle.date
                    ? new Date(
                        featuredArticle.date
                      ).toLocaleDateString()
                    : "Date unavailable"}
                </small>

                <a
                  href={featuredArticle.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Read Original Article
                  <ExternalLink size={16} />
                </a>
              </div>
            </article>

            <h3 className="latest-heading">
              More Stories
            </h3>

            <div className="news-grid">
              {filteredArticles.slice(1).map((article) => (
                <article
                  className="news-card"
                  key={article.id}
                >
                  {article.image ? (
                    <img
                      src={article.image}
                      alt={article.title}
                      loading="lazy"
                    />
                  ) : (
                    <div className="news-image-placeholder">
                      ANIMEVERSE
                    </div>
                  )}

                  <div className="news-card-details">
                    <span className="article-category">
                      {getCategory(article)}
                    </span>

                    <h3>{article.title}</h3>

                    <p>{article.description}</p>

                    <div className="news-card-footer">
                      <span>
                        <Clock size={13} />
                        {article.date
                          ? new Date(
                              article.date
                            ).toLocaleDateString()
                          : "Recent"}
                      </span>

                      <a
                        href={article.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Read original article"
                      >
                        Read More
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
