import { createClient as createSupabase } from "@supabase/supabase-js";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/env";
import { secretKey } from "@/lib/supabase/secret";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

// Explique un refus d'accès à la personne connectée. Aucune clé n'est affichée.
const say = (message: string) =>
  new Response(message, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

export async function GET() {
  const url = supabaseUrl;
  const secret = secretKey();
  if (!url || !supabaseKey) return say("A. URL ou clé publique absente.");

  const session = await createClient();
  const { data: { user } } = await session.auth.getUser();
  if (!user) return say("B. Non connecté. Connectez-vous sur /admin/login puis rouvrez cette page.");

  const project = new URL(url).hostname.split(".")[0];
  if (!secret) return say(`C. SUPABASE_SERVICE_ROLE_KEY est absente de ce déploiement. Projet : ${project}`);
  if (secret.startsWith("sb_publishable_")) return say("D. La clé publique a été collée à la place de la clé secrète.");

  const db = createSupabase(url, secret, { auth: { persistSession: false } });
  const { data, error } = await db
    .from("food_team_members")
    .select("role, is_active, auth_user_id, email");
  if (error) return say(`E. La base refuse la clé secrète. Projet : ${project}. Erreur : ${error.message}`);
  if (data.length === 0) return say(`F. Aucun membre visible. Projet : ${project}. La clé n'est pas la clé secrète de ce projet.`);

  const mine = data.find((m) => m.auth_user_id === user.id);
  if (!mine) {
    const sameEmail = data.some((m) => m.email.toLowerCase() === user.email?.toLowerCase());
    return say(`G. Compte non rattaché. Projet : ${project}. Fiche avec le même e-mail : ${sameEmail ? "oui" : "non"}.`);
  }
  if (!mine.is_active) return say("H. Votre fiche est désactivée.");
  return say(`OK. Accès autorisé (${mine.role}). Projet : ${project}. Ouvrez /admin.`);
}
