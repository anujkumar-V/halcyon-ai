"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleJudgeLogin = () => {
    localStorage.setItem(
      "halcyon_session",
      JSON.stringify({ role: "judge", email: "judge@homingo.co.in" })
    );
    router.push("/war-room");
  };

  const handleFormLogin = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(
      "halcyon_session",
      JSON.stringify({ role: "sre", email: email || "sre@halcyon.dev" })
    );
    router.push("/war-room");
  };

  return (
    <main className="min-h-screen bg-[#0A0A0B] text-white flex items-center justify-center px-4 font-mono">
      <div className="w-full max-w-md border border-zinc-800 bg-zinc-950/90 rounded-xl p-8 shadow-2xl">
        <div className="mb-6">
          <p className="text-xs uppercase tracking-widest text-emerald-400 mb-1">
            Halcyon · 3 AM AI SRE
          </p>
          <h1 className="text-2xl font-bold tracking-tight">
            Access Incident War Room
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Sign in with your SRE credentials or launch the instant judge demo.
          </p>
        </div>

        <button
          type="button"
          onClick={handleJudgeLogin}
          className="w-full py-3 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm tracking-wide transition cursor-pointer mb-6"
        >
          ⚡ 1-Click Judge / Demo Login →
        </button>

        <div className="relative flex py-2 items-center mb-6">
          <div className="flex-grow border-t border-zinc-800" />
          <span className="flex-shrink mx-3 text-xs text-zinc-500 uppercase">
            Or SRE Credentials
          </span>
          <div className="flex-grow border-t border-zinc-800" />
        </div>

        <form onSubmit={handleFormLogin} className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Work Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="oncall@company.com"
              className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-lg border border-zinc-700 hover:border-zinc-500 text-sm font-semibold text-zinc-200 transition cursor-pointer"
          >
            Sign In to War Room
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs text-zinc-500 hover:text-zinc-300">
            ← Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
