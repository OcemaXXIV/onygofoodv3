import { NextResponse } from "next/server";
import { getMember } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  // Refuse les requêtes venant d'un autre site.
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return fail("Origine refusée.", 403);

  const member = await getMember();
  if (!member) return fail("Connexion requise.", 401);
  if (member.role !== "SUPER_ADMIN") return fail("Seul le super admin peut ajouter un membre.", 403);

  const body = await request.json().catch(() => null);
  const full_name = String(body?.full_name ?? "").trim().slice(0, 80);
  const phone = String(body?.phone ?? "").trim().slice(0, 30);
  const email = String(body?.email ?? "").trim().toLowerCase().slice(0, 120);
  const role = String(body?.role ?? "");
  if (!["SUPER_ADMIN", "MANAGER", "KITCHEN", "COURIER"].includes(role)) return fail("Choisissez un rôle.");
  if (!full_name || !phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Nom, téléphone et e-mail valides obligatoires.");

  const password = String(body?.password ?? "");
  if (password && (password.length < 8 || password.length > 72)) return fail("Mot de passe : 8 à 72 caractères.");

  const admin = createAdminClient();
  const row = await admin.from("food_team_members").insert({ full_name, phone, email, role }).select("id").single();
  if (row.error) return fail(row.error.code === "23505" ? "Cet e-mail est déjà membre." : "Création impossible.", 409);

  const link = async (userId: string, message: string) => {
    const { error } = await admin.from("food_team_members").update({ auth_user_id: userId }).eq("id", row.data.id);
    if (error) {
      console.error("Liaison du compte :", error.message);
      await admin.from("food_team_members").delete().eq("id", row.data.id);
      return fail("Impossible de relier le compte. Réessayez.", 500);
    }
    return NextResponse.json({ ok: true, message }, { status: 201 });
  };

  // Compte déjà présent dans Supabase (ancien membre, autre application) : on le relie sans toucher à son mot de passe.
  const existing = await findUserId(admin, email);
  if (existing) return link(existing, "Membre ajouté. Ce compte existait déjà : la personne garde son mot de passe (sinon « Mot de passe oublié »).");

  const site = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
  const created = password
    ? await admin.auth.admin.createUser({ email, password, email_confirm: true })
    : await admin.auth.admin.inviteUserByEmail(email, { redirectTo: `${site.replace(/\/$/, "")}/admin/mot-de-passe` });
  if (created.error) {
    console.error("Compte :", created.error.message);
    await admin.from("food_team_members").delete().eq("id", row.data.id);
    return fail(password ? "Création du compte impossible." : "Invitation non envoyée. Ajoutez un mot de passe provisoire, ou configurez les e-mails (SMTP) dans Supabase.", 502);
  }
  return link(created.data.user.id, password ? "Compte créé. Transmettez le mot de passe à la personne." : "Invitation envoyée.");
}

async function findUserId(admin: ReturnType<typeof createAdminClient>, email: string) {
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) return null;
    const user = data.users.find((u) => u.email?.toLowerCase() === email);
    if (user) return user.id;
    if (data.users.length < 200) return null;
  }
  return null;
}
