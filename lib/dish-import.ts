// Lecture des lignes du fichier Excel d'import des plats.

export const IMPORT_COLUMNS = [
  { key: "code", title: "Code", width: 12, help: "Facultatif, unique (ex. PL-01)." },
  { key: "name", title: "Nom du plat *", width: 30, help: "Obligatoire." },
  { key: "category", title: "Catégorie", width: 18, help: "Nom d'une catégorie déjà créée (liste ci-dessous)." },
  { key: "price", title: "Prix FCFA *", width: 14, help: "Obligatoire, nombre entier (ex. 4500)." },
  { key: "short", title: "Description courte", width: 30, help: "Facultatif." },
  { key: "long", title: "Description détaillée", width: 40, help: "Facultatif." },
  { key: "allergens", title: "Allergènes", width: 20, help: "Facultatif." },
  { key: "info", title: "Informations complémentaires", width: 30, help: "Facultatif." },
  { key: "available", title: "Disponible (oui/non)", width: 20, help: "Vide = oui." },
  { key: "featured", title: "Mis en avant (oui/non)", width: 22, help: "Vide = non." },
  { key: "ingredients", title: "Ingrédients", width: 45, help: "Séparés par ; avec la quantité après : (ex. Poulet : 250 g ; Riz : 150 g)." },
  { key: "steps", title: "Étapes de préparation", width: 55, help: "Une étape par ligne dans la cellule (Alt+Entrée), ou séparées par |." },
] as const;

type Key = (typeof IMPORT_COLUMNS)[number]["key"];

export const MAX_IMPORT_ROWS = 500;

export type ImportedDish = {
  dish: {
    code: string | null;
    name: string;
    category_id: string | null;
    price_fcfa: number;
    short_description: string | null;
    detailed_description: string | null;
    allergens: string | null;
    extra_info: string | null;
    photo_url: null;
    is_available: boolean;
    is_featured: boolean;
  };
  ingredients: { ingredient_name: string; quantity_text: string | null; sort_order: number }[];
  steps: { step_number: number; instruction: string; photo_url: null }[];
};

type Context = {
  categories: { id: string; name: string }[];
  existing: { name: string; code: string | null }[];
};

const normalize = (s: string) => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
const text = (v: unknown) => (v === null || v === undefined ? "" : String(v).trim());

/**
 * Valide toutes les lignes. S'il y a une seule erreur, rien ne doit être importé.
 * Les plats déjà présents (même nom ou même code) sont ignorés : réimporter un fichier est sans risque.
 */
export function parseDishRows(rows: unknown[][], { categories, existing }: Context) {
  const dishes: ImportedDish[] = [];
  const errors: string[] = [];
  const skipped: string[] = [];

  const header = (rows[0] ?? []).map((v) => normalize(text(v)).replace(/ ?\*$/, ""));
  const position = Object.fromEntries(
    IMPORT_COLUMNS.map((c) => [c.key, header.indexOf(normalize(c.title).replace(/ ?\*$/, ""))]),
  ) as Record<Key, number>;
  if (position.name < 0 || position.price < 0) {
    return { dishes, skipped, errors: ["Colonnes « Nom du plat » et « Prix FCFA » introuvables. Utilisez le modèle."] };
  }

  const known = new Set(existing.map((d) => normalize(d.name)));
  const knownCodes = new Set(existing.flatMap((d) => (d.code ? [d.code.toUpperCase()] : [])));
  const names = new Set<string>();
  const codes = new Set<string>();
  let count = 0;

  for (let index = 1; index < rows.length; index++) {
    const row = rows[index];
    if (!row.some((v) => text(v))) continue;
    if (++count > MAX_IMPORT_ROWS) {
      errors.push(`Maximum ${MAX_IMPORT_ROWS} plats par fichier.`);
      break;
    }
    const get = (key: Key) => text(row[position[key]]);
    const problems: string[] = [];

    const name = get("name");
    if (!name) problems.push("nom manquant");
    const code = get("code").toUpperCase() || null;
    if (code && code.length > 20) problems.push("code de plus de 20 caractères");
    const rawPrice = get("price").replace(/\s|fcfa/gi, "");
    const price = Number(rawPrice);
    if (!/^\d+$/.test(rawPrice) || price > 10_000_000) problems.push("prix invalide");

    const categoryName = get("category");
    const category = categories.find((c) => normalize(c.name) === normalize(categoryName));
    if (categoryName && !category) problems.push(`catégorie « ${categoryName} » inconnue (créez-la d'abord)`);

    const yesNo = (key: "available" | "featured", fallback: boolean) => {
      const value = normalize(get(key));
      if (!value) return fallback;
      if (["oui", "o", "1", "true", "vrai", "x"].includes(value)) return true;
      if (["non", "n", "0", "false", "faux"].includes(value)) return false;
      problems.push(`« ${get(key)} » : écrivez oui ou non`);
      return fallback;
    };
    const available = yesNo("available", true);
    const featured = yesNo("featured", false);

    if (name && names.has(normalize(name))) problems.push("nom présent deux fois dans le fichier");
    if (code && codes.has(code)) problems.push("code présent deux fois dans le fichier");
    names.add(normalize(name));
    if (code) codes.add(code);

    if (problems.length) {
      errors.push(`Ligne ${index + 1} : ${problems.join(", ")}.`);
      continue;
    }
    if (known.has(normalize(name)) || (code && knownCodes.has(code))) {
      skipped.push(name);
      continue;
    }

    dishes.push({
      dish: {
        code,
        name,
        category_id: category?.id ?? null,
        price_fcfa: price,
        short_description: get("short") || null,
        detailed_description: get("long") || null,
        allergens: get("allergens") || null,
        extra_info: get("info") || null,
        photo_url: null,
        is_available: available,
        is_featured: featured,
      },
      ingredients: get("ingredients")
        .split(/[;\n]/)
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part, i) => {
          const colon = part.indexOf(":");
          return {
            ingredient_name: (colon < 0 ? part : part.slice(0, colon)).trim() || part,
            quantity_text: colon < 0 ? null : part.slice(colon + 1).trim() || null,
            sort_order: i + 1,
          };
        }),
      steps: get("steps")
        .split(/[|\n]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((instruction, i) => ({ step_number: i + 1, instruction, photo_url: null })),
    });
  }

  if (!errors.length && !count) errors.push("Le fichier ne contient aucun plat.");
  return { dishes, errors, skipped };
}
