
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Heart,
  Download,
  Eye,
  Shuffle,
  X,
  SlidersHorizontal,
  Image as ImageIcon,
} from "lucide-react";

import { wallpapers } from "@/data/wallpapers";
import { createClient } from "@/lib/supabase/client";

export default function WallpapersPage() {
  const supabase = useMemo(() => createClient(), []);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [resolution, setResolution] = useState("All");
  const [orientation, setOrientation] = useState("All");
  const [anime, setAnime] = useState("All");
  const [character, setCharacter] = useState("All");
  const [sort, setSort] = useState("popular");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [visibleCount, setVisibleCount] = useState(8);
  const [message, setMessage] = useState("");
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  // Load the logged-in user's saved wallpapers from Supabase.
  useEffect(() => {
    let active = true;

    async function loadFavorites() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (authError) {
        setMessage("Unable to check your login status.");
        return;
      }

      if (!user) {
        setUserId(null);
        setFavorites([]);
        return;
      }

      setUserId(user.id);

      const { data, error } = await supabase
        .from("favourite_wallpapers")
        .select("wallpaper_id")
        .eq("user_id", user.id);

      if (!active) return;

      if (error) {
        console.error("Favourite wallpaper loading error:", error);
        setMessage("Unable to load your favourite wallpapers.");
        return;
      }

      setFavorites((data || []).map((item) => item.wallpaper_id));
    }

    loadFavorites();

    return () => {
      active = false;
    };
  }, [supabase]);

  const categories = [
    "All",
    "Action",
    "Adventure",
    "Fantasy",
    "Romance",
  ];

  const animeOptions = useMemo(
    () => ["All", ...Array.from(new Set(wallpapers.map((item) => item.anime))).sort()],
    []
  );

  const characterOptions = useMemo(
    () => ["All", ...Array.from(new Set(wallpapers.map((item) => item.character))).sort()],
    []
  );

  const filteredWallpapers = useMemo(() => {
    let result = wallpapers.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch =
        item.title.toLowerCase().includes(query) ||
        item.anime.toLowerCase().includes(query) ||
        item.character.toLowerCase().includes(query);

      const matchesCategory =
        category === "All" || item.category === category;

      const matchesResolution =
        resolution === "All" || item.resolution === resolution;

      const matchesOrientation =
        orientation === "All" || item.orientation === orientation;

      const matchesAnime = anime === "All" || item.anime === anime;
      const matchesCharacter =
        character === "All" || item.character === character;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesResolution &&
        matchesOrientation &&
        matchesAnime &&
        matchesCharacter
      );
    });

    if (sort === "popular") {
      result.sort((a, b) => b.popularity - a.popularity);
    } else if (sort === "newest") {
      result.sort((a, b) => b.date.localeCompare(a.date));
    } else if (sort === "leastPopular") {
      result.sort((a, b) => a.popularity - b.popularity);
    } else if (sort === "oldest") {
      result.sort((a, b) => a.date.localeCompare(b.date));
    } else if (sort === "az") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === "za") {
      result.sort((a, b) => b.title.localeCompare(a.title));
    }

    return result;
  }, [search, category, resolution, orientation, anime, character, sort]);

  const selectedWallpaper = wallpapers.find(
    (item) => item.id === selected
  );

  // Save or remove a wallpaper from the user's Supabase favourites.
  async function toggleFavorite(id: number) {
    if (!userId) {
      setMessage("Please log in to save wallpapers to your favourites.");
      return;
    }

    const wallpaper = wallpapers.find((item) => item.id === id);

    if (!wallpaper) return;

    const alreadyFavorite = favorites.includes(id);

    if (alreadyFavorite) {
      const { error } = await supabase
        .from("favourite_wallpapers")
        .delete()
        .eq("user_id", userId)
        .eq("wallpaper_id", id);

      if (error) {
        console.error("Remove favourite error:", error);
        setMessage("Could not remove this wallpaper. Please try again.");
        return;
      }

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

      if (error) {
        console.error("Save favourite error:", error);
        setMessage("Could not save this wallpaper. Please try again.");
        return;
      }

      setFavorites((current) => [...current, id]);

      setMessage("Wallpaper added to favourites!");
    }
  }

  function resetFilters() {
    setSearch("");
    setCategory("All");
    setResolution("All");
    setOrientation("All");
    setAnime("All");
    setCharacter("All");
    setSort("popular");
    setVisibleCount(8);
  }

  function randomWallpaper() {
    const pool = filteredWallpapers;

    if (pool.length === 0) {
      setMessage("No wallpapers available for these filters.");
      return;
    }

    const random = pool[Math.floor(Math.random() * pool.length)];
    setSelected(random.id);
  }

  // Download the original image without reducing its quality.
  async function downloadWallpaper(image: string, wallpaperId: number) {
    if (downloadingId !== null) return;

    setDownloadingId(wallpaperId);

    try {
      const response = await fetch(image);

      if (!response.ok) {
        throw new Error("Image not available");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download =
        image.split("/").pop() || "animeverse-wallpaper.jpg";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Give the browser time to start the download before cleanup.
      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);

      setMessage("Wallpaper download started!");
    } catch (error) {
      console.error("Wallpaper download error:", error);
      setMessage("Unable to download this wallpaper. Please check the image file.");
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <main className="gallery-page">
      <header className="gallery-hero">
        <div className="gallery-hero-content">
          <span className="gallery-eyebrow">
            ✦ THE ANIMEVERSE COLLECTION
          </span>

          <h1>
            Wallpaper <span>Gallery.</span>
          </h1>

          <p>
            Discover stunning backgrounds inspired by your favourite
            anime worlds and characters.
          </p>

          <div className="gallery-search">
            <Search size={20} />

            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(8);
              }}
              placeholder="Search anime, characters or wallpapers..."
            />

            {search && (
              <button onClick={() => setSearch("")}>
                <X size={17} />
              </button>
            )}
          </div>
        </div>
      </header>

      <section className="gallery-container">
        <div className="gallery-toolbar">
          <div>
            <h2>Explore Wallpapers</h2>
            <p>{filteredWallpapers.length} wallpapers found</p>
          </div>

          <button className="random-button" onClick={randomWallpaper}>
            <Shuffle size={17} />
            Random Wallpaper
          </button>
        </div>

        <div className="category-list">
          {categories.map((item) => (
            <button
              key={item}
              className={`category-chip ${
                category === item ? "selected" : ""
              }`}
              onClick={() => {
                setCategory(item);
                setVisibleCount(8);
              }}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="filter-panel">
          <div className="filter-title">
            <SlidersHorizontal size={17} />
            <span>Filters</span>
          </div>

          <select
            value={resolution}
            onChange={(e) => {
              setResolution(e.target.value);
              setVisibleCount(8);
            }}
          >
            <option value="All">All Resolutions</option>
            <option value="Full HD">Full HD</option>
            <option value="2K">2K</option>
            <option value="4K">4K</option>
          </select>

          <select
            value={orientation}
            onChange={(e) => {
              setOrientation(e.target.value);
              setVisibleCount(8);
            }}
          >
            <option value="All">All Orientations</option>
            <option value="Portrait">Portrait</option>
            <option value="Landscape">Landscape</option>
            <option value="Square">Square</option>
          </select>

          <select
            value={anime}
            onChange={(e) => {
              setAnime(e.target.value);
              setVisibleCount(8);
            }}
          >
            {animeOptions.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Anime" : item}
              </option>
            ))}
          </select>

          <select
            value={character}
            onChange={(e) => {
              setCharacter(e.target.value);
              setVisibleCount(8);
            }}
          >
            {characterOptions.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Characters" : item}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setVisibleCount(8);
            }}
          >
            <option value="popular">Most Popular</option>
            <option value="leastPopular">Least Popular</option>
            <option value="newest">Recently Added</option>
            <option value="oldest">Oldest First</option>
            <option value="az">Name: A to Z</option>
            <option value="za">Name: Z to A</option>
          </select>

          <button className="reset-button" onClick={resetFilters}>
            Reset
          </button>
        </div>

        <div className="advanced-gallery-grid">
          {filteredWallpapers.slice(0, visibleCount).map((item) => (
            <article className="gallery-card" key={item.id}>
              <div
                className={`gallery-art ${item.orientation.toLowerCase()}`}
              >
                <img
                  src={item.image}
                  alt={`${item.anime} - ${item.character}`}
                  className="wallpaper-image"
                  onError={() => {
                    console.error("Could not load image:", item.image);
                  }}
                />

                <span className="gallery-quality">
                  {item.resolution}
                </span>

                <button
                  className={`gallery-favorite ${
                    favorites.includes(item.id) ? "is-favorite" : ""
                  }`}
                  onClick={() => toggleFavorite(item.id)}
                  aria-label={
                    favorites.includes(item.id)
                      ? "Remove from favourites"
                      : "Add to favourites"
                  }
                >
                  <Heart
                    size={19}
                    fill={
                      favorites.includes(item.id)
                        ? "currentColor"
                        : "none"
                    }
                  />
                </button>

                <button
                  className="gallery-preview"
                  onClick={() => setSelected(item.id)}
                >
                  <Eye size={16} /> Preview
                </button>
              </div>

              <div className="gallery-card-info">
                <div>
                  <h3>{item.title}</h3>
                  <p>
                    {item.anime} · {item.character}
                  </p>
                </div>

                <span className="popularity">
                  ♥ {item.popularity}
                </span>
              </div>

              <div className="gallery-card-bottom">
                <span>{item.orientation}</span>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <button onClick={() => setSelected(item.id)}>
                    View details <span>↗</span>
                  </button>

                  <button
                    onClick={() =>
                      downloadWallpaper(item.image, item.id)
                    }
                    disabled={downloadingId !== null}
                    aria-label={`Download ${item.title}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                      padding: "8px 12px",
                      borderRadius: "8px",
                      background: "#7c3aed",
                      color: "#ffffff",
                      fontSize: "13px",
                      fontWeight: 600,
                      cursor:
                        downloadingId !== null
                          ? "not-allowed"
                          : "pointer",
                      opacity:
                        downloadingId !== null ? 0.6 : 1,
                      border: "none",
                    }}
                  >
                    <Download size={15} />

                    {downloadingId === item.id
                      ? "Downloading..."
                      : "Download"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {filteredWallpapers.length === 0 && (
          <div className="gallery-empty">
            <ImageIcon size={40} />
            <h3>No wallpapers found</h3>
            <p>Try another search or change your filters.</p>
            <button onClick={resetFilters}>Clear filters</button>
          </div>
        )}

        {visibleCount < filteredWallpapers.length && (
          <div className="load-more-container">
            <button
              className="load-more"
              onClick={() =>
                setVisibleCount((count) => count + 4)
              }
            >
              Load More Wallpapers
            </button>
          </div>
        )}
      </section>

      {selectedWallpaper && (
        <div
          className="preview-overlay"
          onClick={() => setSelected(null)}
        >
          <div
            className="preview-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="preview-close"
              onClick={() => setSelected(null)}
              aria-label="Close preview"
            >
              <X size={21} />
            </button>

            <div
              className="preview-art"
              style={{ background: selectedWallpaper.gradient }}
            >
              <span>夢</span>
              <small>ANIMEVERSE</small>
            </div>

            <div className="preview-details">
              <span className="gallery-eyebrow">
                WALLPAPER DETAILS
              </span>

              <h2>{selectedWallpaper.title}</h2>

              <p>
                {selectedWallpaper.anime} ·{" "}
                {selectedWallpaper.character}
              </p>

              <div className="preview-metadata">
                <div>
                  <span>Resolution</span>
                  <strong>{selectedWallpaper.resolution}</strong>
                </div>

                <div>
                  <span>Orientation</span>
                  <strong>{selectedWallpaper.orientation}</strong>
                </div>

                <div>
                  <span>Category</span>
                  <strong>{selectedWallpaper.category}</strong>
                </div>
              </div>

              <button
                className="preview-download"
                onClick={() =>
                  downloadWallpaper(
                    selectedWallpaper.image,
                    selectedWallpaper.id
                  )
                }
                disabled={downloadingId !== null}
              >
                <Download size={18} />
                {downloadingId === selectedWallpaper.id
                  ? "Downloading..."
                  : "Download Wallpaper"}
              </button>

              <button
                className="preview-save"
                onClick={() => toggleFavorite(selectedWallpaper.id)}
              >
                <Heart
                  size={17}
                  fill={
                    favorites.includes(selectedWallpaper.id)
                      ? "currentColor"
                      : "none"
                  }
                />

                {favorites.includes(selectedWallpaper.id)
                  ? "Remove from Favourites"
                  : "Add to Favourites"}
              </button>
            </div>
          </div>
        </div>
      )}

      {message && (
        <div className="gallery-toast" role="status">
          {message}

          <button onClick={() => setMessage("")}>
            <X size={15} />
          </button>
        </div>
      )}
    </main>
  );
}
