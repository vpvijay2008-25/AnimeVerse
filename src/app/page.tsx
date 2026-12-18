
"use client";

import { useState, useEffect, useMemo } from "react";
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
  const supabase = useMemo(() => createClient(), []);

  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [previewWallpaper, setPreviewWallpaper] =
    useState<Wallpaper | null>(null);

  const [news, setNews] = useState<NewsArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);

  const [userId, setUserId] = useState<string | null>(null);
  const [favoriteBusy, setFavoriteBusy] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  // Check authentication and listen for login/logout changes.
  useEffect(() => {
    let active = true;

    async function getUser() {
      const { data, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error) {
        console.error("Authentication error:", error);
        setUserId(null);
        return;
      }

      setUserId(data.user?.id ?? null);
    }

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      setUserId(session?.user?.id ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  // Load the logged-in user's favorites from Supabase.
  useEffect(() => {
    let active = true;

    async function loadFavorites() {
      if (!userId) {
        setFavorites([]);
        return;
      }

      const { data, error } = await supabase
        .from("favourite_wallpapers")
        .select("wallpaper_id")
        .eq("user_id", userId);

      if (!active) return;

      if (error) {
        console.error("Homepage favorites loading error:", error);
        setMessage("Unable to load your saved wallpapers.");
        return;
      }

      setFavorites(
        (data || []).map((item) => String(item.wallpaper_id))
      );
    }

    loadFavorites();

    return () => {
      active = false;
    };
  }, [supabase, userId]);

  // Fetch latest anime news.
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

  // Search and sort wallpapers by popularity.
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

  // Save or remove a favorite using the shared Supabase table.
  async function toggleFavorite(id: string) {
    if (!userId) {
      setMessage("Please log in to save wallpapers to your favourites.");
      return;
    }

    if (favoriteBusy.includes(id)) return;

    const wallpaper = wallpapers.find(
      (item) => String(item.id) === id
    );

    if (!wallpaper) return;

    setFavoriteBusy((current) => [...current, id]);

    const alreadyFavorite = favorites.includes(id);

    try {
      if (alreadyFavorite) {
        const { error } = await supabase
          .from("favourite_wallpapers")
          .delete()
          .eq("user_id", userId)
          .eq("wallpaper_id", wallpaper.id);

        if (error) throw error;

        setFavorites((current) =>
          current.filter((item) => item !== id)
        );

        setMessage("Wallpaper removed from favourites.");
      } else {
        const { error } = await supabase
          .from("favourite_wallpapers")
          .insert({
            user_id: userId,
            wallpaper_id: wallpaper.id,
            wallpaper_title: wallpaper.title,
            anime_title: wallpaper.anime,
            wallpaper_image: wallpaper.image,
          });

        if (error) throw error;

        setFavorites((current) =>
          current.includes(id) ? current : [...current, id]
        );

        setMessage("Wallpaper added to favourites!");
      }
    } catch (error) {
      console.error("Homepage favorite update error:", error);

      setMessage(
        alreadyFavorite
          ? "Could not remove this wallpaper. Please try again."
          : "Could not save this wallpaper. Please try again."
      );
    } finally {
      setFavoriteBusy((current) =>
        current.filter((item) => item !== id)
      );
    }
  }

  // Download wallpaper.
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
          {filteredWallpapers.map((wallpaper) => {
            const wallpaperId = String(wallpaper.id);

            return (
              <WallpaperCard
                key={wallpaper.id}
                wallpaper={wallpaper}
                isFavorite={favorites.includes(wallpaperId)}
                onToggleFavorite={toggleFavorite}
                onPreview={setPreviewWallpaper}
                onDownload={downloadWallpaper}
              />
            );
          })}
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

      {/* FAVORITE STATUS MESSAGE */}
      {message && (
        <div className="gallery-toast" role="status">
          {message}

          <button
            onClick={() => setMessage("")}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}
    </main>
  );
}
