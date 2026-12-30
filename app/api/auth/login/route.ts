import { NextResponse } from "next/server";
import { resolveEmail, sameOrigin, tooManyAttempts } from "@/lib/onygo-auth";
import { createClient } from "@/lib/supabase/server";

const fail = (error: string, status = 401) => NextResponse.json({ error }, { status });
// Même message que l'identifiant soit inconnu ou le mot de passe faux.
const WRONG = "Identifiant ou mot de passe incorrect.";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("Origine refusée.", 403);
  const body = await request.json().catch(() => null);
  const identifier = String(body?.identifier ?? "").slice(0, 120);
  const password = String(body?.password ?? "").slice(0, 200);
  if (!identifier || !password) return fail(WRONG);
  if (tooManyAttempts(request, identifier)) return fail("Trop d'essais. Réessayez dans 10 minutes.", 429);

  const email = await resolveEmail(identifier);
  if (!email) return fail(WRONG);
  const { error } = await (await createClient()).auth.signInWithPassword({ email, password });
  if (error) return fail(error.message === "Invalid login credentials" ? WRONG : "Connexion impossible pour le moment.");
  return NextResponse.json({ ok: true });
}
