
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ArrowLeft, Search, ExternalLink } from "lucide-react";

type Anime = {
  id: number;
  title: {
    romaji: string;
    english: string | null;
  };
  coverImage: {
    large: string;
  };
  averageScore: number | null;
  episodes: number | null;
};

export default function AdminAnimePage() {
  const router = useRouter();
  const supabase = createClient();

  const [anime, setAnime] = useState<Anime[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnime() {
      const { data } = await supabase.auth.getUser();

      if (!data.user) {
        router.replace("/login");
        return;
      }

      if (data.user.app_metadata?.role !== "admin") {
        router.replace("/");
        return;
      }

      try {
        const response = await fetch("/api/anime");
        const result = await response.json();

        if (result.success) {
          setAnime(result.anime);
        }
      } catch (error) {
        console.error("Anime loading error:", error);
      } finally {
        setLoading(false);
      }
    }

    loadAnime();
  }, [router]);

  const filteredAnime = anime.filter((item) =>
    (item.title.english || item.title.romaji)
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#09090f] px-4 py-7 sm:px-6 sm:py-10 md:px-10 text-white">
      <div className="mx-auto w-full max-w-7xl min-w-0">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm text-purple-300 hover:text-purple-200"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mt-7 sm:mt-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-400">
            Control Center
          </p>

          <h1 className="mt-3 text-3xl sm:text-4xl font-bold leading-tight">
            Anime Management
          </h1>

          <p className="mt-2 text-sm text-gray-400 leading-relaxed">
            Browse and manage anime displayed in AnimeVerse.
          </p>
        </div>

        {/* SEARCH */}
        <div className="mt-7 sm:mt-8 flex w-full min-w-0 items-center gap-3 rounded-xl border border-white/10 bg-[#141420] px-4 py-3">
          <Search size={20} className="shrink-0 text-gray-400" />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search anime..."
            className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-gray-500"
          />
        </div>

        {loading ? (
          <p className="mt-8 text-center text-sm text-gray-400">
            Loading anime...
          </p>
        ) : (
          <>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-400">
                Showing {filteredAnime.length} anime entries
              </p>

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="self-start text-xs text-purple-300 hover:text-white"
                >
                  Clear search
                </button>
              )}
            </div>

            {filteredAnime.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-gray-800 bg-[#141420] p-8 text-center">
                <p className="text-gray-300 font-semibold">
                  No anime found.
                </p>
                <p className="mt-2 text-sm text-gray-500">
                  Try searching with another anime title.
                </p>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                {filteredAnime.map((item) => (
                  <article
                    key={item.id}
                    className="min-w-0 overflow-hidden rounded-xl sm:rounded-2xl border border-white/10 bg-[#141420] transition hover:border-purple-500/50"
                  >
                    <Link
                      href={`/anime/${item.id}`}
                      className="block overflow-hidden"
                    >
                      <img
                        src={item.coverImage.large}
                        alt={item.title.english || item.title.romaji}
                        loading="lazy"
                        className="h-52 w-full object-cover transition duration-300 hover:scale-105 sm:h-64"
                      />
                    </Link>

                    <div className="p-3 sm:p-4">
                      <h2 className="min-h-10 line-clamp-2 text-xs sm:text-sm font-semibold leading-relaxed">
                        {item.title.english || item.title.romaji}
                      </h2>

                      <div className="mt-3 space-y-2">
                        <p className="text-[10px] sm:text-sm text-gray-400">
                          Episodes: {item.episodes ?? "Unknown"}
                        </p>

                        <p className="text-[10px] sm:text-sm text-gray-400">
                          Score: {item.averageScore ?? "Not rated"}
                        </p>
                      </div>

                      <Link
                        href={`/anime/${item.id}`}
                        className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-purple-600/15 border border-purple-500/20 px-2 py-2.5 text-[10px] sm:text-sm font-semibold text-purple-300 transition hover:bg-purple-600 hover:text-white"
                      >
                        View Anime
                        <ExternalLink size={14} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
