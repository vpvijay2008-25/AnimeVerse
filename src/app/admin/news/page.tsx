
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
    <main className="min-h-screen bg-[#090914] text-white p-6 md:p-10">
      <div className="max-w-7xl mx-auto">

        <button
          onClick={() => router.push("/admin")}
          className="mb-6 text-purple-400 hover:text-purple-300"
        >
          ← Back to Dashboard
        </button>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <p className="text-purple-400 text-sm font-semibold tracking-widest">
              ANIMEVERSE ADMIN
            </p>

            <h1 className="text-3xl md:text-4xl font-bold mt-2">
              News Management
            </h1>

            <p className="text-gray-400 mt-2">
              Monitor the latest anime news from external publishers.
            </p>
          </div>

          <button
            onClick={loadNews}
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 px-5 py-3 rounded-xl font-semibold"
          >
            {loading ? "Refreshing..." : "↻ Refresh News"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

          <div className="bg-[#151526] border border-white/10 rounded-2xl p-6">
            <p className="text-gray-400 text-sm">Total Articles</p>
            <h2 className="text-3xl font-bold mt-2">
              {articles.length}
            </h2>
          </div>

          <div className="bg-[#151526] border border-white/10 rounded-2xl p-6">
            <p className="text-gray-400 text-sm">News Sources</p>
            <h2 className="text-3xl font-bold mt-2">2</h2>
          </div>

          <div className="bg-[#151526] border border-white/10 rounded-2xl p-6">
            <p className="text-gray-400 text-sm">Filtered Articles</p>
            <h2 className="text-3xl font-bold mt-2">
              {filteredArticles.length}
            </h2>
          </div>

        </div>

        <div className="bg-[#151526] border border-white/10 rounded-2xl p-5 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search anime news..."
              className="w-full bg-[#090914] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
            />

            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full bg-[#090914] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
            >
              <option value="All">All News Sources</option>
              <option value="Crunchyroll News">Crunchyroll News</option>
              <option value="Anime News Network">Anime News Network</option>
            </select>

          </div>
        </div>

        {loading ? (
          <p className="text-center text-gray-400 py-16">
            Loading anime news...
          </p>
        ) : error ? (
          <div className="text-center py-16">
            <p className="text-red-400 mb-4">{error}</p>
            <button
              onClick={loadNews}
              className="bg-purple-600 px-5 py-2 rounded-lg"
            >
              Try Again
            </button>
          </div>
        ) : filteredArticles.length === 0 ? (
          <p className="text-center text-gray-400 py-16">
            No news articles found.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredArticles.map((article) => (
              <article
                key={article.id}
                className="bg-[#151526] border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500/60 transition"
              >
                {article.image ? (
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 bg-gradient-to-br from-purple-900 to-[#151526] flex items-center justify-center">
                    <span className="text-4xl">✦</span>
                  </div>
                )}

                <div className="p-5">
                  <div className="flex justify-between items-center gap-2 mb-3">
                    <span className="text-xs text-purple-300 bg-purple-500/10 px-3 py-1 rounded-full">
                      {article.source}
                    </span>

                    <span className="text-xs text-gray-500">
                      {formatDate(article.date)}
                    </span>
                  </div>

                  <h2 className="font-bold text-lg leading-snug mb-3">
                    {article.title}
                  </h2>

                  <p className="text-gray-400 text-sm leading-relaxed line-clamp-3">
                    {article.description}
                  </p>

                  <a
                    href={article.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-5 text-purple-400 hover:text-purple-300 font-semibold text-sm"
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
