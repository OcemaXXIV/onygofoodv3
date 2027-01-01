"use server";

import { revalidatePath } from "next/cache";
import { isUuid } from "@/lib/order-input";
import { createAdminClient } from "@/lib/supabase/admin";
import { ORDER_STATUSES, type OrderStatus, type TeamRole } from "@/lib/types";
import { requireManager, requireMember } from "./auth";
import { parseDish, type DishForm } from "./dish-input";
import { PRIMARY_ADMIN_EMAIL, ROLE_LABELS } from "./roles";

export type Result = { error?: string };

/** Les droits sont vérifiés ici, puis la base est utilisée avec la clé serveur. */
async function memberDb() {
  await requireMember();
  return createAdminClient();
}

async function managerDb() {
  await requireManager();
  return createAdminClient();
}

function done(error: { message: string } | null, message = "Enregistrement impossible."): Result {
  if (error) {
    console.error("Back-office :", error.message);
    return { error: message };
  }
  revalidatePath("/admin", "layout");
  return {};
}

export async function setOrderStatus(id: string, status: OrderStatus): Promise<Result> {
  const db = await memberDb();
  if (!isUuid(id) || !ORDER_STATUSES.includes(status)) return { error: "Statut invalide." };
  const current = await db.from("food_orders").select("status_times").eq("id", id).maybeSingle();
  if (current.error) return done(current.error);
  // L'heure de chaque étape est gardée pour le suivi du client.
  const status_times = { ...(current.data?.status_times as object), [status]: new Date().toISOString() };
  const { error } = await db.from("food_orders").update({ status, status_times }).eq("id", id);
  return done(error);
}

export async function updateDishQuick(id: string, patch: { price_fcfa?: number; is_available?: boolean }): Promise<Result> {
  const db = await managerDb();
  const clean: typeof patch = {};
  if (patch.price_fcfa !== undefined) {
    if (!Number.isInteger(patch.price_fcfa) || patch.price_fcfa < 0) return { error: "Prix invalide." };
    clean.price_fcfa = patch.price_fcfa;
  }
  if (typeof patch.is_available === "boolean") clean.is_available = patch.is_available;
  const { error } = await db.from("food_dishes").update({ ...clean, updated_at: new Date().toISOString() }).eq("id", id);
  return done(error);
}

export async function saveDish(id: string | null, form: DishForm): Promise<Result> {
  const db = await managerDb();
  const parsed = parseDish(form);
  if ("error" in parsed) return { error: parsed.error };
  const { dish, ingredients, steps, extras } = parsed;

  const write = (row: Partial<typeof dish>) =>
    id
      ? db.from("food_dishes").update({ ...row, updated_at: new Date().toISOString() }).eq("id", id).select("id").single()
      : db.from("food_dishes").insert(row).select("id").single();
  let saved = await write(dish);
  // Colonne pas encore créée (script mise-a-jour-8.sql) : le reste du plat s'enregistre quand même.
  if (saved.error?.message.includes("prep_time_minutes")) {
    if (dish.prep_time_minutes != null) return { error: "Exécutez d'abord le script mise-a-jour-8.sql dans Supabase, ou videz le temps de préparation." };
    const { prep_time_minutes: _unused, ...rest } = dish;
    saved = await write(rest);
  }
  if (saved.error) return done(saved.error, saved.error.code === "23505" ? "Ce code est déjà utilisé par un autre plat." : "Enregistrement impossible.");
  const dishId = saved.data.id as string;

  // On ajoute les nouvelles lignes de recette AVANT de retirer les anciennes : rien n'est perdu en cas d'échec.
  for (const [table, rows] of [["food_dish_ingredients", ingredients], ["food_dish_steps", steps]] as const) {
    const old = await db.from(table).select("id").eq("dish_id", dishId);
    if (old.error) return done(old.error);
    if (rows.length) {
      const inserted = await db.from(table).insert(rows.map((r) => ({ ...r, dish_id: dishId })));
      if (inserted.error) return done(inserted.error, "Plat enregistré, mais pas la recette. Réessayez.");
    }
    if (old.data.length) {
      const removed = await db.from(table).delete().in("id", old.data.map((r) => r.id));
      if (removed.error) return done(removed.error);
    }
  }
  // Suppléments : on garde leurs identifiants pour ne pas vider les paniers en cours.
  const known = await db.from("food_dish_extras").select("id").eq("dish_id", dishId);
  if (known.error) return done(known.error);
  const kept = new Set<string>();
  for (const { id: extraId, ...row } of extras) {
    if (extraId && known.data.some((e) => e.id === extraId)) {
      kept.add(extraId);
      const updated = await db.from("food_dish_extras").update(row).eq("id", extraId);
      if (updated.error) return done(updated.error);
    } else {
      const inserted = await db.from("food_dish_extras").insert({ ...row, dish_id: dishId });
      if (inserted.error) return done(inserted.error);
    }
  }
  const removed = known.data.filter((e) => !kept.has(e.id)).map((e) => e.id);
  if (removed.length) {
    const gone = await db.from("food_dish_extras").delete().in("id", removed);
    if (gone.error) return done(gone.error);
  }
  return done(null);
}

