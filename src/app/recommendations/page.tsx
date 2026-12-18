
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Sparkles, Star, Heart, RefreshCw } from "lucide-react";

type Anime = {
  id: number;
  title: {
    romaji: string;
    english: string | null;
  };
  coverImage: {
    large: string;
    extraLarge: string;
  };
  genres: string[];
  averageScore: number | null;
};

export default function RecommendationsPage() {
  const supabase = useMemo(() => createClient(), []);

  const [anime, setAnime] = useState<Anime[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [preferredGenres, setPreferredGenres] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    async function loadRecommendations() {
      setLoading(true);

      try {
        const { data: userData } = await supabase.auth.getUser();
        const currentUser = userData.user;

        if (!currentUser) {
          setMessage("Please log in to receive personalized anime recommendations.");
          return;
        }

        setUserId(currentUser.id);

        const { data: favorites, error: favoriteError } = await supabase
          .from("favourite_anime")
          .select("anime_id")
          .eq("user_id", currentUser.id);

        if (favoriteError) throw favoriteError;

        const ids = (favorites || []).map((item) => item.anime_id);
        setFavoriteIds(ids);

        const response = await fetch("/api/anime");

        if (!response.ok) {
          throw new Error("Could not load anime.");
        }

        const result = await response.json();

        if (!result.success || !Array.isArray(result.anime)) {
          throw new Error("Invalid anime response.");
        }

        const allAnime: Anime[] = result.anime;
        setAnime(allAnime);

        const genreCounts: Record<string, number> = {};

        allAnime.forEach((item) => {
          if (ids.includes(item.id)) {
            item.genres.forEach((genre) => {
              genreCounts[genre] = (genreCounts[genre] || 0) + 1;
            });
          }
        });

        const genres = Object.entries(genreCounts)
          .sort((a, b) => b[1] - a[1])
          .map(([genre]) => genre);

        setPreferredGenres(genres);
      } catch (error) {
        console.error("Recommendation error:", error);
        setMessage("Unable to load recommendations. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadRecommendations();
  }, [supabase]);

  const recommendations = useMemo(() => {
    const notFavorited = anime.filter(
      (item) => !favoriteIds.includes(item.id)
    );

    if (preferredGenres.length === 0) {
      return notFavorited.slice(0, 12);
    }

    return notFavorited
      .map((item) => ({
        ...item,
        matchScore: item.genres.filter((genre) =>
          preferredGenres.includes(genre)
        ).length,
      }))
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 12);
  }, [anime, favoriteIds, preferredGenres]);

  async function addFavorite(item: Anime) {
    if (!userId) return;

    const { error } = await supabase.from("favourite_anime").insert({
      user_id: userId,
      anime_id: item.id,
      anime_title: item.title.english || item.title.romaji,
      anime_image: item.coverImage.large,
    });

    if (error) {
      setMessage(error.code === "23505"
        ? "This anime is already in your favourites."
        : error.message);
      return;
    }

    setFavoriteIds((current) => [...current, item.id]);
    setMessage("Anime added to your favourites!");
  }

  return (
    <main className="section">
      <div className="section-heading">
        <div>
          <div className="eyebrow">
            <Sparkles size={16} /> MADE FOR YOUR TASTE
          </div>
          <h2>
            Anime <span>Recommendations</span>
          </h2>
          <p>Discover anime based on your favourite genres.</p>
        </div>

        <button
          className="secondary-btn"
          onClick={() => window.location.reload()}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {loading && <p>Finding anime for you...</p>}

      {!loading && message && (
        <p className="empty-state">{message}</p>
      )}

      {!loading && userId && (
        <>
          <div className="recommendation-genres">
            <h3>Your favourite genres</h3>
            <div className="genre-list">
              {preferredGenres.length > 0 ? (
                preferredGenres.map((genre) => (
                  <span className="genre-tag" key={genre}>
                    {genre}
                  </span>
                ))
              ) : (
                <p>
                  Add some anime to your favourites to improve your
                  recommendations.
                </p>
              )}
            </div>
          </div>

          <div className="wallpaper-grid">
            {recommendations.map((item) => (
              <article className="wallpaper-card" key={item.id}>
                <Link href={`/anime/${item.id}`}>
                  <img
                    src={item.coverImage.large}
                    alt={item.title.english || item.title.romaji}
                    style={{
                      width: "100%",
                      height: "280px",
                      objectFit: "cover",
                    }}
                  />
                </Link>

                <div className="card-info">
                  <div>
                    <h3>{item.title.english || item.title.romaji}</h3>
                    <p>{item.genres.slice(0, 3).join(" · ")}</p>
                    {item.averageScore && (
                      <p>
                        <Star size={14} /> {item.averageScore / 10}/10
                      </p>
                    )}
                  </div>

                  <button
                    className="favorite-btn"
                    onClick={() => addFavorite(item)}
                    aria-label="Add to favourites"
                  >
                    <Heart size={18} />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {recommendations.length === 0 && (
            <p className="empty-state">
              No new recommendations available right now.
            </p>
          )}
        </>
      )}
    </main>
  );
}
