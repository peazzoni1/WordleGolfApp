import { notFound } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentPuzzleNumber } from "@/lib/puzzle";
import { sortableGuesses } from "@/lib/scoring";
import { GroupLeaderboard } from "@/components/GroupLeaderboard";
import type { LeaderboardScore } from "@/components/ScoreRow";

export default async function GroupPage({
  params,
}: {
  params: { code: string };
}) {
  const code = params.code.toUpperCase();
  const supabase = getSupabaseServerClient();
  const puzzleNumber = getCurrentPuzzleNumber();

  const { data: group } = await supabase
    .from("groups")
    .select("*")
    .eq("code", code)
    .maybeSingle();

  if (!group) notFound();

  const { count: memberCount } = await supabase
    .from("members")
    .select("id", { count: "exact", head: true })
    .eq("group_id", group.id);

  const { data: rawScores } = await supabase
    .from("scores")
    .select("id, guesses, grid, submitted_at, member_id, members(display_name)")
    .eq("group_id", group.id)
    .eq("puzzle_number", puzzleNumber);

  const scores: LeaderboardScore[] = (rawScores ?? [])
    .map((s) => {
      const member = Array.isArray(s.members) ? s.members[0] : s.members;
      return {
        id: s.id,
        memberId: s.member_id,
        displayName: member?.display_name ?? "Unknown",
        guesses: s.guesses,
        grid: s.grid,
        submittedAt: s.submitted_at,
      };
    })
    .sort((a, b) => sortableGuesses(a.guesses) - sortableGuesses(b.guesses));

  return (
    <GroupLeaderboard
      groupId={group.id}
      code={group.code}
      groupName={group.name}
      puzzleNumber={puzzleNumber}
      initialMemberCount={memberCount ?? 0}
      initialScores={scores}
    />
  );
}