export async function duplicateDish(id: string): Promise<Result> {
  const db = await managerDb();
  const { data, error } = await db
    .from("food_dishes")
    .select("*, food_dish_ingredients(ingredient_name, quantity_text, sort_order), food_dish_steps(step_number, instruction, photo_url)")
    .eq("id", id)
    .single();
  if (error) return done(error);

  const { id: _id, created_at: _date, updated_at: _update, food_dish_ingredients, food_dish_steps, ...dish } = data;
  // La copie est masquée tant qu'elle n'a pas été relue.
  const copy = await db
    .from("food_dishes")
    .insert({ ...dish, code: null, name: `${dish.name} (copie)`, is_available: false, is_featured: false })
    .select("id")
    .single();
  if (copy.error) return done(copy.error);

  if (food_dish_ingredients.length) {
    const r = await db.from("food_dish_ingredients").insert(food_dish_ingredients.map((i: object) => ({ ...i, dish_id: copy.data.id })));
    if (r.error) return done(r.error);
  }
  if (food_dish_steps.length) {
    const r = await db.from("food_dish_steps").insert(food_dish_steps.map((s: object) => ({ ...s, dish_id: copy.data.id })));
    if (r.error) return done(r.error);
  }
  const extras = await db.from("food_dish_extras").select("name, price_fcfa, sort_order").eq("dish_id", id);
  if (extras.data?.length) {
    const r = await db.from("food_dish_extras").insert(extras.data.map((e) => ({ ...e, dish_id: copy.data.id })));
    if (r.error) return done(r.error);
  }
  return done(null);
}

export async function deleteDish(id: string): Promise<Result> {
  const db = await managerDb();
  const { error } = await db.from("food_dishes").delete().eq("id", id);
  return done(error, "Suppression impossible.");
}

export async function saveCategory(
  id: string | null,
  form: { name: string; description: string; display_order: number; is_visible: boolean },
): Promise<Result> {
  const db = await managerDb();
  const name = String(form.name ?? "").trim();
  if (!name) return { error: "Le nom est obligatoire." };
  const row = {
    name,
    description: String(form.description ?? "").trim() || null,
    sort_order: Number.isInteger(form.display_order) ? form.display_order : 0,
    is_visible: Boolean(form.is_visible),
  };
  const { error } = id
    ? await db.from("food_categories").update(row).eq("id", id)
    : await db.from("food_categories").insert(row);
  return done(error, "Enregistrement impossible (nom déjà utilisé ?).");
}

export async function deleteCategory(id: string): Promise<Result> {
  const db = await managerDb();
  const { error } = await db.from("food_categories").delete().eq("id", id);
  return done(error, "Suppression impossible.");
}

/** Efface toutes les commandes (le catalogue et l'équipe sont conservés). */
export async function deleteAllOrders(confirmation: string): Promise<Result> {
  const member = await requireMember();
  if (member.role !== "SUPER_ADMIN") return { error: "Réservé au super admin." };
  if (confirmation !== "SUPPRIMER") return { error: "Saisissez SUPPRIMER pour confirmer." };
  const { error } = await createAdminClient().from("food_orders").delete().not("id", "is", null);
  return done(error, "Suppression impossible.");
}

/** Adresse d'envoi temporaire pour une photo de plat (stockage « dishes »). */
export async function createPhotoUpload(type: string): Promise<{ error?: string; path?: string; token?: string }> {
  const db = await managerDb();
  const extension = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as Record<string, string>)[type];
  if (!extension) return { error: "Formats acceptés : JPG, PNG, WebP." };
  const { data, error } = await db.storage.from("dishes").createSignedUploadUrl(`${crypto.randomUUID()}.${extension}`);
  if (error) {
    console.error("Photo :", error.message);
    return { error: "Envoi impossible." };
  }
  return { path: data.path, token: data.token };
}

