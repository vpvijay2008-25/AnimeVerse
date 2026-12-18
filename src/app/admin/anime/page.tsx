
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
    <main className="min-h-screen bg-[#09090f] p-6 text-white md:p-10">
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-purple-300 hover:text-purple-200"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <h1 className="mt-8 text-3xl font-bold">Anime Management</h1>

      <p className="mt-2 text-gray-400">
        Browse and manage anime displayed in AnimeVerse.
      </p>

      <div className="mt-8 flex items-center gap-3 rounded-xl border border-white/10 bg-[#141420] px-4 py-3">
        <Search size={20} className="text-gray-400" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search anime..."
          className="w-full bg-transparent outline-none"
        />
      </div>

      {loading ? (
        <p className="mt-8 text-gray-400">Loading anime...</p>
      ) : (
        <>
          <p className="mt-6 text-sm text-gray-400">
            Showing {filteredAnime.length} anime entries
          </p>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredAnime.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#141420]"
              >
                <img
                  src={item.coverImage.large}
                  alt={item.title.english || item.title.romaji}
                  className="h-64 w-full object-cover"
                />

                <div className="p-4">
                  <h2 className="font-semibold">
                    {item.title.english || item.title.romaji}
                  </h2>

                  <p className="mt-2 text-sm text-gray-400">
                    Episodes: {item.episodes ?? "Unknown"}
                  </p>

                  <p className="mt-1 text-sm text-gray-400">
                    Score: {item.averageScore ?? "Not rated"}
                  </p>

                  <Link
                    href={`/anime/${item.id}`}
                    className="mt-4 inline-flex items-center gap-2 text-sm text-purple-300 hover:text-purple-200"
                  >
                    View Anime <ExternalLink size={15} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
