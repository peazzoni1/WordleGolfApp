"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { getOrCreateIdentityToken } from "@/lib/identity";
import { parseWordleShare, type ParsedWordle } from "@/lib/parseWordle";
import { formatScore } from "@/lib/scoring";

type MyGroup = { code: string; name: string };

type ScoreSubmissionResult = { groupCode: string; success: boolean; error?: string };

export function SubmitScoreModal({
  open,
  onClose,
  defaultGroupCode,
  onSubmitted,
}: {
  open: boolean;
  onClose: () => void;
  defaultGroupCode?: string;
  onSubmitted?: () => void;
}) {
  const [shareText, setShareText] = useState("");
  const [groups, setGroups] = useState<MyGroup[] | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<ScoreSubmissionResult[] | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const parsed: ParsedWordle | null = useMemo(
    () => parseWordleShare(shareText),
    [shareText]
  );
  const showParseError = shareText.trim().length > 0 && parsed === null;

  useEffect(() => {
    if (!open) return;

    setResults(null);
    setSubmitError(null);

    let cancelled = false;
    async function loadGroups() {
      const token = getOrCreateIdentityToken();
      const supabase = getSupabaseBrowserClient();
      const { data } = await supabase
        .from("members")
        .select("group_id, groups(code, name)")
        .eq("identifier", token);

      if (cancelled) return;

      const myGroups: MyGroup[] = (data ?? [])
        .map((row) => {
          const group = Array.isArray(row.groups) ? row.groups[0] : row.groups;
          return group ? { code: group.code, name: group.name } : null;
        })
        .filter((g): g is MyGroup => g !== null);

      setGroups(myGroups);
      setSelected(new Set(myGroups.map((g) => g.code)));
    }

    loadGroups();
    return () => {
      cancelled = true;
    };
  }, [open, defaultGroupCode]);

  if (!open) return null;

  function toggleGroup(code: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  }

  async function handleSubmit() {
    if (!parsed || selected.size === 0) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const token = getOrCreateIdentityToken();
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: token,
          groupCodes: Array.from(selected),
          puzzleNumber: parsed.puzzleNumber,
          guesses: parsed.guesses,
          grid: parsed.grid,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error ?? "Something went wrong.");
        return;
      }

      setResults(data.results);
      onSubmitted?.();
    } catch {
      setSubmitError("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    setShareText("");
    setResults(null);
    setSubmitError(null);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4">
      <div className="w-full sm:max-w-md bg-surface border border-border rounded-t-2xl sm:rounded-2xl p-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Submit your score</h2>
          <button
            onClick={handleClose}
            className="text-muted hover:text-foreground text-xl leading-none"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {results ? (
          <div className="space-y-4">
            <ul className="space-y-2">
              {results.map((r) =>
                r.success ? (
                  <li key={r.groupCode}>
                    <Link
                      href={`/groups/${r.groupCode}`}
                      onClick={handleClose}
                      className="flex items-center justify-between text-sm rounded-lg px-3 py-2 border border-accent-muted bg-accent-muted/30 text-accent hover:bg-accent-muted/50 transition-colors"
                    >
                      <span>✓ {r.groupCode}</span>
                      <span className="text-xs">View leaderboard →</span>
                    </Link>
                  </li>
                ) : (
                  <li
                    key={r.groupCode}
                    className="text-sm rounded-lg px-3 py-2 border border-red-900 bg-red-950/40 text-red-400"
                  >
                    ✕ {r.groupCode} {r.error ? `— ${r.error}` : ""}
                  </li>
                )
              )}
            </ul>
            <button
              onClick={handleClose}
              className="w-full bg-accent hover:bg-accent-hover text-black font-semibold rounded-xl py-3 transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-muted mb-1">
                Paste your Wordle share text
              </label>
              <textarea
                value={shareText}
                onChange={(e) => setShareText(e.target.value)}
                rows={8}
                placeholder={"Wordle 1,247 3/6\n\n⬜🟨⬜⬜⬜\n⬜🟩🟨⬜⬜\n🟩🟩🟩🟩🟩"}
                className="w-full font-mono text-sm bg-background border border-border rounded-xl p-3 focus:outline-none focus:border-accent resize-none"
              />
              {showParseError && (
                <p className="text-sm text-red-400 mt-1">
                  Couldn&apos;t read that as a Wordle share — check it&apos;s pasted in full.
                </p>
              )}
            </div>

            {parsed && (
              <div className="rounded-xl border border-accent-muted bg-accent-muted/20 p-3">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-muted">Wordle #{parsed.puzzleNumber}</span>
                  <span className="font-mono font-semibold text-accent">
                    {formatScore(parsed.guesses)}
                    {parsed.hardMode ? " *" : ""}
                  </span>
                </div>
                <pre className="wordle-grid text-sm">{parsed.grid}</pre>
              </div>
            )}

            <div>
              <label className="block text-sm text-muted mb-2">Submit to</label>
              {groups === null ? (
                <p className="text-sm text-muted">Loading your groups…</p>
              ) : groups.length === 0 ? (
                <p className="text-sm text-muted">
                  You&apos;re not in any groups yet. Create or join one first.
                </p>
              ) : (
                <ul className="space-y-2">
                  {groups.map((g) => (
                    <li key={g.code}>
                      <label className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 cursor-pointer hover:border-accent-muted">
                        <input
                          type="checkbox"
                          checked={selected.has(g.code)}
                          onChange={() => toggleGroup(g.code)}
                          className="accent-accent w-4 h-4"
                        />
                        <span className="flex-1">{g.name}</span>
                        <span className="text-xs text-muted font-mono">{g.code}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {submitError && <p className="text-sm text-red-400">{submitError}</p>}

            <button
              onClick={handleSubmit}
              disabled={!parsed || selected.size === 0 || submitting}
              className="w-full bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold rounded-xl py-3 transition-colors"
            >
              {submitting ? "Submitting…" : "Submit score"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
