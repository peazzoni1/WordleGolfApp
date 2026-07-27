"use client";

import { useState } from "react";
import { formatScore } from "@/lib/scoring";

export type LeaderboardScore = {
  id: string;
  memberId: string;
  displayName: string;
  guesses: number | null;
  grid: string;
  submittedAt: string;
};

export function ScoreRow({
  score,
  rankLabel,
  isMe,
  isNew,
}: {
  score: LeaderboardScore;
  rankLabel: string;
  isMe: boolean;
  isNew: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <li
      className={`rounded-xl border border-border bg-surface overflow-hidden ${
        isNew ? "animate-slide-in" : ""
      }`}
    >
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-surface-hover transition-colors"
      >
        <span className="w-8 text-center text-lg shrink-0">{rankLabel}</span>
        <span className="flex-1 truncate font-medium">
          {score.displayName}
          {isMe && <span className="text-accent text-xs ml-2">(you)</span>}
        </span>
        <span className="font-mono font-semibold text-accent">
          {formatScore(score.guesses)}
        </span>
        <span className="text-muted text-xs ml-1">{expanded ? "▲" : "▼"}</span>
      </button>
      {expanded && (
        <div className="px-4 pb-4 pt-1">
          <pre className="wordle-grid text-sm">{score.grid}</pre>
        </div>
      )}
    </li>
  );
}
