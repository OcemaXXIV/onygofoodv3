import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { TeamRole } from "@/lib/types";
import { canManage, canSeeRecipes } from "./roles";

export type Member = { id: string; full_name: string; email: string; role: TeamRole };

/** Membre connecté, ou null. Un compte Supabase seul ne suffit pas : il faut être dans food_team_members. */
export const getMember = cache(async (): Promise<Member | null> => {
  if (!isSupabaseConfigured()) return null;
  const session = await createClient();
  const { data: { user } } = await session.auth.getUser();
  if (!user) return null;
  const { data } = await createAdminClient()
    .from("food_team_members")
    .select("id, full_name, email, role")
    .eq("auth_user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();
  return data as Member | null;
});

/** À appeler dans chaque page et chaque action du back-office. */
export async function requireMember() {
  const member = await getMember();
  if (!member) redirect("/admin/login?refus=1");
  return member;
}

/** Modification du catalogue : super admin et managers. */
export async function requireManager() {
  const member = await requireMember();
  if (!canManage(member.role)) redirect("/admin");
  return member;
}

/** Lecture des recettes : toute l'équipe sauf les livreurs. */
export async function requireRecipeAccess() {
  const member = await requireMember();
  if (!canSeeRecipes(member.role)) redirect("/admin");
  return member;
}
