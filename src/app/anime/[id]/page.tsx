
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

type Anime = {
  id: number;
  title: {
    romaji: string;
    english: string | null;
    native: string;
  };
  coverImage: {
    large: string;
    extraLarge: string;
  };
  bannerImage: string | null;
  description: string;
  genres: string[];
  averageScore: number | null;
  episodes: number | null;
  format: string;
  seasonYear: number | null;
  status: string;
  siteUrl: string;
  studios: {
    nodes: { name: string }[];
  };
};

function AnimeDetailsContent() {
  const params = useParams();
  const id = params.id;

  const [anime, setAnime] = useState<Anime | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    fetch(`/api/anime/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setAnime(data.anime);
        } else {
          setError(data.message || "Anime not found.");
        }
      })
      .catch(() => {
        setError("Unable to load anime details.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center">
        Loading anime details...
      </main>
    );
  }

  if (error || !anime) {
    return (
      <main className="min-h-screen bg-[#09090f] text-white flex flex-col items-center justify-center gap-4">
        <h1 className="text-3xl font-bold">Anime Not Found</h1>
        <p className="text-gray-400">{error}</p>
        <Link href="/explore" className="text-purple-400">
          Back to Explore
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090f] text-white">

      <div className="relative min-h-[350px] md:min-h-[480px]">
        {anime.bannerImage && (
          <img
            src={anime.bannerImage}
            alt={anime.title.english || anime.title.romaji}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#09090f] via-black/60 to-black/20" />

        <div className="relative max-w-7xl mx-auto px-6 pt-8">
          <Link
            href="/explore"
            className="inline-block bg-black/50 px-4 py-2 rounded-lg text-sm hover:bg-purple-700"
          >
            ← Back to Explore
          </Link>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-6 pb-16">
        <div className="flex flex-col md:flex-row gap-8 -mt-32 relative">

          <img
            src={anime.coverImage.extraLarge || anime.coverImage.large}
            alt={anime.title.english || anime.title.romaji}
            className="w-52 h-72 object-cover rounded-xl shadow-2xl border border-gray-700"
          />

          <div className="pt-2 flex-1">
            <p className="text-purple-400 text-sm uppercase tracking-widest mb-2">
              Anime Details
            </p>

            <h1 className="text-3xl md:text-5xl font-bold mb-3">
              {anime.title.english || anime.title.romaji}
            </h1>

            <p className="text-gray-400 text-lg mb-5">
              {anime.title.native}
            </p>

            <div className="flex flex-wrap gap-3 mb-6">
              <span className="bg-yellow-500/20 text-yellow-400 px-4 py-2 rounded-lg">
                ★ {anime.averageScore ?? "Not rated"}/100
              </span>

              <span className="bg-purple-500/20 text-purple-300 px-4 py-2 rounded-lg">
                {anime.format}
              </span>

              <span className="bg-gray-800 px-4 py-2 rounded-lg">
                {anime.status}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
              <div>
                <p className="text-gray-500 text-sm">Episodes</p>
                <p className="font-semibold">
                  {anime.episodes ?? "Unknown"}
                </p>
              </div>

              <div>
                <p className="text-gray-500 text-sm">Release Year</p>
                <p className="font-semibold">
                  {anime.seasonYear ?? "Unknown"}
                </p>
              </div>

              <div>
                <p className="text-gray-500 text-sm">Studios</p>
                <p className="font-semibold">
                  {anime.studios.nodes.length > 0
                    ? anime.studios.nodes
                        .map((studio) => studio.name)
                        .join(", ")
                    : "Unknown"}
                </p>
              </div>
            </div>

            <a
              href={anime.siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg font-semibold"
            >
              View on AniList ↗
            </a>
          </div>
        </div>

        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-4">
            About This Anime
          </h2>

          <p className="text-gray-300 leading-8 whitespace-pre-line">
            {anime.description.replace(/<br\s*\/?>/gi, "\n")}
          </p>
        </div>

        <div className="mt-10">
          <h2 className="text-2xl font-bold mb-4">
            Genres
          </h2>

          <div className="flex flex-wrap gap-3">
            {anime.genres.map((genre) => (
              <span
                key={genre}
                className="bg-[#20202d] border border-gray-700 px-5 py-2 rounded-full text-sm"
              >
                {genre}
              </span>
            ))}
          </div>
        </div>

      </section>
    </main>
  );
}
export default function AnimeDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center">
          Loading anime details...
        </main>
      }
    >
      <AnimeDetailsContent />
    </Suspense>
  );
}
