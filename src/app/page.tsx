"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SubmitScoreModal } from "@/components/SubmitScoreModal";

export default function Home() {
  const router = useRouter();
  const [joinCode, setJoinCode] = useState("");
  const [showModal, setShowModal] = useState(false);

  function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (!code) return;
    router.push(`/join/${code}`);
  }

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-16">
      <div className="w-full max-w-sm text-center mb-10">
        <p className="font-mono text-accent text-sm mb-3 tracking-wide">
          🟩🟨⬜⬜🟩
        </p>
        <h1 className="text-3xl font-bold mb-3">WordleHub</h1>
        <p className="text-muted text-balance">
          Paste your Wordle result once. It lands on every group&apos;s
          leaderboard — no accounts, no hassle.
        </p>
      </div>

      <div className="w-full max-w-sm space-y-3">
        <Link
          href="/create"
          className="block text-center bg-accent hover:bg-accent-hover text-black font-semibold rounded-xl py-3.5 transition-colors"
        >
          Create a group
        </Link>

        <form onSubmit={handleJoin} className="flex gap-2">
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            placeholder="Enter code"
            maxLength={6}
            className="flex-1 uppercase font-mono bg-surface border border-border rounded-xl px-4 py-3 focus:outline-none focus:border-accent placeholder:normal-case placeholder:font-sans"
          />
          <button
            type="submit"
            disabled={joinCode.trim().length === 0}
            className="bg-surface hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed border border-border font-semibold rounded-xl px-5 py-3 whitespace-nowrap transition-colors"
          >
            Join
          </button>
        </form>

        <button
          onClick={() => setShowModal(true)}
          className="w-full text-center text-muted hover:text-foreground text-sm py-2 transition-colors"
        >
          Already have a score to submit?
        </button>
      </div>

      <SubmitScoreModal open={showModal} onClose={() => setShowModal(false)} />
    </main>
  );
}
