import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export async function POST(
  req: NextRequest,
  { params }: { params: { code: string } }
) {
  const code = params.code.toUpperCase();
  const body = await req.json().catch(() => null);
  const displayName = typeof body?.displayName === "string" ? body.displayName.trim() : "";
  const identifier = typeof body?.identifier === "string" ? body.identifier.trim() : "";

  if (!displayName) {
    return NextResponse.json({ error: "Display name is required." }, { status: 400 });
  }
  if (!identifier) {
    return NextResponse.json({ error: "Missing identity token." }, { status: 400 });
  }

  const supabase = getSupabaseAdminClient();

  const { data: group, error: groupError } = await supabase
    .from("groups")
    .select("*")
    .eq("code", code)
    .maybeSingle();

  if (groupError || !group) {
    return NextResponse.json({ error: "Group not found." }, { status: 404 });
  }

  const { data: member, error: memberError } = await supabase
    .from("members")
    .upsert(
      { group_id: group.id, display_name: displayName, identifier },
      { onConflict: "group_id,identifier" }
    )
    .select()
    .single();

  if (memberError || !member) {
    return NextResponse.json(
      { error: memberError?.message ?? "Failed to join group." },
      { status: 500 }
    );
  }

  return NextResponse.json({ group, member }, { status: 200 });
}
