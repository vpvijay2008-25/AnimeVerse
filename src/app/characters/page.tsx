
"use client";

import { useEffect, useMemo, useState } from "react";

type Character = {
  id: number;
  name: string;
  nativeName: string;
  image: string;
  description: string;
  favourites: number;
  siteUrl: string;
  anime: {
    id: number;
    title: string;
    image: string;
  }[];
};

export default function CharactersPage() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCharacters() {
      try {
        const response = await fetch("/api/characters");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error("Unable to load characters.");
        }

        setCharacters(result.characters || []);
      } catch {
        setError("Could not load characters. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadCharacters();
  }, []);

  const filteredCharacters = useMemo(() => {
    return characters.filter((character) => {
      const query = search.toLowerCase();

      return (
        character.name.toLowerCase().includes(query) ||
        character.anime.some((anime) =>
          anime.title.toLowerCase().includes(query)
        )
      );
    });
  }, [characters, search]);

  return (
    <main className="min-h-screen bg-[#080811] text-white">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden px-6 py-24 md:py-32 text-center">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-950 via-[#111126] to-[#080811]" />

        <div className="absolute w-80 h-80 bg-purple-600/20 blur-[120px] rounded-full top-0 left-1/4" />

        <div className="relative max-w-4xl mx-auto">
          <p className="text-purple-400 font-bold tracking-[0.3em] text-sm mb-5">
            EXPLORE THE ANIME UNIVERSE
          </p>

          <h1 className="text-5xl md:text-7xl font-black mb-6">
            Legendary <span className="text-purple-400">Characters</span>
          </h1>

          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Discover the heroes, legends and unforgettable personalities
            from your favourite anime worlds.
          </p>

          <div className="mt-10 max-w-xl mx-auto">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search characters or anime..."
              className="w-full bg-white/10 border border-white/20 rounded-2xl px-6 py-4 outline-none focus:border-purple-400 backdrop-blur-lg"
            />
          </div>
        </div>
      </section>

      {/* CHARACTER COLLECTION */}
      <section className="max-w-7xl mx-auto px-6 py-14">

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
          <div>
            <p className="text-purple-400 text-sm font-semibold tracking-widest">
              CHARACTER COLLECTION
            </p>

            <h2 className="text-3xl font-bold mt-2">
              Discover Characters
            </h2>
          </div>

          <p className="text-gray-400">
            {filteredCharacters.length} Characters
          </p>
        </div>

        {loading ? (
          <div className="text-center py-24 text-gray-400">
            Loading legendary characters...
          </div>
        ) : error ? (
          <div className="text-center py-24">
            <p className="text-red-400 mb-5">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="bg-purple-600 px-6 py-3 rounded-xl"
            >
              Try Again
            </button>
          </div>
        ) : filteredCharacters.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            No characters found. Try another search.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">

            {filteredCharacters.map((character) => (
              <article
                key={character.id}
                className="group bg-[#151526] border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500/70 hover:-translate-y-2 transition-all duration-300"
              >
                <div className="relative h-80 overflow-hidden bg-[#202039]">
                  {character.image && (
                    <img
                      src={character.image}
                      alt={character.name}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-[#151526] via-transparent to-transparent" />

                  <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-2 rounded-lg text-sm">
                    ♥ {character.favourites.toLocaleString()}
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="text-xl font-bold group-hover:text-purple-400 transition">
                    {character.name}
                  </h3>

                  {character.nativeName && (
                    <p className="text-gray-500 text-sm mt-1">
                      {character.nativeName}
                    </p>
                  )}

                  <div className="mt-4">
                    <p className="text-xs text-purple-400 font-semibold tracking-widest mb-2">
                      FEATURED ANIME
                    </p>

                    {character.anime.slice(0, 2).map((anime) => (
                      <p
                        key={anime.id}
                        className="text-gray-300 text-sm mb-1"
                      >
                        • {anime.title}
                      </p>
                    ))}
                  </div>

                  <a
                    href={character.siteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-center mt-6 bg-purple-600/15 border border-purple-500/30 hover:bg-purple-600 px-4 py-3 rounded-xl text-purple-300 hover:text-white font-semibold transition"
                  >
                    View Character Profile →
                  </a>
                </div>
              </article>
            ))}

          </div>
        )}
      </section>

    </main>
  );
}
