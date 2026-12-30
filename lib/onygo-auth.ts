import "server-only";
import { createAdminClient } from "./supabase/admin";
import { parseOnygoId } from "./onygo-id";

/**
 * Retrouve l'e-mail derrière un Onygo ID ou un e-mail saisi.
 * L'e-mail ne doit JAMAIS être renvoyé au navigateur : connaître un Onygo ID ne doit rien révéler.
 */
export async function resolveEmail(identifier: string) {
  const value = identifier.trim();
  if (value.includes("@")) return value.toLowerCase();
  const onygoId = parseOnygoId(value);
  if (!onygoId) return null;
  const db = createAdminClient();
  const { data } = await db.from("onygo_ids").select("user_id").eq("onygo_id", onygoId).maybeSingle();
  if (!data) return null;
  const user = await db.auth.admin.getUserById(data.user_id);
  return user.data.user?.email ?? null;
}

/** Onygo ID d'un compte, ou null (par exemple si le script SQL n'a pas encore été exécuté). */
export async function getOnygoId(userId: string): Promise<string | null> {
  const { data } = await createAdminClient().from("onygo_ids").select("onygo_id").eq("user_id", userId).maybeSingle();
  return data?.onygo_id ?? null;
}

// Frein aux essais répétés (par serveur ; Supabase applique aussi ses propres limites).
const attempts = new Map<string, { count: number; until: number }>();

export function tooManyAttempts(request: Request, identifier: string) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "?";
  const key = `${ip}|${identifier.toLowerCase().replace(/[\s-]/g, "")}`;
  const now = Date.now();
  if (attempts.size > 5000) attempts.clear();
  const entry = attempts.get(key);
  if (!entry || entry.until < now) {
    attempts.set(key, { count: 1, until: now + 10 * 60_000 });
    return false;
  }
  return ++entry.count > 10;
}

export const sameOrigin = (request: Request) => {
  const origin = request.headers.get("origin");
  return !origin || new URL(origin).host === request.headers.get("host");
};
