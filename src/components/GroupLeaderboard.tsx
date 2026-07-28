"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { getOrCreateIdentityToken } from "@/lib/identity";
import { getRankLabel } from "@/lib/scoring";
import { ScoreRow, type LeaderboardScore } from "@/components/ScoreRow";
import { CopyLinkButton } from "@/components/CopyLinkButton";
import { JoinGroupForm } from "@/components/JoinGroupForm";
import { SubmitScoreModal } from "@/components/SubmitScoreModal";

export function GroupLeaderboard({
  groupId,
  code,
  groupName,
  puzzleNumber,
  initialMemberCount,
  initialScores,
}: {
  groupId: string;
  code: string;
  groupName: string;
  puzzleNumber: number;
  initialMemberCount: number;
  initialScores: LeaderboardScore[];
}) {
  const [memberCount, setMemberCount] = useState(initialMemberCount);
  const [scores, setScores] = useState<LeaderboardScore[]>(initialScores);
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const [isMember, setIsMember] = useState<boolean | null>(null);
  const [myMemberId, setMyMemberId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const knownIds = useRef<Set<string>>(new Set(initialScores.map((s) => s.id)));

  const refetch = useCallback(async () => {
    const res = await fetch(`/api/groups/${code}/scores?puzzle=${puzzleNumber}`);
    if (!res.ok) return;
    const data = await res.json();

    const incomingIds: Set<string> = new Set(
      (data.scores as LeaderboardScore[]).map((s) => s.id)
    );
    const freshIds = new Set(
      Array.from(incomingIds).filter((id) => !knownIds.current.has(id))
    );

    knownIds.current = incomingIds;
    setMemberCount(data.memberCount);
    setScores(data.scores);

    if (freshIds.size > 0) {
      setNewIds(freshIds);
      setTimeout(() => setNewIds(new Set()), 500);
    }
  }, [code, puzzleNumber]);

  useEffect(() => {
    const t = getOrCreateIdentityToken();

    const supabase = getSupabaseBrowserClient();
    supabase
      .from("members")
      .select("id")
      .eq("group_id", groupId)
      .eq("identifier", t)
      .maybeSingle()
      .then(({ data }) => {
        setIsMember(!!data);
        setMyMemberId(data?.id ?? null);
      });
  }, [groupId]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      .channel(`scores-group-${groupId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "scores",
          filter: `group_id=eq.${groupId}`,
        },
        () => {
          refetch();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [groupId, refetch]);

  const waitingOn = Math.max(memberCount - scores.length, 0);

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <div className="flex items-start justify-between mb-1">
        <div>
          <h1 className="text-xl font-bold">{groupName}</h1>
          <p className="text-muted text-sm font-mono">
            Wordle #{puzzleNumber} · code {code}
          </p>
        </div>
        <CopyLinkButton path={`/join/${code}`} />
      </div>

      <p className="text-sm text-muted mb-6">
        {memberCount === 0
          ? "No one's joined yet — share the link"
          : waitingOn > 0
          ? `Waiting on ${waitingOn} player${waitingOn === 1 ? "" : "s"}`
          : "Everyone's submitted!"}
      </p>

      {isMember === false && (
        <div className="mb-6 rounded-xl border border-accent-muted bg-accent-muted/20 p-4">
          <p className="text-sm mb-3">You haven&apos;t joined this group yet.</p>
          <JoinGroupForm
            code={code}
            onJoined={(member) => {
              setIsMember(true);
              setMyMemberId(member.id);
              refetch();
            }}
          />
        </div>
      )}

      {scores.length === 0 ? (
        <p className="text-muted text-sm text-center py-12">
          No scores yet today — be the first!
        </p>
      ) : (
        <ul className="space-y-2">
          {scores.map((score, i) => (
            <ScoreRow
              key={score.id}
              score={score}
              rankLabel={getRankLabel(i)}
              isMe={myMemberId !== null && score.memberId === myMemberId}
              isNew={newIds.has(score.id)}
            />
          ))}
        </ul>
      )}

      {isMember && (
        <button
          onClick={() => setShowModal(true)}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-accent hover:bg-accent-hover text-black font-semibold rounded-full px-6 py-3 shadow-lg transition-colors"
        >
          Submit your score
        </button>
      )}

      <SubmitScoreModal
        open={showModal}
        onClose={() => setShowModal(false)}
        defaultGroupCode={code}
        onSubmitted={refetch}
      />
    </div>
  );
}
