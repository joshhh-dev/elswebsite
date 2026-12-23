"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isFirebaseConfigured) {
      setError(
        "Login isn't working right now (configuration issue) — please contact support."
      );
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Wrong email or password, or no account has been set up for this yet.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-dvh flex items-center justify-center bg-brand-navy px-6 py-12 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(34,211,238,0.35), transparent 45%), radial-gradient(circle at 85% 80%, rgba(29,78,216,0.5), transparent 50%)",
        }}
      />

      <div className="relative w-full max-w-md">
        <Link
          href="/"
          className="flex justify-center mb-8"
        >
          <Image
            src="/assets/ELS_Logo _2.png"
            alt="ELS Philippines Inc."
            width={160}
            height={48}
            className="h-10 w-auto brightness-0 invert"
            priority
          />
        </Link>

        <form
          className="bg-white rounded-3xl shadow-2xl p-8 sm:p-10"
          onSubmit={handleSubmit}
        >
          <h1 className="text-2xl font-bold text-brand-navy mb-1">
            RBPN Dealer Portal
          </h1>
          <p className="text-sm text-gray-500 mb-8">
            Log in to see the inquiries assigned to your dealer account.
          </p>

          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-semibold text-gray-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dealer@company.com"
                className="border border-gray-300 bg-gray-50 p-3 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-brand-blue outline-none transition-colors"
                suppressHydrationWarning
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-sm font-semibold text-gray-700">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="border border-gray-300 bg-gray-50 p-3 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-brand-blue outline-none transition-colors"
                suppressHydrationWarning
              />
            </div>

            <button
              className="w-full bg-brand-blue hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm py-3 rounded-full transition-colors"
              type="submit"
              disabled={loading}
              suppressHydrationWarning
            >
              {loading ? "Logging in..." : "Log In"}
            </button>

            {error && (
              <p className="text-sm text-red-600 text-center">{error}</p>
            )}
          </div>
        </form>

        <Link
          href="/"
          className="block text-center text-sm !text-white hover:!text-brand-cyan mt-6 font-medium transition-colors"
        >
          ← Back to website
        </Link>
      </div>
    </main>
  );
}
