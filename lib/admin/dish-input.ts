export type DishForm = {
  name: string;
  code: string;
  category_id: string;
  price_fcfa: string;
  short_description: string;
  long_description: string;
  allergens: string;
  extra_info: string;
  sides_included: string;
  prep_time_minutes?: string;
  extras: { id?: string; name: string; price: string }[];
  photo_url: string | null;
  is_available: boolean;
  is_featured: boolean;
  ingredients: { name: string; quantity: string }[];
  steps: { instruction: string; photo_url: string | null }[];
};

const text = (v: unknown) => String(v ?? "").trim();

export function parseDish(form: DishForm) {
  const name = text(form.name);
  const price = Number(text(form.price_fcfa));
  if (!name) return { error: "Le nom du plat est obligatoire." };
  if (!text(form.price_fcfa) || !Number.isInteger(price) || price < 0) return { error: "Prix invalide (nombre entier en FCFA)." };

  const extras = form.extras.filter((e) => text(e.name));
  if (extras.some((e) => !/^\d+$/.test(text(e.price)))) return { error: "Prix de supplément invalide (nombre entier, 0 si offert)." };

  const prep = text(form.prep_time_minutes);
  if (prep && !/^\d{1,4}$/.test(prep)) return { error: "Temps de préparation invalide (nombre de minutes)." };

  return {
    extras: extras.map((e, index) => ({ id: e.id, name: text(e.name).slice(0, 60), price_fcfa: Number(text(e.price)), sort_order: index + 1 })),
    dish: {
      name,
      code: text(form.code).toUpperCase().slice(0, 20) || null,
      category_id: form.category_id || null,
      price_fcfa: price,
      short_description: text(form.short_description) || null,
      detailed_description: text(form.long_description) || null,
      allergens: text(form.allergens) || null,
      extra_info: text(form.extra_info) || null,
      sides_included: text(form.sides_included) || null,
      // Absent des imports Excel : la valeur en base n'est alors pas touchée.
      ...(form.prep_time_minutes === undefined ? {} : { prep_time_minutes: prep ? Number(prep) : null }),
      photo_url: form.photo_url || null,
      is_available: Boolean(form.is_available),
      is_featured: Boolean(form.is_featured),
    },
    ingredients: form.ingredients
      .filter((i) => text(i.name))
      .map((i, index) => ({ ingredient_name: text(i.name), quantity_text: text(i.quantity) || null, sort_order: index + 1 })),
    steps: form.steps
      .map((s) => ({ instruction: text(s.instruction), photo_url: s.photo_url || null }))
      .filter((s) => s.instruction || s.photo_url)
      .map((s, index) => ({ step_number: index + 1, ...s })),
  };
}
