
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { wallpapers, type Wallpaper } from "@/data/wallpapers";
import {
  ArrowLeft,
  FolderHeart,
  Image as ImageIcon,
  Plus,
  Check,
  Trash2,
  Loader2,
} from "lucide-react";

type Collection = {
  id: string;
  name: string;
};

export default function CollectionDetailsClient({
  collectionId,
}: {
  collectionId: string;
}) {
  const router = useRouter();

  const [collection, setCollection] = useState<Collection | null>(null);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCollection() {
      setLoading(true);
      setError("");

      const supabase = createClient();

      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (!active) return;

      if (authError || !authData.user) {
        router.push("/login");
        return;
      }

      const { data: collectionData, error: collectionError } =
        await supabase
          .from("wallpaper_collections")
          .select("id, name")
          .eq("id", collectionId)
          .eq("user_id", authData.user.id)
          .maybeSingle();

      if (!active) return;

      if (collectionError || !collectionData) {
        setError(
          collectionError?.message ||
            "Collection not found or access denied."
        );
        setLoading(false);
        return;
      }

      setCollection(collectionData);

      const { data: items, error: itemsError } = await supabase
        .from("wallpaper_collection_items")
        .select("wallpaper_id")
        .eq("collection_id", collectionId);

      if (!active) return;

      if (itemsError) {
        setError(itemsError.message);
      } else {
        setSavedIds(
          (items || []).map((item) => Number(item.wallpaper_id))
        );
      }

      setLoading(false);
    }

    loadCollection();

    return () => {
      active = false;
    };
  }, [collectionId, router]);

  async function addWallpaper(wallpaper: Wallpaper) {
    if (savedIds.includes(wallpaper.id)) return;

    setBusyId(wallpaper.id);
    setError("");

    const supabase = createClient();

    const { error: insertError } = await supabase
      .from("wallpaper_collection_items")
      .insert({
        collection_id: collectionId,
        wallpaper_id: wallpaper.id,
      });

    if (insertError) {
      setError(insertError.message);
    } else {
      setSavedIds((previous) =>
        previous.includes(wallpaper.id)
          ? previous
          : [...previous, wallpaper.id]
      );
    }

    setBusyId(null);
  }

  async function removeWallpaper(wallpaperId: number) {
    setBusyId(wallpaperId);
    setError("");

    const supabase = createClient();

    const { error: deleteError } = await supabase
      .from("wallpaper_collection_items")
      .delete()
      .eq("collection_id", collectionId)
      .eq("wallpaper_id", wallpaperId);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      setSavedIds((previous) =>
        previous.filter((id) => id !== wallpaperId)
      );
    }

    setBusyId(null);
  }

  const filteredWallpapers = wallpapers.filter((wallpaper) => {
    const query = search.toLowerCase().trim();

    return (
      wallpaper.title.toLowerCase().includes(query) ||
      wallpaper.anime.toLowerCase().includes(query) ||
      wallpaper.character.toLowerCase().includes(query)
    );
  });

  const savedWallpapers = wallpapers.filter((wallpaper) =>
    savedIds.includes(wallpaper.id)
  );

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080812] text-white">
        <div className="text-center">
          <Loader2
            size={38}
            className="mx-auto animate-spin text-purple-400"
          />
          <p className="mt-4 text-gray-400">
            Loading collection...
          </p>
        </div>
      </main>
    );
  }

  if (!collection) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#080812] px-5 text-center text-white">
        <FolderHeart size={48} className="text-purple-400" />

        <h1 className="mt-5 text-2xl font-bold">
          Collection not found
        </h1>

        <p className="mt-2 text-gray-400">
          {error || "This collection may have been deleted."}
        </p>

        <Link
          href="/collections"
          className="mt-6 rounded-xl bg-purple-600 px-6 py-3 font-bold"
        >
          Back to Collections
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080812] px-5 py-10 text-white md:px-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/collections"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-purple-400"
        >
          <ArrowLeft size={18} />
          Back to Collections
        </Link>

        <div className="mb-10 rounded-3xl border border-purple-500/20 bg-gradient-to-r from-purple-950/60 to-[#11101d] p-7 md:p-10">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-purple-400">
                <FolderHeart size={18} />
                Your wallpaper collection
              </div>

              <h1 className="break-words text-3xl font-black md:text-5xl">
                {collection.name}
              </h1>

              <p className="mt-3 text-gray-400">
                Organize and manage your favourite anime wallpapers.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-5">
              <ImageIcon size={28} className="text-purple-400" />

              <div>
                <p className="text-2xl font-black">
                  {savedIds.length}
                </p>
                <p className="text-xs text-gray-400">
                  Saved wallpapers
                </p>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <section className="mb-14">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">
              Wallpapers in this collection
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Your saved wallpapers appear here.
            </p>
          </div>

          {savedWallpapers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 py-14 text-center">
              <FolderHeart
                size={42}
                className="mx-auto text-purple-400"
              />

              <h3 className="mt-4 text-xl font-bold">
                This collection is empty
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                Find wallpapers below and add them to this collection.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {savedWallpapers.map((wallpaper) => (
                <div
                  key={wallpaper.id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#11101d]"
                >
                  <img
                    src={wallpaper.image}
                    alt={wallpaper.title}
                    className="h-52 w-full object-cover"
                  />

                  <div className="p-4">
                    <h3 className="truncate font-bold">
                      {wallpaper.title}
                    </h3>

                    <p className="mt-1 truncate text-xs text-gray-400">
                      {wallpaper.anime}
                    </p>

                    <button
                      onClick={() => removeWallpaper(wallpaper.id)}
                      disabled={busyId === wallpaper.id}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/20 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {busyId === wallpaper.id ? (
                        <Loader2
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={16} />
                      )}
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold">
                Explore Wallpapers
              </h2>

              <p className="mt-1 text-sm text-gray-400">
                Add wallpapers to your collection.
              </p>
            </div>

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search anime or character..."
              className="w-full rounded-xl border border-white/10 bg-[#151322] px-4 py-3 text-sm outline-none focus:border-purple-500 sm:max-w-xs"
            />
          </div>

          {filteredWallpapers.length === 0 ? (
            <p className="py-10 text-center text-gray-400">
              No wallpapers found.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {filteredWallpapers.map((wallpaper) => {
                const isSaved = savedIds.includes(wallpaper.id);

                return (
                  <div
                    key={wallpaper.id}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#11101d] transition hover:border-purple-500/40"
                  >
                    <img
                      src={wallpaper.image}
                      alt={wallpaper.title}
                      className="h-52 w-full object-cover"
                    />

                    <div className="p-4">
                      <h3 className="truncate font-bold">
                        {wallpaper.title}
                      </h3>

                      <p className="mt-1 truncate text-xs text-gray-400">
                        {wallpaper.anime}
                      </p>

                      <button
                        onClick={() =>
                          isSaved
                            ? removeWallpaper(wallpaper.id)
                            : addWallpaper(wallpaper)
                        }
                        disabled={busyId === wallpaper.id}
                        className={`mt-4 flex w-full items-center justify-center gap-2 rounded-lg py-2 text-sm font-bold transition disabled:opacity-50 ${
                          isSaved
                            ? "border border-green-500/30 bg-green-500/10 text-green-400"
                            : "bg-purple-600 text-white hover:bg-purple-500"
                        }`}
                      >
                        {busyId === wallpaper.id ? (
                          <Loader2
                            size={16}
                            className="animate-spin"
                          />
                        ) : isSaved ? (
                          <Check size={16} />
                        ) : (
                          <Plus size={16} />
                        )}

                        {isSaved ? "Added" : "Add to Collection"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
