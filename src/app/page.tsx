
"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import WallpaperCard from "@/components/WallpaperCard";
import WallpaperPreview from "@/components/WallpaperPreview";
import { wallpapers, type Wallpaper } from "@/data/wallpapers";

import {
  Search,
  Flame,
  Sparkles,
  Newspaper,
  Tv,
  ArrowUpRight,
} from "lucide-react";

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
  const [favorites, setFavorites] = useState<string[]>([]);
  const [previewWallpaper, setPreviewWallpaper] =
    useState<Wallpaper | null>(null);

  const [news, setNews] = useState<NewsArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);

  const [user, setUser] = useState<any>(null);

  // Supabase authentication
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

  // Fetch latest anime news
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

  // Search and sort wallpapers by popularity
  const filteredWallpapers = wallpapers
    .filter((wallpaper) =>
      (
        wallpaper.title +
        " " +
        wallpaper.category +
        " " +
        wallpaper.anime +
        " " +
        wallpaper.character
      )
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 4);

  // Toggle favourites
  function toggleFavorite(id: string) {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  // Download wallpaper
  function downloadWallpaper(wallpaper: Wallpaper) {
    const link = document.createElement("a");

    link.href = wallpaper.image;
    link.download = `${wallpaper.title.replace(/\s+/g, "-")}.jpg`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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

        {/* Wallpaper search */}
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

        {/* Interactive wallpaper cards */}
        <div className="wallpaper-grid">
          {filteredWallpapers.map((wallpaper) => (
            <WallpaperCard
              key={wallpaper.id}
              wallpaper={wallpaper}
              isFavorite={favorites.includes(
                String(wallpaper.id)
              )}
              onToggleFavorite={toggleFavorite}
              onPreview={setPreviewWallpaper}
              onDownload={downloadWallpaper}
            />
          ))}
        </div>

        {filteredWallpapers.length === 0 && (
          <p className="empty-state">
            No matching wallpapers found.
          </p>
        )}
      </section>

      {/* WALLPAPER PREVIEW */}
      {previewWallpaper && (
        <WallpaperPreview
          wallpaper={previewWallpaper}
          onClose={() => setPreviewWallpaper(null)}
        />
      )}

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
