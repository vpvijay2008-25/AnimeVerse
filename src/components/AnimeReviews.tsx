
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Star, Send, Trash2, Loader2, MessageSquare } from "lucide-react";

type AnimeReview = {
  id: string;
  anime_id: number;
  anime_title: string;
  user_id: string;
  user_name: string;
  rating: number;
  review: string;
  created_at: string;
};

type AnimeReviewsProps = {
  animeId: number;
  animeTitle: string;
};

export default function AnimeReviews({
  animeId,
  animeTitle,
}: AnimeReviewsProps) {
  const supabase = useMemo(() => createClient(), []);

  const [reviews, setReviews] = useState<AnimeReview[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [rating, setRating] = useState(10);
  const [reviewText, setReviewText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();
    const currentUser = userData.user;

    setUserId(currentUser?.id ?? null);

    const { data, error } = await supabase
      .from("anime_reviews")
      .select("*")
      .eq("anime_id", animeId)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Unable to load reviews. Please refresh the page.");
      setReviews([]);
      setLoading(false);
      return;
    }

    const loadedReviews = (data ?? []) as AnimeReview[];
    setReviews(loadedReviews);

    const ownReview = loadedReviews.find(
      (item) => item.user_id === currentUser?.id
    );

    if (ownReview) {
      setRating(ownReview.rating);
      setReviewText(ownReview.review);
      setEditing(true);
    } else {
      setRating(10);
      setReviewText("");
      setEditing(false);
    }

    setLoading(false);
  }, [supabase, animeId]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((total, item) => total + item.rating, 0) /
        reviews.length
      : 0;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    if (!userId) {
      setMessage("Please log in to submit a review.");
      return;
    }

    if (!reviewText.trim()) {
      setMessage("Please write your review.");
      return;
    }

    setSubmitting(true);

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    const userName =
      user?.user_metadata?.full_name ||
      user?.email?.split("@")[0] ||
      "Anime Lover";

    const { error } = await supabase.from("anime_reviews").upsert(
      {
        anime_id: animeId,
        anime_title: animeTitle,
        user_id: userId,
        user_name: userName,
        rating,
        review: reviewText.trim(),
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "user_id,anime_id",
      }
    );

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Your review has been saved successfully!");
      await loadReviews();
    }

    setSubmitting(false);
  };

  const handleDelete = async () => {
    if (!userId) return;

    const { error } = await supabase
      .from("anime_reviews")
      .delete()
      .eq("anime_id", animeId)
      .eq("user_id", userId);

    if (error) {
      setMessage(error.message);
      return;
    }

    setReviewText("");
    setRating(10);
    setEditing(false);
    setMessage("Your review has been deleted.");
    await loadReviews();
  };

  return (
    <section className="mt-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-purple-400">
            Community
          </p>
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Reviews & Ratings
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            Share your thoughts about {animeTitle}.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4">
          <div className="flex items-center gap-2">
            <Star className="fill-yellow-400 text-yellow-400" size={22} />
            <span className="text-2xl font-bold text-white">
              {reviews.length > 0 ? averageRating.toFixed(1) : "—"}
            </span>
            <span className="text-sm text-gray-400">/ 10</span>
          </div>
          <p className="mt-1 text-xs text-gray-400">
            {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-7">
        <h3 className="mb-5 text-lg font-semibold text-white">
          {editing ? "Update Your Review" : "Write a Review"}
        </h3>

        {!userId && !loading && (
          <p className="mb-4 text-sm text-gray-400">
            Log in to share your rating and review.
            <a
              href="/login"
              className="ml-2 font-semibold text-purple-400 hover:text-purple-300"
            >
              Login
            </a>
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-3 block text-sm font-medium text-gray-300">
              Your Rating
            </label>

            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 10 }, (_, index) => {
                const value = index + 1;

                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    disabled={submitting}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border text-sm font-semibold transition ${
                      rating === value
                        ? "border-purple-500 bg-purple-600 text-white"
                        : "border-white/10 bg-white/5 text-gray-400 hover:border-purple-400"
                    } disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Selected rating: {rating}/10
            </p>
          </div>

          <div>
            <label
              htmlFor={`anime-review-${animeId}`}
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              Your Review
            </label>

            <textarea
              id={`anime-review-${animeId}`}
              value={reviewText}
              onChange={(event) => setReviewText(event.target.value)}
              placeholder="What did you think about this anime?"
              rows={4}
              maxLength={2000}
              disabled={!userId || submitting}
              className="w-full resize-y rounded-xl border border-white/10 bg-black/20 p-4 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500 disabled:opacity-50"
            />

            <p className="mt-1 text-right text-xs text-gray-500">
              {reviewText.length}/2000
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={!userId || submitting || !reviewText.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="animate-spin" size={17} />
              ) : (
                <Send size={17} />
              )}
              {editing ? "Update Review" : "Submit Review"}
            </button>

            {editing && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
              >
                <Trash2 size={17} />
                Delete Review
              </button>
            )}
          </div>
        </form>

        {message && (
          <p className="mt-4 text-sm text-purple-300" role="status">
            {message}
          </p>
        )}
      </div>

      <div className="space-y-4">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
          <MessageSquare size={20} className="text-purple-400" />
          Community Reviews
        </h3>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-10 text-gray-400">
            <Loader2 className="animate-spin" size={20} />
            Loading reviews...
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 py-10 text-center">
            <MessageSquare
              className="mx-auto mb-3 text-gray-500"
              size={30}
            />
            <p className="font-medium text-gray-300">No reviews yet</p>
            <p className="mt-1 text-sm text-gray-500">
              Be the first to review this anime!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white">
                      {item.user_name}
                      {item.user_id === userId && (
                        <span className="ml-2 text-xs font-normal text-purple-400">
                          You
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {new Date(item.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 rounded-lg bg-yellow-400/10 px-3 py-2 text-sm font-bold text-yellow-400">
                    <Star size={15} className="fill-yellow-400" />
                    {item.rating}/10
                  </div>
                </div>

                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-300">
                  {item.review}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
