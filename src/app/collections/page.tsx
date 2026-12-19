
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  FolderHeart,
  Plus,
  Trash2,
  Image as ImageIcon,
  ArrowRight,
  Loader2,
  X,
} from "lucide-react";

type Collection = {
  id: string;
  name: string;
  created_at: string;
  itemCount: number;
};

export default function CollectionsPage() {
  const supabase = createClient();
  const router = useRouter();

  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function loadCollections() {
    setLoading(true);
    setError("");

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      router.push("/login");
      return;
    }

    const { data, error: fetchError } = await supabase
      .from("wallpaper_collections")
      .select("id, name, created_at")
      .eq("user_id", authData.user.id)
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    const collectionData = data || [];

    let counts: Record<string, number> = {};

    if (collectionData.length > 0) {
      const ids = collectionData.map((collection) => collection.id);

      const { data: items, error: itemsError } = await supabase
        .from("wallpaper_collection_items")
        .select("collection_id")
        .in("collection_id", ids);

      if (!itemsError && items) {
        counts = items.reduce((result, item) => {
          result[item.collection_id] =
            (result[item.collection_id] || 0) + 1;
          return result;
        }, {} as Record<string, number>);
      }
    }

    setCollections(
      collectionData.map((collection) => ({
        ...collection,
        itemCount: counts[collection.id] || 0,
      }))
    );

    setLoading(false);
  }

  useEffect(() => {
    loadCollections();
  }, []);

  async function createCollection(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const name = newName.trim();

    if (!name) return;

    if (name.length > 40) {
      setError("Collection name must be 40 characters or less.");
      return;
    }

    setSaving(true);
    setError("");

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      router.push("/login");
      return;
    }

    const { error: insertError } = await supabase
      .from("wallpaper_collections")
      .insert({
        user_id: authData.user.id,
        name,
      });

    if (insertError) {
      setError(
        insertError.code === "23505"
          ? "A collection with this name already exists."
          : insertError.message
      );
      setSaving(false);
      return;
    }

    setNewName("");
    setCreating(false);
    setSaving(false);

    await loadCollections();
  }

  async function deleteCollection(id: string) {
    const confirmed = window.confirm(
      "Delete this collection? Its saved wallpaper entries will also be deleted."
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");

    const { error: deleteError } = await supabase
      .from("wallpaper_collections")
      .delete()
      .eq("id", id);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      setCollections((previous) =>
        previous.filter((collection) => collection.id !== id)
      );
    }

    setDeletingId(null);
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080812] px-4 py-9 text-white sm:px-6 sm:py-12 md:px-10">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-6 sm:mb-10 md:flex-row md:items-center">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-purple-400 sm:text-sm sm:tracking-[0.25em]">
              <FolderHeart size={18} />
              Your personal library
            </div>

            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl md:text-5xl">
              My <span className="text-purple-400">Collections</span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-gray-400 sm:text-base">
              Organize your favourite anime wallpapers into collections
              and keep your inspiration in one place.
            </p>
          </div>

          <button
            onClick={() => {
              setError("");
              setCreating(true);
            }}
            className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-bold transition hover:bg-purple-500 sm:w-auto sm:px-6 sm:text-base"
          >
            <Plus size={20} />
            Create Collection
          </button>
        </div>

        {error && (
          <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300 sm:p-4">
            <span className="min-w-0 break-words">{error}</span>
            <button
              onClick={() => setError("")}
              aria-label="Dismiss error"
              className="shrink-0"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {creating && (
          <div className="mb-8 rounded-2xl border border-purple-500/30 bg-[#121020] p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold sm:text-xl">
                Create a new collection
              </h2>
              <button
                onClick={() => setCreating(false)}
                className="shrink-0 text-gray-400 transition hover:text-white"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={createCollection}
              className="flex min-w-0 flex-col gap-3 sm:flex-row"
            >
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Example: Naruto Wallpapers"
                maxLength={40}
                required
                className="min-w-0 w-full flex-1 rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500 sm:text-base"
              />

              <button
                type="submit"
                disabled={saving || !newName.trim()}
                className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-3 font-bold transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {saving ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Plus size={18} />
                )}
                {saving ? "Creating..." : "Create"}
              </button>
            </form>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="text-center">
              <Loader2
                size={36}
                className="mx-auto animate-spin text-purple-400"
              />
              <p className="mt-4 text-sm text-gray-400">
                Loading your collections...
              </p>
            </div>
          </div>
        ) : collections.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.02] px-5 py-14 text-center sm:px-6 sm:py-20">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-500/10 text-purple-400 sm:h-20 sm:w-20">
              <FolderHeart size={34} />
            </div>

            <h2 className="mt-6 text-xl font-bold sm:text-2xl">
              No collections yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-gray-400 sm:text-base">
              Create your first collection to organize wallpapers from
              your favourite anime.
            </p>

            <button
              onClick={() => setCreating(true)}
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-bold transition hover:bg-purple-500 sm:w-auto sm:px-6 sm:text-base"
            >
              <Plus size={19} />
              Create Your First Collection
            </button>
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-gray-400">
                {collections.length}{" "}
                {collections.length === 1 ? "collection" : "collections"}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {collections.map((collection) => (
                <div
                  key={collection.id}
                  className="group min-w-0 rounded-2xl border border-white/10 bg-[#11101d] p-4 transition duration-300 hover:border-purple-500/50 hover:bg-[#171428] sm:p-6 md:hover:-translate-y-1"
                >
                  <div className="mb-5 flex items-start justify-between sm:mb-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-400 sm:h-14 sm:w-14">
                      <FolderHeart size={27} />
                    </div>

                    <button
                      onClick={() => deleteCollection(collection.id)}
                      disabled={deletingId === collection.id}
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                      aria-label={`Delete ${collection.name}`}
                      title="Delete collection"
                    >
                      {deletingId === collection.id ? (
                        <Loader2 size={19} className="animate-spin" />
                      ) : (
                        <Trash2 size={19} />
                      )}
                    </button>
                  </div>

                  <h2 className="break-words text-lg font-bold sm:text-xl">
                    {collection.name}
                  </h2>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-400 sm:text-sm">
                    <ImageIcon size={16} />
                    {collection.itemCount}{" "}
                    {collection.itemCount === 1 ? "wallpaper" : "wallpapers"}
                  </div>

                  <p className="mt-2 text-xs text-gray-500">
                    Created{" "}
                    {new Date(collection.created_at).toLocaleDateString()}
                  </p>

                  <Link
                    href={`/collections/${collection.id}`}
                    className="mt-5 flex min-h-11 items-center justify-between gap-2 rounded-xl border border-white/10 px-3 py-3 text-xs font-semibold transition hover:border-purple-500/50 hover:bg-purple-500/10 sm:mt-6 sm:px-4 sm:text-sm"
                  >
                    Open Collection
                    <ArrowRight
                      size={18}
                      className="shrink-0 text-purple-400 transition group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
