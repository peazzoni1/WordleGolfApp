import { notFound } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { JoinGroupForm } from "@/components/JoinGroupForm";

export default async function JoinPage({
  params,
}: {
  params: { code: string };
}) {
  const code = params.code.toUpperCase();
  const supabase = getSupabaseServerClient();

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

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm text-center">
        <p className="text-muted text-sm mb-1">You&apos;re joining</p>
        <h1 className="text-2xl font-bold mb-1">{group.name}</h1>
        <p className="text-muted text-sm font-mono mb-8">
          {memberCount ?? 0} member{(memberCount ?? 0) === 1 ? "" : "s"} · code {code}
        </p>
        <JoinGroupForm code={code} redirectOnJoin submitLabel="Join" />
      </div>
    </main>
  );
}
