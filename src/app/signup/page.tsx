
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const supabase = createClient();

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
      },
    });

    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      router.push("/profile");
      router.refresh();
    } else {
      setMessage("Account created! Please check your email to verify your account before logging in.");
    }

    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md bg-[#171722] border border-gray-800 rounded-2xl p-8 shadow-xl">

        <Link href="/" className="text-purple-400 text-sm hover:text-purple-300">
          ← Back to Home
        </Link>

        <h1 className="text-3xl font-bold mt-8 mb-2">
          Join AnimeVerse
        </h1>

        <p className="text-gray-400 mb-8">
          Create your account and explore the anime universe.
        </p>

        <form onSubmit={handleSignup} className="space-y-5">

          <div>
            <label className="block text-sm mb-2">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full p-3 rounded-lg bg-[#09090f] border border-gray-700 outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full p-3 rounded-lg bg-[#09090f] border border-gray-700 outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm mb-2">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password (minimum 6 characters)"
              className="w-full p-3 rounded-lg bg-[#09090f] border border-gray-700 outline-none focus:border-purple-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-lg py-3 font-semibold transition"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

          {message && (
            <p className="text-sm text-center text-purple-300">
              {message}
            </p>
          )}

        </form>

        <p className="text-gray-400 text-sm text-center mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-purple-400 hover:underline">
            Login
          </Link>
        </p>

      </div>
    </main>
  );
}
