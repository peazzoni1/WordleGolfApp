"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getOrCreateIdentityToken } from "@/lib/identity";
import type { Member } from "@/lib/supabase/types";

export function JoinGroupForm({
  code,
  onJoined,
  redirectOnJoin = false,
  submitLabel = "Join group",
}: {
  code: string;
  onJoined?: (member: Member) => void;
  redirectOnJoin?: boolean;
  submitLabel?: string;
}) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = displayName.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setError(null);

    try {
      const token = getOrCreateIdentityToken();
      const res = await fetch(`/api/groups/${code}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: trimmed, identifier: token }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Failed to join group.");
        return;
      }

      if (redirectOnJoin) {
        router.push(`/groups/${code}`);
      } else {
        onJoined?.(data.member as Member);
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Your name"
          maxLength={40}
          className="flex-1 bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:border-accent"
        />
        <button
          type="submit"
          disabled={submitting || displayName.trim().length === 0}
          className="bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold rounded-xl px-5 py-3 whitespace-nowrap transition-colors"
        >
          {submitting ? "Joining…" : submitLabel}
        </button>
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
    </form>
  );
}
