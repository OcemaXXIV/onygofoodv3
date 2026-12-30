import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import readXlsxFile from "read-excel-file/node";
import { getMember } from "@/lib/admin/auth";
import { canManage } from "@/lib/admin/roles";
import { parseDishRows } from "@/lib/dish-import";
import { createAdminClient } from "@/lib/supabase/admin";

const fail = (error: string, status = 400, details: string[] = []) => NextResponse.json({ error, details }, { status });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return fail("Origine refusée.", 403);
  const member = await getMember();
  if (!member || !canManage(member.role)) return fail("Accès refusé.", 403);

  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return fail("Choisissez un fichier.");
  if (file.size > 2 * 1024 * 1024) return fail("Fichier trop lourd (2 Mo maximum).");

  let rows: unknown[][];
  try {
    const sheets = await readXlsxFile(Buffer.from(await file.arrayBuffer()));
    rows = (sheets.find((s) => s.sheet === "Plats") ?? sheets[0]).data;
  } catch {
    return fail("Fichier illisible. Enregistrez-le au format Excel (.xlsx).");
  }

  const db = createAdminClient();
  const [categories, existing] = await Promise.all([
    db.from("food_categories").select("id, name"),
    db.from("food_dishes").select("name, code"),
  ]);
  if (categories.error || existing.error) {
    console.error("Import :", (categories.error ?? existing.error)?.message);
    return fail("Import impossible pour le moment.", 500);
  }

  const { dishes, errors, skipped } = parseDishRows(rows, { categories: categories.data, existing: existing.data });
  if (errors.length) return fail("Aucun plat importé. Corrigez le fichier puis recommencez.", 400, errors.slice(0, 20));

  if (dishes.length) {
    const withIds = dishes.map((d) => ({ ...d, id: crypto.randomUUID() }));
    const ids = withIds.map((d) => d.id);
    const ingredients = withIds.flatMap((d) => d.ingredients.map((i) => ({ ...i, dish_id: d.id })));
    const steps = withIds.flatMap((d) => d.steps.map((s) => ({ ...s, dish_id: d.id })));

    let { error } = await db.from("food_dishes").insert(withIds.map((d) => ({ id: d.id, ...d.dish })));
    if (!error && ingredients.length) ({ error } = await db.from("food_dish_ingredients").insert(ingredients));
    if (!error && steps.length) ({ error } = await db.from("food_dish_steps").insert(steps));
    if (error) {
      console.error("Import :", error.message);
      // Tout ou rien : on retire ce qui vient d'être créé.
      await db.from("food_dish_ingredients").delete().in("dish_id", ids);
      await db.from("food_dish_steps").delete().in("dish_id", ids);
      await db.from("food_dishes").delete().in("id", ids);
      return fail("Aucun plat importé : la base a refusé le fichier.", 500);
    }
    revalidatePath("/admin", "layout");
  }

  return NextResponse.json({ imported: dishes.length, skipped });
}