/** Membre modifiable par un super admin : ni soi-même, ni le premier super admin. */
async function editableMember(id: string) {
  const me = await requireMember();
  if (me.role !== "SUPER_ADMIN") return { error: "Réservé au super admin." };
  if (!isUuid(id)) return { error: "Membre introuvable." };
  const db = createAdminClient();
  const { data } = await db.from("food_team_members").select("id, email").eq("id", id).maybeSingle();
  if (!data) return { error: "Membre introuvable." };
  return { db, self: data.id === me.id, primary: data.email.toLowerCase() === PRIMARY_ADMIN_EMAIL };
}

export async function updateMember(
  id: string,
  form: { full_name: string; phone: string; role: TeamRole; is_active: boolean },
): Promise<Result> {
  const target = await editableMember(id);
  if (!target.db) return { error: target.error };
  const full_name = String(form.full_name ?? "").trim().slice(0, 80);
  const phone = String(form.phone ?? "").trim().slice(0, 30);
  if (!full_name || !phone) return { error: "Nom et téléphone obligatoires." };
  if (!Object.hasOwn(ROLE_LABELS, form.role)) return { error: "Rôle invalide." };
  // Son propre rôle et celui du premier super admin ne changent pas : il reste toujours un super admin.
  const locked = target.self || target.primary;
  const { error } = await target.db
    .from("food_team_members")
    .update({ full_name, phone, ...(locked ? {} : { role: form.role, is_active: Boolean(form.is_active) }) })
    .eq("id", id);
  return done(error);
}

/** Retire l'accès à OnygoFood. Le compte Supabase est conservé (base partagée avec une autre application). */
export async function deleteMember(id: string): Promise<Result> {
  const target = await editableMember(id);
  if (!target.db) return { error: target.error };
  if (target.self || target.primary) return { error: "Ce membre ne peut pas être supprimé." };
  const { error } = await target.db.from("food_team_members").delete().eq("id", id);
  return done(error, "Suppression impossible.");
}

export async function saveCity(id: string | null, form: { name: string; is_active: boolean }): Promise<Result> {
  const db = await managerDb();
  const name = String(form.name ?? "").trim().slice(0, 60);
  if (!name) return { error: "Le nom est obligatoire." };
  const row = { name, is_active: Boolean(form.is_active) };
  let error;
  if (id) {
    ({ error } = await db.from("food_cities").update(row).eq("id", id));
  } else {
    // La nouvelle ville reprend les réglages d'une ville existante (pays, horaires), sans frais de livraison.
    const model = await db.from("food_cities").select("country, cutoff_hour_local, max_advance_hours").limit(1).maybeSingle();
    if (model.error) return done(model.error);
    ({ error } = await db.from("food_cities").insert({ ...(model.data ?? {}), ...row, delivery_fee_fcfa: 0 }));
  }
  return done(error, "Enregistrement impossible (ville déjà existante ?).");
}

export async function deleteCity(id: string): Promise<Result> {
  const db = await managerDb();
  if (!isUuid(id)) return { error: "Ville introuvable." };
  const used = await db.from("food_orders").select("id", { count: "exact", head: true }).eq("city_id", id);
  if (used.error) return done(used.error);
  if (used.count) return { error: "Cette ville a des commandes : désactivez-la au lieu de la supprimer." };
  const { error } = await db.from("food_cities").delete().eq("id", id);
  return done(error, "Suppression impossible : désactivez plutôt cette ville.");
}

export type Handover = {
  id: string;
  order_number: string;
  status: OrderStatus;
  customer_name: string;
  total_fcfa: number;
  payment_method: string;
  items: string[];
};

/** Remise au client : le numéro ET le code secret du client doivent correspondre. */
export async function findHandover(number: string, code: string): Promise<{ error?: string; order?: Handover }> {
  const db = await memberDb();
  const { data, error } = await db
    .from("food_orders")
    .select("id, order_number:reference_code, status, customer_name, total_fcfa, payment_method, food_order_items(dish_name:dish_name_snapshot, quantity)")
    .eq("reference_code", String(number).trim().toUpperCase().slice(0, 20))
    .eq("tracking_secret", String(code).trim().toUpperCase().slice(0, 20))
    .maybeSingle();
  if (error) {
    console.error("Scan :", error.message);
    return { error: "Vérification impossible." };
  }
  if (!data) return { error: "Numéro ou code incorrect." };
  const { food_order_items, ...order } = data as unknown as Omit<Handover, "items"> & { food_order_items: { dish_name: string; quantity: number }[] };
  return { order: { ...order, items: food_order_items.map((i) => `${i.quantity} × ${i.dish_name}`) } };
}
