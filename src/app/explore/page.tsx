
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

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
  description: string;
  genres: string[];
  averageScore: number | null;
  episodes: number | null;
  seasonYear: number | null;
  siteUrl: string;
};

type WatchStatus = "Plan to Watch" | "Watching" | "Completed";

type WatchlistItem = {
  anime_id: number;
  status: WatchStatus;
};

export default function ExplorePage() {
  const supabase = useMemo(() => createClient(), []);

  const [anime, setAnime] = useState<Anime[]>([]);
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [loading, setLoading] = useState(true);

  const [userId, setUserId] = useState<string | null>(null);
  const [favourites, setFavourites] = useState<number[]>([]);
  const [busyAnime, setBusyAnime] = useState<number[]>([]);
  const [message, setMessage] = useState("");

  const [watchlist, setWatchlist] = useState<
    Record<number, WatchStatus>
  >({});
  const [watchlistBusy, setWatchlistBusy] = useState<number[]>([]);

  const watchStatuses: WatchStatus[] = [
    "Plan to Watch",
    "Watching",
    "Completed",
  ];

  // Load user, favourites, watchlist and anime.
  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const {
          data: userData,
          error: userError,
        } = await supabase.auth.getUser();

        if (!active) return;

        if (userError) {
          console.error("User loading error:", userError.message);
        }

        const currentUser = userData.user;

        if (currentUser) {
          setUserId(currentUser.id);

          const { data: savedAnime, error: favouriteError } =
            await supabase
              .from("favourite_anime")
              .select("anime_id")
              .eq("user_id", currentUser.id);

          if (!active) return;

          if (favouriteError) {
            console.error("Favourite loading error:", favouriteError);
          } else {
            setFavourites(
              savedAnime?.map((item) => item.anime_id) || []
            );
          }

          const { data: savedWatchlist, error: watchlistError } =
            await supabase
              .from("anime_watchlist")
              .select("anime_id, status")
              .eq("user_id", currentUser.id);

          if (!active) return;

          if (watchlistError) {
            console.error("Watchlist loading error:", watchlistError);
            setMessage("Unable to load your anime watchlist.");
          } else {
            const watchlistMap: Record<number, WatchStatus> = {};

            savedWatchlist?.forEach((item: WatchlistItem) => {
              watchlistMap[item.anime_id] = item.status;
            });

            setWatchlist(watchlistMap);
          }
        }

        const response = await fetch("/api/anime");

        if (!response.ok) {
          throw new Error("Unable to fetch anime.");
        }

        const data = await response.json();

        if (!active) return;

        if (data.success) {
          setAnime(data.anime);
        } else {
          setMessage("Unable to load anime. Please try again.");
        }
      } catch (error) {
        console.error("Loading error:", error);

        if (active) {
          setMessage("Something went wrong while loading anime.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [supabase]);

  // Add or remove an anime from favourites.
  async function handleFavourite(item: Anime) {
    if (!userId) {
      setMessage("Please log in to save your favourite anime.");
      return;
    }

    setBusyAnime((previous) => [...previous, item.id]);
    setMessage("");

    const isFavourite = favourites.includes(item.id);

    try {
      if (isFavourite) {
        const { error } = await supabase
          .from("favourite_anime")
          .delete()
          .eq("user_id", userId)
          .eq("anime_id", item.id);

        if (error) throw error;

        setFavourites((previous) =>
          previous.filter((id) => id !== item.id)
        );

        setMessage("Anime removed from favourites.");
      } else {
        const { error } = await supabase
          .from("favourite_anime")
          .insert({
            user_id: userId,
            anime_id: item.id,
            anime_title: item.title.english || item.title.romaji,
            anime_image:
              item.coverImage.extraLarge || item.coverImage.large,
          });

        if (error) throw error;

        setFavourites((previous) => [...previous, item.id]);

        setMessage("Anime added to favourites!");
      }
    } catch (error) {
      console.error("Favourite update error:", error);
      setMessage("Unable to update favourites. Please try again.");
    } finally {
      setBusyAnime((previous) =>
        previous.filter((id) => id !== item.id)
      );
    }
  }

  // Add an anime to the watchlist or change its status.
  async function handleWatchlist(
    item: Anime,
    status: WatchStatus
  ) {
    if (!userId) {
      setMessage("Please log in to create your anime watchlist.");
      return;
    }

    setWatchlistBusy((previous) => [...previous, item.id]);
    setMessage("");

    try {
      const { error } = await supabase
        .from("anime_watchlist")
        .upsert(
          {
            user_id: userId,
            anime_id: item.id,
            anime_title: item.title.english || item.title.romaji,
            anime_image:
              item.coverImage.extraLarge || item.coverImage.large,
            status,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "user_id,anime_id",
          }
        );

      if (error) throw error;

      setWatchlist((previous) => ({
        ...previous,
        [item.id]: status,
      }));

      setMessage(
        `${item.title.english || item.title.romaji} added to ${status}.`
      );
    } catch (error) {
      console.error("Watchlist update error:", error);
      setMessage("Unable to update your watchlist. Please try again.");
    } finally {
      setWatchlistBusy((previous) =>
        previous.filter((id) => id !== item.id)
      );
    }
  }

  // Remove an anime from the watchlist.
  async function removeFromWatchlist(item: Anime) {
    if (!userId) {
      setMessage("Please log in to manage your watchlist.");
      return;
    }

    setWatchlistBusy((previous) => [...previous, item.id]);
    setMessage("");

    try {
      const { error } = await supabase
        .from("anime_watchlist")
        .delete()
        .eq("user_id", userId)
        .eq("anime_id", item.id);

      if (error) throw error;

      setWatchlist((previous) => {
        const updated = { ...previous };
        delete updated[item.id];
        return updated;
      });

      setMessage("Anime removed from your watchlist.");
    } catch (error) {
      console.error("Watchlist removal error:", error);
      setMessage("Unable to remove anime from your watchlist.");
    } finally {
      setWatchlistBusy((previous) =>
        previous.filter((id) => id !== item.id)
      );
    }
  }

  const genres = [
    "All",
    "Action",
    "Adventure",
    "Comedy",
    "Drama",
    "Fantasy",
    "Romance",
    "Supernatural",
    "Mystery",
  ];

  // Search and genre filtering.
  const filteredAnime = anime.filter((item) => {
    const title = item.title.english || item.title.romaji;

    const matchesSearch = title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesGenre =
      selectedGenre === "All" ||
      item.genres.includes(selectedGenre);

    return matchesSearch && matchesGenre;
  });

  return (
    <main className="min-h-screen bg-[#09090f] text-white px-4 sm:px-6 py-8 sm:py-12">
      <div className="max-w-7xl mx-auto w-full">

        {/* Page heading */}
        <div className="mb-8 sm:mb-10">
          <p className="text-purple-400 uppercase tracking-widest text-xs sm:text-sm mb-3">
            Discover Anime
          </p>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 leading-tight">
            Explore AnimeVerse
          </h1>

          <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
            Discover popular anime from around the world.
          </p>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="Search your favourite anime..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full min-w-0 p-3 sm:p-4 mb-6 sm:mb-8 text-sm sm:text-base rounded-xl bg-[#171722] border border-gray-700 outline-none focus:border-purple-500"
        />

        {/* Genre filters */}
        <div className="flex flex-wrap gap-2 sm:gap-3 mb-7 sm:mb-10">
          {genres.map((genre) => (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              className={`px-3 sm:px-5 py-2 rounded-full text-xs sm:text-sm transition ${
                selectedGenre === genre
                  ? "bg-purple-600 text-white"
                  : "bg-[#171722] text-gray-300 hover:bg-purple-900"
              }`}
            >
              {genre}
            </button>
          ))}
        </div>

        {/* Status message */}
        {message && (
          <div className="mb-6 rounded-lg bg-[#171722] border border-purple-500 p-3 sm:p-4 text-xs sm:text-sm text-purple-300">
            {message}

            {!userId && (
              <Link
                href="/login"
                className="ml-2 underline text-white"
              >
                Login here
              </Link>
            )}

            <button
              onClick={() => setMessage("")}
              className="float-right text-gray-400 hover:text-white"
              aria-label="Close message"
            >
              ✕
            </button>
          </div>
        )}

        {/* Anime cards */}
        {loading ? (
          <p className="text-center text-gray-400 py-20">
            Loading anime...
          </p>
        ) : filteredAnime.length === 0 ? (
          <p className="text-center text-gray-400 py-20">
            No anime found. Try another search.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-5 lg:gap-6">
            {filteredAnime.map((item) => {
              const isFavourite = favourites.includes(item.id);
              const isBusy = busyAnime.includes(item.id);

              const currentStatus = watchlist[item.id];
              const isWatchlistBusy = watchlistBusy.includes(item.id);

              return (
                <div
                  key={item.id}
                  className="min-w-0 bg-[#171722] rounded-xl overflow-hidden border border-gray-800 hover:border-purple-500 transition"
                >
                  <img
                    src={
                      item.coverImage.extraLarge ||
                      item.coverImage.large
                    }
                    alt={item.title.english || item.title.romaji}
                    className="w-full h-48 sm:h-56 md:h-64 object-cover"
                  />

                  <div className="p-2 sm:p-4">
                    <h2 className="font-semibold text-xs sm:text-sm mb-2 line-clamp-2">
                      {item.title.english || item.title.romaji}
                    </h2>

                    <p className="text-[10px] sm:text-xs text-gray-400 mb-2">
                      {item.seasonYear || "Year unavailable"} ·{" "}
                      {item.episodes ?? "?"} episodes
                    </p>

                    <p className="text-[10px] sm:text-xs text-yellow-400 mb-3">
                      ★ {item.averageScore ?? "Not rated"}/100
                    </p>

                    {/* Anime details */}
                    <Link
                      href={`/anime/${item.id}`}
                      className="block text-center bg-purple-600 hover:bg-purple-700 rounded-lg py-2 text-[10px] sm:text-xs font-semibold mb-2"
                    >
                      View Details
                    </Link>

                    {/* Favourite button */}
                    <button
                      onClick={() => handleFavourite(item)}
                      disabled={isBusy}
                      className={`w-full rounded-lg py-2 px-1 text-[10px] sm:text-xs font-semibold transition mb-3 ${
                        isFavourite
                          ? "bg-pink-600 hover:bg-pink-700 text-white"
                          : "bg-[#292938] hover:bg-pink-900 text-gray-200"
                      } disabled:opacity-50`}
                    >
                      {isBusy
                        ? "Please wait..."
                        : isFavourite
                        ? "♥ Remove Favourite"
                        : "♡ Add to Favourites"}
                    </button>

                    {/* Watchlist section */}
                    <div className="border-t border-gray-700 pt-3">
                      <p className="text-[10px] sm:text-xs text-purple-300 font-semibold mb-2">
                        MY WATCHLIST
                      </p>

                      {!currentStatus ? (
                        <button
                          onClick={() =>
                            handleWatchlist(item, "Plan to Watch")
                          }
                          disabled={isWatchlistBusy}
                          className="w-full rounded-lg py-2 px-1 text-[10px] sm:text-xs font-semibold bg-purple-700 hover:bg-purple-600 transition disabled:opacity-50"
                        >
                          {isWatchlistBusy
                            ? "Please wait..."
                            : "+ Add to Watchlist"}
                        </button>
                      ) : (
                        <>
                          <select
                            value={currentStatus}
                            onChange={(e) =>
                              handleWatchlist(
                                item,
                                e.target.value as WatchStatus
                              )
                            }
                            disabled={isWatchlistBusy}
                            className="w-full min-w-0 rounded-lg p-2 text-[10px] sm:text-xs bg-[#292938] border border-purple-500 outline-none mb-2 disabled:opacity-50"
                          >
                            {watchStatuses.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>

                          <button
                            onClick={() => removeFromWatchlist(item)}
                            disabled={isWatchlistBusy}
                            className="w-full rounded-lg py-2 px-1 text-[10px] sm:text-xs font-semibold bg-red-950 hover:bg-red-800 text-red-200 transition disabled:opacity-50"
                          >
                            {isWatchlistBusy
                              ? "Please wait..."
                              : "Remove from Watchlist"}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
