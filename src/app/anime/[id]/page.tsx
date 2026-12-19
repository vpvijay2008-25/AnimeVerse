
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import AnimeReviews from "@/components/AnimeReviews";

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

    setLoading(true);
    setError("");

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
      <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center px-4 text-center">
        Loading anime details...
      </main>
    );
  }

  if (error || !anime) {
    return (
      <main className="min-h-screen bg-[#09090f] text-white flex flex-col items-center justify-center gap-4 px-5 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold">
          Anime Not Found
        </h1>

        <p className="text-gray-400 text-sm sm:text-base">
          {error}
        </p>

        <Link
          href="/explore"
          className="text-purple-400 hover:text-purple-300"
        >
          Back to Explore
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#09090f] text-white">

      {/* Anime Banner */}
      <div className="relative min-h-[260px] sm:min-h-[350px] md:min-h-[480px]">

        {anime.bannerImage && (
          <img
            src={anime.bannerImage}
            alt={anime.title.english || anime.title.romaji}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#09090f] via-black/60 to-black/20" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8">
          <Link
            href="/explore"
            className="inline-block bg-black/60 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm hover:bg-purple-700 transition"
          >
            ← Back to Explore
          </Link>
        </div>
      </div>

      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16">

        {/* Main Anime Information */}
        <div className="flex flex-col md:flex-row gap-5 sm:gap-8 -mt-24 sm:-mt-32 relative min-w-0">

          {/* Anime Poster */}
          <div className="flex-shrink-0">
            <img
              src={anime.coverImage.extraLarge || anime.coverImage.large}
              alt={anime.title.english || anime.title.romaji}
              className="w-40 h-56 sm:w-52 sm:h-72 object-cover rounded-xl shadow-2xl border border-gray-700"
            />
          </div>

          {/* Anime Information */}
          <div className="pt-2 flex-1 min-w-0">

            <p className="text-purple-400 text-xs sm:text-sm uppercase tracking-widest mb-2">
              Anime Details
            </p>

            <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 leading-tight break-words">
              {anime.title.english || anime.title.romaji}
            </h1>

            <p className="text-gray-400 text-sm sm:text-lg mb-5 break-words">
              {anime.title.native}
            </p>

            {/* Anime Badges */}
            <div className="flex flex-wrap gap-2 sm:gap-3 mb-6">

              <span className="bg-yellow-500/20 text-yellow-400 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm">
                ★ {anime.averageScore ?? "Not rated"}/100
              </span>

              <span className="bg-purple-500/20 text-purple-300 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm">
                {anime.format}
              </span>

              <span className="bg-gray-800 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm">
                {anime.status}
              </span>

            </div>

            {/* Anime Statistics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5 mb-7 sm:mb-8">

              <div className="min-w-0">
                <p className="text-gray-500 text-xs sm:text-sm">
                  Episodes
                </p>

                <p className="font-semibold text-sm sm:text-base break-words">
                  {anime.episodes ?? "Unknown"}
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-gray-500 text-xs sm:text-sm">
                  Release Year
                </p>

                <p className="font-semibold text-sm sm:text-base">
                  {anime.seasonYear ?? "Unknown"}
                </p>
              </div>

              <div className="col-span-2 sm:col-span-1 min-w-0">
                <p className="text-gray-500 text-xs sm:text-sm">
                  Studios
                </p>

                <p className="font-semibold text-sm sm:text-base break-words">
                  {anime.studios.nodes.length > 0
                    ? anime.studios.nodes
                        .map((studio) => studio.name)
                        .join(", ")
                    : "Unknown"}
                </p>
              </div>

            </div>

            {/* AniList Button */}
            <a
              href={anime.siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center w-full sm:w-auto bg-purple-600 hover:bg-purple-700 px-5 sm:px-6 py-3 rounded-lg font-semibold text-sm sm:text-base transition"
            >
              View on AniList ↗
            </a>

          </div>
        </div>

        {/* Anime Description */}
        <div className="mt-10 sm:mt-12 min-w-0">

          <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">
            About This Anime
          </h2>

          <p className="text-gray-300 text-sm sm:text-base leading-7 sm:leading-8 whitespace-pre-line break-words">
            {anime.description.replace(/<br\s*\/?>/gi, "\n")}
          </p>

        </div>

        {/* Anime Genres */}
        <div className="mt-8 sm:mt-10">

          <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">
            Genres
          </h2>

          <div className="flex flex-wrap gap-2 sm:gap-3">

            {anime.genres.map((genre) => (
              <span
                key={genre}
                className="bg-[#20202d] border border-gray-700 px-3 sm:px-5 py-2 rounded-full text-xs sm:text-sm"
              >
                {genre}
              </span>
            ))}

          </div>
        </div>

        {/* Anime Reviews and Ratings */}
        <div className="mt-8 sm:mt-10 min-w-0">
          <AnimeReviews
            animeId={anime.id}
            animeTitle={anime.title.english || anime.title.romaji}
          />
        </div>

      </section>
    </main>
  );
}

export default function AnimeDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center px-4 text-center">
          Loading anime details...
        </main>
      }
    >
      <AnimeDetailsContent />
    </Suspense>
  );
}
