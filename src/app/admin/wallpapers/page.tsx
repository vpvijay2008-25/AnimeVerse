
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
      <div className="min-h-screen bg-[#09090f] flex items-center justify-center text-white">
        Checking administrator access...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090f] p-6 text-white md:p-10">
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-purple-300 hover:text-purple-200"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <header className="mt-8">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-purple-500/15 p-3 text-purple-300">
            <ImageIcon size={28} />
          </div>

          <div>
            <h1 className="text-3xl font-bold">
              Wallpaper Management
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Browse and manage your AnimeVerse wallpaper collection.
            </p>
          </div>
        </div>
      </header>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#141420] p-5">
          <ImageIcon className="text-purple-400" />
          <p className="mt-3 text-sm text-gray-400">Total Wallpapers</p>
          <p className="mt-1 text-2xl font-bold">{wallpapers.length}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#141420] p-5">
          <Star className="text-yellow-400" />
          <p className="mt-3 text-sm text-gray-400">Average Popularity</p>
          <p className="mt-1 text-2xl font-bold">
            {Math.round(
              wallpapers.reduce((total, item) => total + item.popularity, 0) /
                wallpapers.length
            )}
            %
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#141420] p-5">
          <Monitor className="text-blue-400" />
          <p className="mt-3 text-sm text-gray-400">Categories</p>
          <p className="mt-1 text-2xl font-bold">
            {categories.length - 1}
          </p>
        </div>
      </section>

      <section className="mt-10">
        <div className="flex flex-col gap-4 md:flex-row">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-white/10 bg-[#141420] px-4 py-3">
            <Search size={20} className="text-gray-400" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by wallpaper, anime or character..."
              className="w-full bg-transparent text-white outline-none placeholder:text-gray-500"
            />
          </div>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-xl border border-white/10 bg-[#141420] px-4 py-3 text-white outline-none"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <p className="mt-5 text-sm text-gray-400">
          Showing {filteredWallpapers.length} of {wallpapers.length} wallpapers
        </p>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredWallpapers.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-2xl border border-white/10 bg-[#141420] transition hover:border-purple-400/50"
            >
              <div
                className="relative h-64 overflow-hidden"
                style={{ background: item.gradient }}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />

                <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs">
                  {item.resolution}
                </span>

                <span className="absolute right-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs">
                  {item.category}
                </span>
              </div>

              <div className="p-5">
                <h2 className="text-lg font-semibold">{item.title}</h2>

                <p className="mt-1 text-sm text-gray-400">
                  {item.anime} · {item.character}
                </p>

                <div className="mt-4 space-y-2 text-sm text-gray-400">
                  <div className="flex justify-between">
                    <span>Orientation</span>
                    <span className="text-white">{item.orientation}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Popularity</span>
                    <span className="flex items-center gap-1 text-yellow-400">
                      <Star size={14} />
                      {item.popularity}%
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Added</span>
                    <span className="text-white">{item.date}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs text-gray-400">
                  {item.orientation === "Portrait" ? (
                    <Smartphone size={15} />
                  ) : (
                    <Monitor size={15} />
                  )}
                  {item.orientation} Wallpaper
                </div>
              </div>
            </article>
          ))}
        </div>

        {filteredWallpapers.length === 0 && (
          <div className="mt-10 rounded-2xl border border-white/10 bg-[#141420] p-10 text-center">
            <ImageIcon className="mx-auto text-gray-500" size={35} />
            <p className="mt-4 text-gray-300">No wallpapers found.</p>
            <p className="mt-2 text-sm text-gray-500">
              Try another search or category.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
