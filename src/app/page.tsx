
"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Search,
  Heart,
  Flame,
  Sparkles,
  Newspaper,
  Tv,
  ArrowUpRight,
} from "lucide-react";

const wallpapers = [
  {
    id: 1,
    title: "Attack on Titan",
    category: "Action",
    image: "/wallpapers/attack-on-titan.jpg",
  },
  {
    id: 2,
    title: "Demon Slayer",
    category: "Action",
    image: "/wallpapers/demon-slayer.jpg",
  },
  {
    id: 3,
    title: "Jujutsu Kaisen",
    category: "Fantasy",
    image: "/wallpapers/jujutsu-kaisen.jpg",
  },
  {
    id: 4,
    title: "Solo Leveling",
    category: "Adventure",
    image: "/wallpapers/solo-leveling.jpg",
  },
];

interface NewsArticle {
  id: string;
  title: string;
  description: string;
  link: string;
  date: string;
  image: string;
  source: string;
}

export default function Home() {
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);

  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const supabase = createClient();

    async function getUser() {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    }

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    async function fetchNews() {
      try {
        const response = await fetch("/api/news");

        if (!response.ok) {
          throw new Error("Failed to fetch news");
        }

        const data = await response.json();

        if (data.success && Array.isArray(data.articles)) {
          setNews(data.articles.slice(0, 3));
        }
      } catch (error) {
        console.error("Homepage news error:", error);
      } finally {
        setNewsLoading(false);
      }
    }

    fetchNews();
  }, []);

  const filteredWallpapers = wallpapers.filter((wallpaper) =>
    (wallpaper.title + " " + wallpaper.category)
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function toggleFavorite(id: number) {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  return (
    <main>
      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-glow" />

        <div className="hero-content">
          <div className="eyebrow">
            <Sparkles size={15} />
            YOUR ULTIMATE ANIME DESTINATION
          </div>

          <h1>
            ENTER THE
            <br />
            <span>ANIMEVERSE.</span>
          </h1>

          <p>
            Discover breathtaking wallpapers, explore your
            favourite anime, and stay updated with the latest
            news from the world of anime.
          </p>

          <div className="hero-buttons">
            <a href="/wallpapers" className="primary-btn">
              Explore Wallpapers <ArrowUpRight size={18} />
            </a>

            <a href="/news" className="secondary-btn">
              Latest News
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <strong>HD / 4K</strong>
              <span>Wallpaper quality</span>
            </div>

            <div>
              <strong>DAILY</strong>
              <span>Anime updates</span>
            </div>

            <div>
              <strong>∞</strong>
              <span>Anime discoveries</span>
            </div>
          </div>
        </div>

        <div className="hero-art">
          <div
            className="art-circle"
            style={{
              backgroundImage:
                "url('/wallpapers/solo-leveling.jpg')",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="art-symbol">✦</div>
          </div>

          <span className="art-caption">
            YOUR WORLD. YOUR ANIME.
          </span>
        </div>
      </section>

      {/* WALLPAPER SECTION */}
      <section className="section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <Flame size={15} /> HANDPICKED FOR YOU
            </div>

            <h2>
              Trending <span>Wallpapers</span>
            </h2>

            <p>Discover your next favourite background.</p>
          </div>

          <a href="/wallpapers" className="view-all">
            View all <ArrowUpRight size={16} />
          </a>
        </div>

        <div className="search-box">
          <Search size={19} />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search wallpapers by name or category..."
          />

          {search && (
            <button onClick={() => setSearch("")}>
              Clear
            </button>
          )}
        </div>

        <div className="wallpaper-grid">
          {filteredWallpapers.map((wallpaper) => (
            <article className="wallpaper-card" key={wallpaper.id}>
              <div
                className="wallpaper-art"
                style={{
                  backgroundImage: `url("${wallpaper.image}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  backgroundRepeat: "no-repeat",
                }}
              >
                <span className="quality-tag">HD / 4K</span>

                <button
                  className={`favorite-btn ${
                    favorites.includes(wallpaper.id) ? "active" : ""
                  }`}
                  onClick={() => toggleFavorite(wallpaper.id)}
                  aria-label="Toggle favourite"
                >
                  <Heart
                    size={18}
                    fill={
                      favorites.includes(wallpaper.id)
                        ? "currentColor"
                        : "none"
                    }
                  />
                </button>
              </div>

              <div className="card-info">
                <div>
                  <h3>{wallpaper.title}</h3>
                  <p>{wallpaper.category} Collection</p>
                </div>

                <span className="card-number">
                  0{wallpaper.id}
                </span>
              </div>
            </article>
          ))}
        </div>

        {filteredWallpapers.length === 0 && (
          <p className="empty-state">
            No matching wallpapers found.
          </p>
        )}
      </section>

      {/* ANIME NEWS SECTION */}
      <section className="news-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <Newspaper size={15} /> STAY UPDATED
            </div>

            <h2>
              Latest Anime <span>News</span>
            </h2>

            <p>What's happening in the anime universe?</p>
          </div>

          <a href="/news" className="view-all">
            All news <ArrowUpRight size={16} />
          </a>
        </div>

        <div className="news-grid">
          {newsLoading && (
            <p>Loading latest anime news...</p>
          )}

          {!newsLoading && news.length === 0 && (
            <p>No news articles are available right now.</p>
          )}

          {news.map((item) => (
            <article className="news-card" key={item.id}>
              <div
                className="news-art"
                style={{
                  backgroundColor: "#241747",
                  backgroundImage: item.image
                    ? `url("${item.image}")`
                    : undefined,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                <span className="news-category">
                  LATEST NEWS
                </span>
              </div>

              <div className="news-content">
                <span>
                  {item.source} ·{" "}
                  {item.date
                    ? new Date(item.date).toLocaleDateString()
                    : "Recent"}
                </span>

                <h3>{item.title}</h3>

                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Read more <ArrowUpRight size={15} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* DISCOVER SECTION */}
      <section className="discover-banner">
        <div>
          <div className="eyebrow">
            <Tv size={15} /> YOUR NEXT ADVENTURE
          </div>

          <h2>
            Find Your Next <span>Favourite Anime.</span>
          </h2>

          <p>
            Explore new worlds, unforgettable stories and
            amazing characters.
          </p>

          <a href="/explore" className="primary-btn">
            Discover Anime <ArrowUpRight size={18} />
          </a>
        </div>

        <div className="banner-symbol">
          <Tv size={100} />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <a href="/" className="brand">
          <span className="brand-icon">✦</span>
          ANIME<span>VERSE</span>
        </a>

        <p>Where every anime fan belongs.</p>

        <span>© 2026 AnimeVerse. All rights reserved.</span>
      </footer>
    </main>
  );
}
