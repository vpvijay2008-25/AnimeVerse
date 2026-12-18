
"use client";
import Navbar from "@/components/navbar";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Search,
  Heart,
  Flame,
  Sparkles,
  Newspaper,
  Image as ImageIcon,
  Tv,
  ArrowUpRight,
  Menu,
  X,
} from "lucide-react";

// Homepage wallpaper collection
const wallpapers = [
  {
    id: 1,
    title: "Shadow Warrior",
    anime: "Anime Collection",
    category: "Action",
    gradient: "linear-gradient(135deg,#28154f,#702c9d,#e25a9b)",
  },
  {
    id: 2,
    title: "Midnight Dreams",
    anime: "Anime Collection",
    category: "Fantasy",
    gradient: "linear-gradient(135deg,#101c43,#245c91,#65b6c9)",
  },
  {
    id: 3,
    title: "Eternal Journey",
    anime: "Anime Collection",
    category: "Adventure",
    gradient: "linear-gradient(135deg,#421b29,#a34447,#edaa75)",
  },
  {
    id: 4,
    title: "Silent Moon",
    anime: "Anime Collection",
    category: "Aesthetic",
    gradient: "linear-gradient(135deg,#171c42,#694b9c,#c39bc9)",
  },
];

// News article data type
interface NewsArticle {
  id: string;
  title: string;
  description: string;
  link: string;
  date: string;
  image: string;
  source: string;
}

// Fallback background designs for news cards
const newsGradients = [
  "linear-gradient(135deg,#241747,#7046a5)",
  "linear-gradient(135deg,#172a43,#387a9e)",
  "linear-gradient(135deg,#48202f,#aa4e60)",
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);

  // Real news state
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

  return () => {
    subscription.unsubscribe();
  };
}, []);
  // Load real news from the AnimeVerse API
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

  // Search wallpapers
  const filteredWallpapers = wallpapers.filter((wallpaper) =>
    (wallpaper.title + " " + wallpaper.category)
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Favorite button
  function toggleFavorite(id: number) {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  return (
    <main>
      {/* NAVIGATION */}
      
    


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
          <div className="art-circle">
            <span>アニメ</span>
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
                style={{ background: wallpaper.gradient }}
              >
                <span className="art-kanji">夢</span>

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

      {/* REAL ANIME NEWS SECTION */}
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

          {news.map((item, index) => (
            <article className="news-card" key={item.id}>
              <div
                className="news-art"
                style={{
                  background: newsGradients[index % newsGradients.length],
                  backgroundImage: item.image
                    ? `url("${item.image}")`
                    : undefined,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                {!item.image && (
                  <span className="news-art-icon">
                    アニメ
                  </span>
                )}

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
          <ImageIcon size={100} />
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
