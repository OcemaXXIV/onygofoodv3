import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireMember } from "@/lib/admin/auth";
import { canManage, canSeeRecipes } from "@/lib/admin/roles";
import { getOnygoId } from "@/lib/onygo-auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Administration | OnygoFood", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const member = await requireMember();
  const { data: { user } } = await (await createClient()).auth.getUser();
  const onygoId = user ? await getOnygoId(user.id) : null;
  return (
    <>
      <AdminNav name={member.full_name} onygoId={onygoId} manager={canManage(member.role)} recipes={canSeeRecipes(member.role)} />
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </>
  );
}
