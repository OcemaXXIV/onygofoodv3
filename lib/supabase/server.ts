import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseKey, supabaseUrl } from "./env";
import { secretKey } from "./secret";

/** Vrai si les variables Supabase sont renseignées. */
export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabaseKey && secretKey());
}

/** Client Supabase côté serveur (Server Components, Route Handlers, Server Actions).
 *  Il respecte la session de l'utilisateur connecté et les règles RLS. */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    supabaseUrl!,
    supabaseKey!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Un Server Component ne peut pas écrire de cookies.
            // Le rafraîchissement de session sera géré par proxy.ts (back-office).
          }
        },
      },
    },
  );
}
