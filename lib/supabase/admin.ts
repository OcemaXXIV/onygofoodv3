import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";
import { secretKey } from "./secret";

/** ATTENTION : ce client contourne toutes les règles de sécurité (RLS).
 *  Serveur uniquement. Pour le public : ne lire que des colonnes publiques.
 *  Pour l'équipe : vérifier les droits avant toute action. */
export function createAdminClient() {
  const url = supabaseUrl;
  const key = secretKey();
  if (!url || !key) throw new Error("Configuration Supabase serveur manquante.");

  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
