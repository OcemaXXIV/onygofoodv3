import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { resolveEmail, sameOrigin, tooManyAttempts } from "@/lib/onygo-auth";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/env";

const DONE = "Si ce compte existe, un e-mail vient d'être envoyé.";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Origine refusée." }, { status: 403 });
  const body = await request.json().catch(() => null);
  const identifier = String(body?.identifier ?? "").slice(0, 120);
  if (!identifier || tooManyAttempts(request, `reset:${identifier}`)) return NextResponse.json({ message: DONE });

  const email = await resolveEmail(identifier);
  if (email) {
    const site = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
    // Mode « implicit » : le lien fonctionne même ouvert sur un autre appareil.
    const supabase = createClient(supabaseUrl!, supabaseKey!, { auth: { persistSession: false, flowType: "implicit" } });
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${site.replace(/\/$/, "")}/admin/mot-de-passe`,
    });
    if (error) console.error("Mot de passe oublié :", error.message);
  }
  return NextResponse.json({ message: DONE });
}
