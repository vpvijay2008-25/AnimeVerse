
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type WatchStatus = "Plan to Watch" | "Watching" | "Completed";

type WatchlistItem = {
  id: number;
  anime_id: number;
  anime_title: string;
  anime_image: string | null;
  status: WatchStatus;
};

const statuses: WatchStatus[] = [
  "Plan to Watch",
  "Watching",
  "Completed",
];

export default function WatchlistPage() {
  const supabase = useMemo(() => createClient(), []);

  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [busyIds, setBusyIds] = useState<number[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadWatchlist() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;
        if (!active) return;

        if (!user) {
          setUserId(null);
          setItems([]);
          return;
        }

        setUserId(user.id);

        const { data, error } = await supabase
          .from("anime_watchlist")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (error) throw error;

        if (active) {
          setItems((data || []) as WatchlistItem[]);
        }
      } catch (error) {
        console.error("Watchlist loading error:", error);

        if (active) {
          setMessage("Unable to load your watchlist. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadWatchlist();

    return () => {
      active = false;
    };
  }, [supabase]);

  async function changeStatus(
    item: WatchlistItem,
    status: WatchStatus
  ) {
    if (!userId) return;

    setBusyIds((previous) => [...previous, item.anime_id]);
    setMessage("");

    try {
      const { error } = await supabase
        .from("anime_watchlist")
        .update({
          status,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", userId)
        .eq("anime_id", item.anime_id);

      if (error) throw error;

      setItems((previous) =>
        previous.map((anime) =>
          anime.anime_id === item.anime_id
            ? { ...anime, status }
            : anime
        )
      );

      setMessage(`${item.anime_title} moved to ${status}.`);
    } catch (error) {
      console.error("Status update error:", error);
      setMessage("Unable to update anime status.");
    } finally {
      setBusyIds((previous) =>
        previous.filter((id) => id !== item.anime_id)
      );
    }
  }

  async function removeAnime(item: WatchlistItem) {
    if (!userId) return;

    setBusyIds((previous) => [...previous, item.anime_id]);
    setMessage("");

    try {
      const { error } = await supabase
        .from("anime_watchlist")
        .delete()
        .eq("user_id", userId)
        .eq("anime_id", item.anime_id);

      if (error) throw error;

      setItems((previous) =>
        previous.filter(
          (anime) => anime.anime_id !== item.anime_id
        )
      );

      setMessage(`${item.anime_title} removed from your watchlist.`);
    } catch (error) {
      console.error("Watchlist removal error:", error);
      setMessage("Unable to remove this anime.");
    } finally {
      setBusyIds((previous) =>
        previous.filter((id) => id !== item.anime_id)
      );
    }
  }

  const planToWatch = items.filter(
    (item) => item.status === "Plan to Watch"
  );

  const watching = items.filter(
    (item) => item.status === "Watching"
  );

  const completed = items.filter(
    (item) => item.status === "Completed"
  );

  function renderSection(
    title: WatchStatus,
    description: string,
    animeList: WatchlistItem[],
    color: string
  ) {
    return (
      <section className="mb-10 sm:mb-14 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5 sm:mb-6">
          <div className="min-w-0">
            <h2 className={`text-xl sm:text-2xl font-bold ${color}`}>
              {title}
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              {description}
            </p>
          </div>

          <span className="self-start rounded-full bg-[#242435] px-4 py-2 text-xs sm:text-sm whitespace-nowrap">
            {animeList.length} anime
          </span>
        </div>

        {animeList.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-700 bg-[#14141e] p-6 sm:p-8 text-center">
            <p className="text-sm text-gray-400">
              No anime in this section yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {animeList.map((item) => {
              const isBusy = busyIds.includes(item.anime_id);

              return (
                <article
                  key={item.anime_id}
                  className="min-w-0 overflow-hidden rounded-xl border border-gray-800 bg-[#171722] hover:border-purple-500 transition"
                >
                  {item.anime_image ? (
                    <Link href={`/anime/${item.anime_id}`}>
                      <img
                        src={item.anime_image}
                        alt={item.anime_title}
                        className="h-64 sm:h-64 w-full object-cover"
                      />
                    </Link>
                  ) : (
                    <div className="h-64 flex items-center justify-center bg-[#292938] text-gray-400 text-sm text-center px-3">
                      No image available
                    </div>
                  )}

                  <div className="p-3 sm:p-4">
                    <h3 className="font-semibold text-xs sm:text-sm line-clamp-2 mb-3 min-h-9">
                      {item.anime_title}
                    </h3>

                    <Link
                      href={`/anime/${item.anime_id}`}
                      className="block text-center rounded-lg bg-purple-600 hover:bg-purple-700 py-2.5 text-xs font-semibold mb-3"
                    >
                      View Anime
                    </Link>

                    <label className="block text-xs text-gray-400 mb-2">
                      Change Status
                    </label>

                    <select
                      value={item.status}
                      disabled={isBusy}
                      onChange={(e) =>
                        changeStatus(
                          item,
                          e.target.value as WatchStatus
                        )
                      }
                      className="w-full min-w-0 rounded-lg bg-[#292938] border border-gray-700 p-2.5 text-xs outline-none focus:border-purple-500 mb-3 disabled:opacity-50"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => removeAnime(item)}
                      disabled={isBusy}
                      className="w-full rounded-lg bg-red-950 hover:bg-red-800 text-red-200 py-2.5 text-xs font-semibold transition disabled:opacity-50"
                    >
                      {isBusy ? "Please wait..." : "Remove"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    );
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#09090f] text-white px-4 sm:px-6 py-8 sm:py-12">
      <div className="max-w-7xl mx-auto w-full min-w-0">

        <div className="mb-8 sm:mb-10">
          <p className="text-purple-400 uppercase tracking-widest text-xs sm:text-sm mb-3">
            Your Personal Collection
          </p>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 leading-tight">
            My <span className="text-purple-400">Watchlist.</span>
          </h1>

          <p className="text-sm sm:text-base text-gray-400 leading-relaxed max-w-2xl">
            Keep track of every anime you plan to watch, are watching,
            or have completed.
          </p>
        </div>

        {!userId && !loading ? (
          <div className="rounded-2xl border border-gray-800 bg-[#171722] p-6 sm:p-10 text-center">
            <h2 className="text-xl sm:text-2xl font-bold mb-3">
              Login to view your watchlist
            </h2>

            <p className="text-sm sm:text-base text-gray-400 mb-6">
              Your personal anime collection is available after logging in.
            </p>

            <Link
              href="/login"
              className="inline-block rounded-lg bg-purple-600 hover:bg-purple-700 px-7 py-3 font-semibold text-sm sm:text-base"
            >
              Login
            </Link>
          </div>
        ) : loading ? (
          <p className="text-center text-gray-400 py-20">
            Loading your watchlist...
          </p>
        ) : (
          <>
            {/* Statistics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-9 sm:mb-12">
              <div className="rounded-xl bg-[#171722] border border-gray-800 p-4 sm:p-6">
                <p className="text-gray-400 text-xs sm:text-sm">Total Anime</p>
                <h2 className="text-2xl sm:text-3xl font-bold mt-2">
                  {items.length}
                </h2>
              </div>

              <div className="rounded-xl bg-[#171722] border border-gray-800 p-4 sm:p-6">
                <p className="text-gray-400 text-xs sm:text-sm">Plan to Watch</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-blue-400 mt-2">
                  {planToWatch.length}
                </h2>
              </div>

              <div className="rounded-xl bg-[#171722] border border-gray-800 p-4 sm:p-6">
                <p className="text-gray-400 text-xs sm:text-sm">Watching</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-purple-400 mt-2">
                  {watching.length}
                </h2>
              </div>

              <div className="rounded-xl bg-[#171722] border border-gray-800 p-4 sm:p-6">
                <p className="text-gray-400 text-xs sm:text-sm">Completed</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-green-400 mt-2">
                  {completed.length}
                </h2>
              </div>
            </div>

            {message && (
              <div className="mb-7 sm:mb-8 rounded-lg border border-purple-500 bg-[#171722] p-3 sm:p-4 text-xs sm:text-sm text-purple-300 overflow-hidden">
                <div className="flex items-start justify-between gap-3">
                  <span className="min-w-0 break-words">{message}</span>
                  <button
                    onClick={() => setMessage("")}
                    className="shrink-0 text-gray-400 hover:text-white"
                    aria-label="Dismiss message"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}

            {items.length === 0 ? (
              <div className="rounded-2xl border border-gray-800 bg-[#171722] p-7 sm:p-12 text-center">
                <h2 className="text-xl sm:text-2xl font-bold mb-3">
                  Your watchlist is empty
                </h2>

                <p className="text-sm sm:text-base text-gray-400 mb-6">
                  Explore anime and add your first title to your watchlist.
                </p>

                <Link
                  href="/explore"
                  className="inline-block rounded-lg bg-purple-600 hover:bg-purple-700 px-7 py-3 font-semibold text-sm sm:text-base"
                >
                  Explore Anime
                </Link>
              </div>
            ) : (
              <>
                {renderSection(
                  "Plan to Watch",
                  "Anime waiting for your next watch session.",
                  planToWatch,
                  "text-blue-400"
                )}

                {renderSection(
                  "Watching",
                  "Anime you are currently enjoying.",
                  watching,
                  "text-purple-400"
                )}

                {renderSection(
                  "Completed",
                  "Anime you have finished watching.",
                  completed,
                  "text-green-400"
                )}
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
