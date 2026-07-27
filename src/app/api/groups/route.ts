import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { generateGroupCode } from "@/lib/groupCode";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const identifier = typeof body?.identifier === "string" ? body.identifier.trim() : "";

  if (!name) {
    return NextResponse.json({ error: "Group name is required." }, { status: 400 });
  }
  if (!identifier) {
    return NextResponse.json({ error: "Missing identity token." }, { status: 400 });
  }

  const supabase = getSupabaseAdminClient();

  let code = "";
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = generateGroupCode();
    const { data: existing } = await supabase
      .from("groups")
      .select("id")
      .eq("code", candidate)
      .maybeSingle();
    if (!existing) {
      code = candidate;
      break;
    }
  }

  if (!code) {
    return NextResponse.json(
      { error: "Could not generate a unique group code, please try again." },
      { status: 500 }
    );
  }

  const { data: group, error } = await supabase
    .from("groups")
    .insert({ name, code, owner_id: identifier })
    .select()
    .single();

  if (error || !group) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to create group." },
      { status: 500 }
    );
  }

  return NextResponse.json({ group }, { status: 201 });
}
