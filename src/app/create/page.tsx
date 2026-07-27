"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getOrCreateIdentityToken } from "@/lib/identity";

export default function CreatePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setError(null);

    try {
      const token = getOrCreateIdentityToken();
      const res = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed, identifier: token }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Failed to create group.");
        return;
      }

      router.push(`/groups/${data.group.code}`);
    } catch {
      setError("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-1">Create a group</h1>
        <p className="text-muted text-sm mb-8">
          You&apos;ll get a shareable code to invite friends.
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Group name, e.g. Office Wordle"
            maxLength={60}
            autoFocus
            className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:border-accent"
          />
          <button
            type="submit"
            disabled={submitting || name.trim().length === 0}
            className="w-full bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold rounded-xl py-3 transition-colors"
          >
            {submitting ? "Creating…" : "Create group"}
          </button>
          {error && <p className="text-sm text-red-400">{error}</p>}
        </form>
      </div>
    </main>
  );
}
