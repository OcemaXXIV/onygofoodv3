import { NextResponse } from "next/server";
import writeExcelFile from "write-excel-file/node";
import { getMember } from "@/lib/admin/auth";
import { canManage } from "@/lib/admin/roles";
import { IMPORT_COLUMNS } from "@/lib/dish-import";
import { createAdminClient } from "@/lib/supabase/admin";

const bold = (value: string) => ({ value, fontWeight: "bold" as const });
const header = (value: string) => ({ value, fontWeight: "bold" as const, textColor: "#FFFFFF", backgroundColor: "#192346" });

export async function GET() {
  const member = await getMember();
  if (!member || !canManage(member.role)) return NextResponse.json({ error: "Accès refusé." }, { status: 403 });

  const { data: categories } = await createAdminClient().from("food_categories").select("name").order("sort_order");
  const example = [
    "PL-01", "Poulet braisé", categories?.[0]?.name ?? "", 4500, "Poulet grillé et alloco", "", "", "", "oui", "non",
    "Poulet : 250 g ; Banane plantain : 150 g", "Mariner le poulet | Griller 30 minutes",
  ];

  const file = await writeExcelFile([
    {
      sheet: "Plats",
      data: [IMPORT_COLUMNS.map((c) => header(c.title))],
      columns: IMPORT_COLUMNS.map((c) => ({ width: c.width })),
      stickyRowsCount: 1,
    },
    {
      sheet: "Aide",
      data: [
        [header("Colonne"), header("Comment la remplir")],
        ...IMPORT_COLUMNS.map((c) => [c.title, c.help]),
        [],
        [bold("Catégories existantes")],
        ...(categories ?? []).map((c) => [c.name]),
        [],
        [bold("Les photos s'ajoutent ensuite, plat par plat, dans l'application.")],
      ],
      columns: [{ width: 30 }, { width: 85 }],
    },
    {
      sheet: "Exemple",
      data: [IMPORT_COLUMNS.map((c) => header(c.title)), example],
      columns: IMPORT_COLUMNS.map((c) => ({ width: c.width })),
    },
  ]).toBuffer();

  return new NextResponse(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="modele-plats-onygofood.xlsx"',
      "Cache-Control": "no-store",
    },
  });
}
