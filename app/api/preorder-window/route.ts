import { NextResponse } from "next/server";
import { getPreorderWindow } from "@/lib/preorder";

export const dynamic = "force-dynamic";

/** Heure de référence du serveur (le téléphone du client peut être mal réglé). */
export function GET() {
  return NextResponse.json(getPreorderWindow(), { headers: { "Cache-Control": "no-store" } });
}
