import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

type ScoreSubmissionResult = { groupCode: string; success: boolean; error?: string };

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);

  const identifier = typeof body?.identifier === "string" ? body.identifier.trim() : "";
  const groupCodes: string[] = Array.isArray(body?.groupCodes)
    ? body.groupCodes.filter((c: unknown): c is string => typeof c === "string")
    : [];
  const puzzleNumber = Number(body?.puzzleNumber);
  const guesses = body?.guesses === null || body?.guesses === undefined ? null : Number(body.guesses);
  const grid = typeof body?.grid === "string" ? body.grid : "";

  if (!identifier || groupCodes.length === 0 || !Number.isFinite(puzzleNumber) || !grid) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }
  if (guesses !== null && (!Number.isFinite(guesses) || guesses < 1 || guesses > 6)) {
    return NextResponse.json({ error: "Invalid guess count." }, { status: 400 });
  }

  const supabase = getSupabaseAdminClient();
  const results: ScoreSubmissionResult[] = [];

  for (const rawCode of groupCodes) {
    const code = rawCode.toUpperCase();

    const { data: group } = await supabase
      .from("groups")
      .select("id")
      .eq("code", code)
      .maybeSingle();

    if (!group) {
      results.push({ groupCode: code, success: false, error: "Group not found." });
      continue;
    }

    const { data: member } = await supabase
      .from("members")
      .select("id")
      .eq("group_id", group.id)
      .eq("identifier", identifier)
      .maybeSingle();

    if (!member) {
      results.push({ groupCode: code, success: false, error: "You haven't joined this group." });
      continue;
    }

    const { error } = await supabase.from("scores").upsert(
      {
        group_id: group.id,
        member_id: member.id,
        puzzle_number: puzzleNumber,
        guesses,
        grid,
      },
      { onConflict: "group_id,member_id,puzzle_number" }
    );

    results.push({ groupCode: code, success: !error, error: error?.message });
  }

  const anySuccess = results.some((r) => r.success);
  return NextResponse.json({ results }, { status: anySuccess ? 200 : 400 });
}
