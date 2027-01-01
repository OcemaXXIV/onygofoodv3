import { NextResponse } from "next/server";
import { getMember } from "@/lib/admin/auth";

/** Dit au site client si la personne connectée fait partie de l'équipe. */
export async function GET() {
  return NextResponse.json({ member: Boolean(await getMember()) }, { headers: { "Cache-Control": "no-store" } });
}
