import { TeamForm } from "@/components/admin/TeamForm";
import { TeamList, type TeamRow } from "@/components/admin/TeamList";
import { requireMember } from "@/lib/admin/auth";
import { PRIMARY_ADMIN_EMAIL } from "@/lib/admin/roles";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function TeamPage() {
  const member = await requireMember();
  const supabase = createAdminClient();
  const { data } = await supabase.from("food_team_members").select("id, auth_user_id, full_name, phone, email, role, is_active").order("full_name");
  const { data: ids } = await supabase.from("onygo_ids").select("user_id, onygo_id");
  const members = (data ?? []).map((m) => ({ ...m, onygo_id: ids?.find((i) => i.user_id === m.auth_user_id)?.onygo_id ?? null }));
  const superAdmin = member.role === "SUPER_ADMIN";

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Équipes</h1>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <TeamList members={members as TeamRow[]} canEdit={superAdmin} selfId={member.id} primaryEmail={PRIMARY_ADMIN_EMAIL} />
        {superAdmin ? <TeamForm /> : <p>Seul le super admin peut gérer les membres.</p>}
      </div>
    </>
  );
}
