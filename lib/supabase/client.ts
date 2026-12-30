"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "./env";

/** Client Supabase pour le navigateur (composants "use client").
 *  Utilise la clé publique : les droits sont limités par les règles RLS. */
export function createClient() {
  return createBrowserClient(
    supabaseUrl!,
    supabaseKey!,
  );
}
