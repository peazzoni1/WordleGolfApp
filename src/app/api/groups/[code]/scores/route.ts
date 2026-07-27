import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentPuzzleNumber } from "@/lib/puzzle";
import { sortableGuesses } from "@/lib/scoring";

export async function GET(
  req: NextRequest,
  { params }: { params: { code: string } }
) {
  const code = params.code.toUpperCase();
  const puzzleParam = req.nextUrl.searchParams.get("puzzle");
  const puzzleNumber = puzzleParam ? Number(puzzleParam) : getCurrentPuzzleNumber();

  if (!Number.isFinite(puzzleNumber)) {
    return NextResponse.json({ error: "Invalid puzzle number." }, { status: 400 });
  }

  const supabase = getSupabaseServerClient();

  const { data: group, error: groupError } = await supabase
    .from("groups")
    .select("*")
    .eq("code", code)
    .maybeSingle();

  if (groupError || !group) {
    return NextResponse.json({ error: "Group not found." }, { status: 404 });
  }

  const { count: memberCount } = await supabase
    .from("members")
    .select("id", { count: "exact", head: true })
    .eq("group_id", group.id);

  const { data: scores, error: scoresError } = await supabase
    .from("scores")
    .select("id, guesses, grid, submitted_at, member_id, members(display_name)")
    .eq("group_id", group.id)
    .eq("puzzle_number", puzzleNumber);

  if (scoresError) {
    return NextResponse.json({ error: scoresError.message }, { status: 500 });
  }

  const leaderboard = (scores ?? [])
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

  return NextResponse.json({
    group: { name: group.name, code: group.code, cutoffHour: group.cutoff_hour },
    puzzleNumber,
    memberCount: memberCount ?? 0,
    scores: leaderboard,
  });
}
