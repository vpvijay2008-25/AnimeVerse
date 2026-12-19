
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Heart,
  Download,
  Eye,
  Trash2,
  X,
  Image as ImageIcon,
  ArrowLeft,
  Loader2,
} from "lucide-react";

import { wallpapers } from "@/data/wallpapers";
import { createClient } from "@/lib/supabase/client";

export default function FavoritesPage() {
  const supabase = useMemo(() => createClient(), []);

  const [userId, setUserId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [selected, setSelected] = useState<
    (typeof wallpapers)[number] | null
  >(null);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  // Load the logged-in user's saved wallpapers.
  useEffect(() => {
    let active = true;

    async function loadFavorites() {
      setLoading(true);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (authError || !user) {
        setUserId(null);
        setFavorites([]);
        setLoading(false);
        return;
      }

      setUserId(user.id);

      const { data, error } = await supabase
        .from("favourite_wallpapers")
        .select("wallpaper_id")
        .eq("user_id", user.id);

      if (!active) return;

      if (error) {
        console.error("Favorites loading error:", error);
        setMessage("Unable to load your saved wallpapers.");
        setLoading(false);
        return;
      }

      setFavorites(
        (data || []).map((item) => Number(item.wallpaper_id))
      );

      setLoading(false);
    }

    loadFavorites();

    return () => {
      active = false;
    };
  }, [supabase]);

  const favoriteWallpapers = wallpapers.filter((wallpaper) =>
    favorites.includes(wallpaper.id)
  );

  // Remove a wallpaper from Supabase favorites.
  async function removeFavorite(id: number) {
    if (!userId || removingId !== null) return;

    setRemovingId(id);

    const { error } = await supabase
      .from("favourite_wallpapers")
      .delete()
      .eq("user_id", userId)
      .eq("wallpaper_id", id);

    if (error) {
      console.error("Remove favorite error:", error);
      setMessage("Could not remove this wallpaper. Please try again.");
      setRemovingId(null);
      return;
    }

    setFavorites((current) => current.filter((item) => item !== id));

    if (selected?.id === id) {
      setSelected(null);
    }

    setMessage("Wallpaper removed from My Favorites.");
    setRemovingId(null);
  }

  // Download the original wallpaper image.
  async function downloadWallpaper(image: string, id: number) {
    if (downloadingId !== null) return;

    setDownloadingId(id);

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

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      setMessage("Wallpaper download started!");
    } catch (error) {
      console.error("Download error:", error);
      setMessage("Unable to download this wallpaper.");
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <main className="favorites-page">
      <section className="favorites-hero">
        <div className="favorites-hero-content">
          <span className="favorites-eyebrow">
            ✦ YOUR PERSONAL COLLECTION
          </span>

          <h1>
            My <span>Favorites.</span>
          </h1>

          <p>
            All your favourite anime wallpapers, collected in one place.
            Your collection is saved to your account.
          </p>

          <div className="favorites-count">
            <Heart size={19} fill="currentColor" />
            <strong>{favoriteWallpapers.length}</strong>
            <span>
              {favoriteWallpapers.length === 1
                ? "Saved Wallpaper"
                : "Saved Wallpapers"}
            </span>
          </div>
        </div>
      </section>

      <section className="favorites-container">
        <div className="favorites-toolbar">
          <div>
            <h2>Your Collection</h2>
            <p>Manage and download your saved wallpapers.</p>
          </div>

          <Link href="/wallpapers" className="browse-button">
            <ArrowLeft size={17} />
            Browse Wallpapers
          </Link>
        </div>

        {loading ? (
          <div className="favorites-loading">
            <Loader2 size={32} className="loading-icon" />
            <p>Loading your favorites...</p>
          </div>
        ) : !userId ? (
          <div className="favorites-empty">
            <Heart size={48} />
            <h3>Login to view your favorites</h3>
            <p>
              Sign in to your AnimeVerse account to access your saved
              wallpapers.
            </p>
            <Link href="/login" className="favorites-primary-button">
              Login to AnimeVerse
            </Link>
          </div>
        ) : favoriteWallpapers.length === 0 ? (
          <div className="favorites-empty">
            <ImageIcon size={52} />
            <h3>Your collection is waiting!</h3>
            <p>
              You haven't saved any wallpapers yet. Explore the gallery
              and tap the heart icon on wallpapers you love.
            </p>
            <Link href="/wallpapers" className="favorites-primary-button">
              Explore Wallpapers
            </Link>
          </div>
        ) : (
          <div className="favorites-grid">
            {favoriteWallpapers.map((item) => (
              <article className="favorite-card" key={item.id}>
                <div className="favorite-image-container">
                  <img
                    src={item.image}
                    alt={`${item.anime} - ${item.character}`}
                    className="favorite-image"
                  />

                  <span className="favorite-quality">
                    {item.resolution}
                  </span>

                  <button
                    className="favorite-heart"
                    onClick={() => removeFavorite(item.id)}
                    disabled={removingId !== null}
                    aria-label="Remove from favorites"
                    title="Remove from favorites"
                  >
                    {removingId === item.id ? (
                      <Loader2 size={19} className="loading-icon" />
                    ) : (
                      <Heart size={19} fill="currentColor" />
                    )}
                  </button>

                  <button
                    className="favorite-preview"
                    onClick={() => setSelected(item)}
                  >
                    <Eye size={16} />
                    Preview
                  </button>
                </div>

                <div className="favorite-card-info">
                  <div>
                    <h3>{item.title}</h3>
                    <p>
                      {item.anime} · {item.character}
                    </p>
                  </div>
                </div>

                <div className="favorite-card-footer">
                  <span>{item.orientation}</span>

                  <div className="favorite-actions">
                    <button
                      onClick={() => setSelected(item)}
                      aria-label="Preview wallpaper"
                    >
                      <Eye size={16} />
                    </button>

                    <button
                      onClick={() => removeFavorite(item.id)}
                      disabled={removingId !== null}
                      aria-label="Remove wallpaper"
                    >
                      <Trash2 size={16} />
                    </button>

                    <button
                      className="favorite-download"
                      onClick={() =>
                        downloadWallpaper(item.image, item.id)
                      }
                      disabled={downloadingId !== null}
                    >
                      <Download size={16} />
                      {downloadingId === item.id ? "Saving..." : "Download"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selected && (
        <div
          className="favorite-modal-overlay"
          onClick={() => setSelected(null)}
        >
          <div
            className="favorite-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="favorite-modal-close"
              onClick={() => setSelected(null)}
              aria-label="Close preview"
            >
              <X size={22} />
            </button>

            <div className="favorite-modal-image">
              <img
                src={selected.image}
                alt={`${selected.anime} - ${selected.character}`}
              />
            </div>

            <div className="favorite-modal-details">
              <span className="favorites-eyebrow">
                ANIMEVERSE COLLECTION
              </span>

              <h2>{selected.title}</h2>

              <p>
                {selected.anime} · {selected.character}
              </p>

              <div className="favorite-metadata">
                <div>
                  <span>Resolution</span>
                  <strong>{selected.resolution}</strong>
                </div>

                <div>
                  <span>Orientation</span>
                  <strong>{selected.orientation}</strong>
                </div>

                <div>
                  <span>Category</span>
                  <strong>{selected.category}</strong>
                </div>
              </div>

              <button
                className="favorite-modal-download"
                onClick={() =>
                  downloadWallpaper(selected.image, selected.id)
                }
                disabled={downloadingId !== null}
              >
                <Download size={18} />
                {downloadingId === selected.id
                  ? "Downloading..."
                  : "Download Wallpaper"}
              </button>

              <button
                className="favorite-modal-remove"
                onClick={() => removeFavorite(selected.id)}
                disabled={removingId !== null}
              >
                <Trash2 size={17} />
                Remove from Favorites
              </button>
            </div>
          </div>
        </div>
      )}

      {message && (
        <div className="favorites-toast" role="status">
          <span>{message}</span>
          <button onClick={() => setMessage("")} aria-label="Close message">
            <X size={15} />
          </button>
        </div>
      )}

      <style jsx>{`
        .favorites-page {
          min-height: 100vh;
          width: 100%;
          overflow-x: hidden;
          background: #080811;
          color: #fff;
          padding-bottom: 90px;
        }

        .favorites-hero {
          padding: 90px 24px 70px;
          background:
            radial-gradient(ellipse at 75% 20%, rgba(124, 58, 237, 0.27), transparent 45%),
            linear-gradient(135deg, #111126, #080811 75%);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .favorites-hero-content,
        .favorites-container {
          max-width: 1200px;
          width: 100%;
          margin: 0 auto;
        }

        .favorites-eyebrow {
          color: #b794ff;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .favorites-hero h1 {
          margin: 18px 0;
          font-size: clamp(38px, 7vw, 68px);
          line-height: 1.08;
          font-weight: 900;
          letter-spacing: -2px;
          overflow-wrap: anywhere;
        }

        .favorites-hero h1 span {
          color: #a78bfa;
        }

        .favorites-hero p {
          max-width: 570px;
          color: #aaa8bd;
          line-height: 1.8;
          font-size: 16px;
        }

        .favorites-count {
          display: inline-flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
          margin-top: 18px;
          padding: 12px 18px;
          border: 1px solid rgba(167, 139, 250, 0.25);
          background: rgba(124, 58, 237, 0.12);
          border-radius: 12px;
          color: #c4b5fd;
        }

        .favorites-count strong {
          color: #fff;
          font-size: 20px;
        }

        .favorites-container {
          padding: 50px 24px 0;
        }

        .favorites-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 32px;
        }

        .favorites-toolbar h2 {
          font-size: 27px;
          margin: 0 0 8px;
        }

        .favorites-toolbar p {
          margin: 0;
          color: #9290a5;
          font-size: 14px;
        }

        .browse-button,
        .favorites-primary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 12px 18px;
          border-radius: 10px;
          background: #7c3aed;
          color: white;
          text-decoration: none;
          font-size: 14px;
          font-weight: 700;
          transition: 0.2s;
          text-align: center;
        }

        .browse-button:hover,
        .favorites-primary-button:hover {
          background: #6d28d9;
          transform: translateY(-2px);
        }

        .favorites-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 24px;
        }

        .favorite-card {
          min-width: 0;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.09);
          border-radius: 15px;
          background: #12121e;
          transition: transform 0.25s, border-color 0.25s;
        }

        .favorite-card:hover {
          transform: translateY(-5px);
          border-color: rgba(167, 139, 250, 0.55);
        }

        .favorite-image-container {
          position: relative;
          height: 290px;
          overflow: hidden;
          background: #1b1930;
        }

        .favorite-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.4s;
        }

        .favorite-card:hover .favorite-image {
          transform: scale(1.05);
        }

        .favorite-quality {
          position: absolute;
          top: 12px;
          left: 12px;
          padding: 6px 9px;
          border-radius: 7px;
          background: rgba(0, 0, 0, 0.72);
          color: white;
          font-size: 11px;
          font-weight: 700;
        }

        .favorite-heart {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border: none;
          border-radius: 50%;
          background: #7c3aed;
          color: white;
          cursor: pointer;
        }

        .favorite-preview {
          position: absolute;
          left: 50%;
          bottom: 15px;
          transform: translateX(-50%);
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 10px 16px;
          border: 1px solid rgba(255,255,255,0.2);
          border-radius: 9px;
          background: rgba(10, 10, 20, 0.85);
          color: white;
          cursor: pointer;
          opacity: 0;
          transition: opacity 0.2s;
        }

        .favorite-card:hover .favorite-preview {
          opacity: 1;
        }

        .favorite-card-info {
          padding: 16px 15px 12px;
          min-width: 0;
        }

        .favorite-card-info h3 {
          margin: 0 0 7px;
          font-size: 16px;
          overflow-wrap: anywhere;
        }

        .favorite-card-info p {
          margin: 0;
          color: #9996ad;
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        .favorite-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          padding: 12px 15px 16px;
          border-top: 1px solid rgba(255,255,255,0.07);
          color: #aaa7bd;
          font-size: 12px;
        }

        .favorite-actions {
          display: flex;
          align-items: center;
          gap: 7px;
          min-width: 0;
        }

        .favorite-actions button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          padding: 8px;
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 7px;
          background: #202033;
          color: white;
          cursor: pointer;
        }

        .favorite-actions button:hover {
          background: #34304d;
        }

        .favorite-actions button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .favorite-actions .favorite-download {
          padding: 8px 10px;
          background: #7c3aed;
          border-color: #7c3aed;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
        }

        .favorites-empty,
        .favorites-loading {
          min-height: 330px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 35px 20px;
          border: 1px dashed rgba(255,255,255,0.15);
          border-radius: 16px;
          background: rgba(255,255,255,0.025);
          color: #a78bfa;
        }

        .favorites-empty h3 {
          color: white;
          font-size: 23px;
          margin: 20px 0 8px;
        }

        .favorites-empty p,
        .favorites-loading p {
          max-width: 460px;
          color: #9996ad;
          line-height: 1.7;
          margin-bottom: 22px;
        }

        .loading-icon {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .favorite-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(0,0,0,0.85);
          backdrop-filter: blur(8px);
        }

        .favorite-modal {
          position: relative;
          display: grid;
          grid-template-columns: 1fr 1fr;
          width: min(900px, 100%);
          max-height: 90vh;
          overflow: auto;
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 17px;
          background: #151522;
        }

        .favorite-modal-close {
          position: absolute;
          top: 13px;
          right: 13px;
          z-index: 2;
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          border: none;
          border-radius: 50%;
          background: rgba(0,0,0,0.7);
          color: white;
          cursor: pointer;
        }

        .favorite-modal-image {
          min-height: 430px;
          background: #0b0b15;
        }

        .favorite-modal-image img {
          display: block;
          width: 100%;
          height: 100%;
          min-height: 430px;
          object-fit: contain;
        }

        .favorite-modal-details {
          display: flex;
          flex-direction: column;
          justify-content: center;
          min-width: 0;
          padding: 35px;
        }

        .favorite-modal-details h2 {
          margin: 17px 0 8px;
          font-size: 27px;
          overflow-wrap: anywhere;
        }

        .favorite-modal-details > p {
          color: #aaa7bd;
          font-size: 14px;
        }

        .favorite-metadata {
          display: grid;
          gap: 13px;
          margin: 25px 0;
        }

        .favorite-metadata div {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          padding-bottom: 10px;
          border-bottom: 1px solid rgba(255,255,255,0.08);
          font-size: 13px;
        }

        .favorite-metadata span {
          color: #9996ad;
        }

        .favorite-metadata strong {
          color: white;
          text-align: right;
          overflow-wrap: anywhere;
        }

        .favorite-modal-download,
        .favorite-modal-remove {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          width: 100%;
          padding: 13px;
          margin-top: 10px;
          border: none;
          border-radius: 9px;
          background: #7c3aed;
          color: white;
          font-weight: 700;
          cursor: pointer;
        }

        .favorite-modal-remove {
          background: #292538;
          color: #d8c8ff;
        }

        .favorite-modal-download:disabled,
        .favorite-modal-remove:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .favorites-toast {
          position: fixed;
          right: 24px;
          bottom: 24px;
          z-index: 1100;
          display: flex;
          align-items: center;
          gap: 15px;
          max-width: calc(100vw - 32px);
          padding: 14px 18px;
          border: 1px solid rgba(167,139,250,0.3);
          border-radius: 10px;
          background: #201b32;
          color: white;
          box-shadow: 0 10px 35px rgba(0,0,0,0.35);
          font-size: 13px;
        }

        .favorites-toast span {
          overflow-wrap: anywhere;
        }

        .favorites-toast button {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border: none;
          background: transparent;
          color: white;
          cursor: pointer;
        }

        @media (max-width: 1000px) {
          .favorites-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 700px) {
          .favorites-hero {
            padding: 65px 20px 50px;
          }

          .favorites-hero h1 {
            font-size: clamp(38px, 9vw, 52px);
            letter-spacing: -1.5px;
          }

          .favorites-hero p {
            font-size: 14px;
          }

          .favorites-container {
            padding: 35px 18px 0;
          }

          .favorites-toolbar {
            align-items: stretch;
            flex-direction: column;
            gap: 16px;
          }

          .favorites-toolbar h2 {
            font-size: 23px;
          }

          .browse-button {
            width: 100%;
            min-height: 45px;
          }

          .favorites-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 15px 11px;
          }

          .favorite-image-container {
            height: 230px;
          }

          .favorite-preview {
            opacity: 1;
            bottom: 10px;
            padding: 8px 12px;
            font-size: 12px;
          }

          .favorite-card-info {
            padding: 12px 10px 10px;
          }

          .favorite-card-info h3 {
            font-size: 13px;
            line-height: 1.5;
          }

          .favorite-card-info p {
            font-size: 10px;
            line-height: 1.5;
          }

          .favorite-card-footer {
            align-items: flex-start;
            flex-direction: column;
            padding: 11px 10px 12px;
            gap: 10px;
          }

          .favorite-actions {
            width: 100%;
            gap: 6px;
          }

          .favorite-actions button {
            padding: 8px;
          }

          .favorite-actions .favorite-download {
            flex: 1;
            font-size: 10px;
            padding: 8px 6px;
          }

          .favorite-modal-overlay {
            padding: 12px;
            align-items: center;
          }

          .favorite-modal {
            grid-template-columns: 1fr;
            width: 100%;
            max-height: 92dvh;
            overflow-y: auto;
          }

          .favorite-modal-image {
            min-height: 220px;
            max-height: 310px;
          }

          .favorite-modal-image img {
            min-height: 220px;
            max-height: 310px;
          }

          .favorite-modal-details {
            padding: 22px 18px;
          }

          .favorite-modal-details h2 {
            font-size: 22px;
            margin-top: 12px;
          }

          .favorite-metadata {
            gap: 11px;
            margin: 18px 0;
          }

          .favorites-toast {
            left: 12px;
            right: 12px;
            bottom: 12px;
            max-width: none;
            justify-content: space-between;
          }
        }

        @media (max-width: 390px) {
          .favorites-hero {
            padding: 55px 16px 42px;
          }

          .favorites-hero h1 {
            font-size: 38px;
          }

          .favorites-container {
            padding-left: 14px;
            padding-right: 14px;
          }

          .favorites-grid {
            grid-template-columns: 1fr;
            gap: 18px;
          }

          .favorite-image-container {
            height: 290px;
          }

          .favorite-card-info h3 {
            font-size: 15px;
          }

          .favorite-card-info p {
            font-size: 11px;
          }

          .favorite-card-footer {
            flex-direction: row;
            align-items: center;
          }

          .favorite-actions {
            width: auto;
          }

          .favorites-empty h3 {
            font-size: 20px;
          }

          .favorite-modal-details {
            padding: 20px 15px;
          }
        }
      `}</style>
    </main>
  );
}
