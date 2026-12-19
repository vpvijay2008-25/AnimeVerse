
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Article = {
  id: string;
  title: string;
  description: string;
  link: string;
  date: string;
  image: string;
  source: string;
};

export default function AdminNewsPage() {
  const router = useRouter();

  const [articles, setArticles] = useState<Article[]>([]);
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function checkAdmin() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/login");
      return false;
    }

    if (user.app_metadata?.role !== "admin") {
      router.replace("/");
      return false;
    }

    return true;
  }

  async function loadNews() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/news", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error("Unable to load anime news.");
      }

      setArticles(result.articles || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function initialize() {
      const allowed = await checkAdmin();

      if (allowed) {
        await loadNews();
      }
    }

    initialize();
  }, []);

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      const matchesSearch =
        article.title.toLowerCase().includes(search.toLowerCase()) ||
        article.description.toLowerCase().includes(search.toLowerCase());

      const matchesSource =
        source === "All" || article.source === source;

      return matchesSearch && matchesSource;
    });
  }, [articles, search, source]);

  function formatDate(date: string) {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString();
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#090914] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-10 lg:py-10">
      <div className="mx-auto w-full max-w-[1500px]">

        <button
          onClick={() => router.push("/admin")}
          className="mb-6 inline-flex items-center gap-2 text-sm text-purple-400 transition hover:text-purple-300 sm:text-base"
        >
          ← Back to Dashboard
        </button>

        {/* Page Heading */}
        <div className="mb-7 flex min-w-0 flex-col gap-4 sm:mb-8 sm:gap-5 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-widest text-purple-400 sm:text-sm">
              ANIMEVERSE ADMIN
            </p>

            <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl md:text-4xl">
              News Management
            </h1>

            <p className="mt-2 text-xs leading-relaxed text-gray-400 sm:text-sm md:text-base">
              Monitor the latest anime news from external publishers.
            </p>
          </div>

          <button
            onClick={loadNews}
            disabled={loading}
            className="w-full rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold transition hover:bg-purple-700 disabled:opacity-50 sm:text-base md:w-auto md:shrink-0"
          >
            {loading ? "Refreshing..." : "↻ Refresh News"}
          </button>
        </div>

        {/* Statistics */}
        <section className="mb-7 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:mb-8 sm:gap-4 lg:grid-cols-3">

          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#151526] p-4 sm:p-6">
            <p className="text-xs text-gray-400 sm:text-sm">
              Total Articles
            </p>
            <h2 className="mt-2 text-2xl font-bold tabular-nums sm:text-3xl">
              {articles.length}
            </h2>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#151526] p-4 sm:p-6">
            <p className="text-xs text-gray-400 sm:text-sm">
              News Sources
            </p>
            <h2 className="mt-2 text-2xl font-bold tabular-nums sm:text-3xl">
              2
            </h2>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#151526] p-4 min-[480px]:col-span-2 sm:p-6 lg:col-span-1">
            <p className="text-xs text-gray-400 sm:text-sm">
              Filtered Articles
            </p>
            <h2 className="mt-2 text-2xl font-bold tabular-nums sm:text-3xl">
              {filteredArticles.length}
            </h2>
          </div>

        </section>

        {/* Search and Filter */}
        <section className="mb-7 rounded-2xl border border-white/10 bg-[#151526] p-3 sm:mb-8 sm:p-5">
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search anime news..."
              className="w-full min-w-0 rounded-xl border border-white/10 bg-[#090914] px-4 py-3 text-sm outline-none transition focus:border-purple-500 sm:text-base"
            />

            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full min-w-0 rounded-xl border border-white/10 bg-[#090914] px-4 py-3 text-sm outline-none transition focus:border-purple-500 sm:text-base"
            >
              <option value="All">All News Sources</option>
              <option value="Crunchyroll News">Crunchyroll News</option>
              <option value="Anime News Network">Anime News Network</option>
            </select>

          </div>
        </section>

        {/* News Articles */}
        {loading ? (
          <div className="py-16 text-center text-sm text-gray-400">
            Loading anime news...
          </div>
        ) : error ? (
          <div className="px-4 py-12 text-center sm:py-16">
            <p className="mb-4 break-words text-sm text-red-400">
              {error}
            </p>
            <button
              onClick={loadNews}
              className="rounded-lg bg-purple-600 px-5 py-2.5 text-sm transition hover:bg-purple-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="py-16 text-center text-sm text-gray-400">
            No news articles found.
          </div>
        ) : (
          <div className="grid min-w-0 grid-cols-1 gap-4 min-[520px]:grid-cols-2 sm:gap-5 xl:grid-cols-3">

            {filteredArticles.map((article) => (
              <article
                key={article.id}
                className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#151526] transition duration-300 hover:border-purple-500/60"
              >
                {article.image ? (
                  <img
                    src={article.image}
                    alt={article.title}
                    loading="lazy"
                    className="h-48 w-full object-cover sm:h-52"
                  />
                ) : (
                  <div className="flex h-48 w-full items-center justify-center bg-gradient-to-br from-purple-900 to-[#151526] sm:h-52">
                    <span className="text-4xl">✦</span>
                  </div>
                )}

                <div className="min-w-0 p-3 sm:p-5">

                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="max-w-full break-words rounded-full bg-purple-500/10 px-3 py-1 text-[10px] text-purple-300 sm:text-xs">
                      {article.source}
                    </span>

                    <span className="text-[10px] text-gray-500 sm:text-xs">
                      {formatDate(article.date)}
                    </span>
                  </div>

                  <h2 className="mb-3 break-words text-sm font-bold leading-snug sm:text-lg">
                    {article.title}
                  </h2>

                  <p className="line-clamp-3 break-words text-xs leading-relaxed text-gray-400 sm:text-sm">
                    {article.description}
                  </p>

                  <a
                    href={article.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-block break-words text-xs font-semibold text-purple-400 transition hover:text-purple-300 sm:text-sm"
                  >
                    Read Original Article →
                  </a>

                </div>
              </article>
            ))}

          </div>
        )}

      </div>
    </main>
  );
}
