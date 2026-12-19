
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Search,
  Image as ImageIcon,
  Star,
  Monitor,
  Smartphone,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { wallpapers } from "@/data/wallpapers";

export default function AdminWallpapersPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  useEffect(() => {
    async function checkAdmin() {
      const supabase = createClient();

      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/login");
        return;
      }

      if (data.user.app_metadata?.role !== "admin") {
        router.replace("/");
        return;
      }

      setLoading(false);
    }

    checkAdmin();
  }, [router]);

  const categories = [
    "All",
    ...Array.from(new Set(wallpapers.map((item) => item.category))),
  ];

  const filteredWallpapers = useMemo(() => {
    return wallpapers.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.anime.toLowerCase().includes(search.toLowerCase()) ||
        item.character.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || item.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [search, category]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090f] px-4 text-center text-sm text-white">
        Checking administrator access...
      </div>
    );
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#09090f] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-10 lg:py-10">
      <div className="mx-auto w-full max-w-[1600px]">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm text-purple-300 transition hover:text-purple-200"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <header className="mt-7 sm:mt-8">
          <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
            <div className="shrink-0 rounded-xl bg-purple-500/15 p-2.5 text-purple-300 sm:p-3">
              <ImageIcon size={25} className="sm:h-7 sm:w-7" />
            </div>

            <div className="min-w-0">
              <h1 className="text-2xl font-bold leading-tight sm:text-3xl">
                Wallpaper Management
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-gray-400 sm:text-sm">
                Browse and manage your AnimeVerse wallpaper collection.
              </p>
            </div>
          </div>
        </header>

        <section className="mt-7 grid grid-cols-1 gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#141420] p-4 sm:p-5">
            <ImageIcon className="text-purple-400" size={22} />
            <p className="mt-3 text-xs text-gray-400 sm:text-sm">
              Total Wallpapers
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums sm:text-3xl">
              {wallpapers.length}
            </p>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#141420] p-4 sm:p-5">
            <Star className="text-yellow-400" size={22} />
            <p className="mt-3 text-xs text-gray-400 sm:text-sm">
              Average Popularity
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums sm:text-3xl">
              {Math.round(
                wallpapers.reduce(
                  (total, item) => total + item.popularity,
                  0
                ) / wallpapers.length
              )}
              %
            </p>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#141420] p-4 sm:col-span-2 sm:p-5 lg:col-span-1">
            <Monitor className="text-blue-400" size={22} />
            <p className="mt-3 text-xs text-gray-400 sm:text-sm">
              Categories
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums sm:text-3xl">
              {categories.length - 1}
            </p>
          </div>
        </section>

        <section className="mt-8 sm:mt-10">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-white/10 bg-[#141420] px-3 py-3 sm:px-4">
              <Search
                size={19}
                className="shrink-0 text-gray-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by wallpaper, anime or character..."
                className="min-w-0 w-full bg-transparent text-sm text-white outline-none placeholder:text-xs placeholder:text-gray-500 sm:placeholder:text-sm"
              />
            </div>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#141420] px-4 py-3 text-sm text-white outline-none sm:w-auto sm:min-w-[180px]"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-gray-400 sm:text-sm">
              Showing{" "}
              <span className="font-semibold text-white">
                {filteredWallpapers.length}
              </span>{" "}
              of {wallpapers.length} wallpapers
            </p>

            {search && (
              <button
                onClick={() => setSearch("")}
                className="text-xs text-purple-300 transition hover:text-purple-200"
              >
                Clear search
              </button>
            )}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 sm:mt-6 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {filteredWallpapers.map((item) => (
              <article
                key={item.id}
                className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#141420] transition duration-300 hover:border-purple-400/50"
              >
                <div
                  className="relative h-64 overflow-hidden sm:h-60 lg:h-64"
                  style={{ background: item.gradient }}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />

                  <span className="absolute left-2 top-2 max-w-[65%] truncate rounded-full bg-black/70 px-2.5 py-1 text-[10px] sm:left-3 sm:top-3 sm:px-3 sm:text-xs">
                    {item.resolution}
                  </span>

                  <span className="absolute right-2 top-2 max-w-[45%] truncate rounded-full bg-black/70 px-2.5 py-1 text-[10px] sm:right-3 sm:top-3 sm:px-3 sm:text-xs">
                    {item.category}
                  </span>
                </div>

                <div className="p-3 sm:p-4 lg:p-5">
                  <h2 className="break-words text-sm font-semibold sm:text-base lg:text-lg">
                    {item.title}
                  </h2>

                  <p className="mt-1 break-words text-xs leading-relaxed text-gray-400 sm:text-sm">
                    {item.anime} · {item.character}
                  </p>

                  <div className="mt-4 space-y-3 text-xs text-gray-400 sm:text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span>Orientation</span>
                      <span className="text-right text-white">
                        {item.orientation}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span>Popularity</span>
                      <span className="flex shrink-0 items-center gap-1 text-yellow-400">
                        <Star size={13} />
                        {item.popularity}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span>Added</span>
                      <span className="text-right text-white">
                        {item.date}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex min-w-0 items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-[10px] text-gray-400 sm:text-xs">
                    {item.orientation === "Portrait" ? (
                      <Smartphone size={15} className="shrink-0" />
                    ) : (
                      <Monitor size={15} className="shrink-0" />
                    )}
                    <span className="truncate">
                      {item.orientation} Wallpaper
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredWallpapers.length === 0 && (
            <div className="mt-8 rounded-2xl border border-white/10 bg-[#141420] px-4 py-10 text-center sm:mt-10 sm:p-10">
              <ImageIcon
                className="mx-auto text-gray-500"
                size={35}
              />
              <p className="mt-4 text-sm text-gray-300 sm:text-base">
                No wallpapers found.
              </p>
              <p className="mt-2 text-xs text-gray-500 sm:text-sm">
                Try another search or category.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
