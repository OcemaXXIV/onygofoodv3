export type RecipeData = {
  allergens: string | null;
  food_dish_ingredients: { ingredient_name: string; quantity_text: string | null; sort_order: number }[];
  food_dish_steps: { step_number: number; instruction: string; photo_url: string | null }[];
};

/** Allergènes, ingrédients et étapes d'un plat. */
export function RecipeContent({ dish }: { dish: RecipeData }) {
  return (
    <>
      {dish.allergens && <p className="mt-3 font-semibold text-red-700">Allergènes : {dish.allergens}</p>}
      <h3 className="mt-3 font-semibold">Ingrédients</h3>
      {dish.food_dish_ingredients.length === 0 && <p className="text-nuit/60">Non renseignés.</p>}
      <ul className="list-disc pl-5">
        {[...dish.food_dish_ingredients].sort((a, b) => a.sort_order - b.sort_order).map((i, index) => (
          <li key={index}>{i.ingredient_name}{i.quantity_text && ` : ${i.quantity_text}`}</li>
        ))}
      </ul>
      <h3 className="mt-3 font-semibold">Préparation</h3>
      {dish.food_dish_steps.length === 0 && <p className="text-nuit/60">Non renseignée.</p>}
      <ol className="list-decimal pl-5">
        {[...dish.food_dish_steps].sort((a, b) => a.step_number - b.step_number).map((s) => (
          <li key={s.step_number} className="mt-2">
            {s.instruction}
            {s.photo_url && (
              <a href={s.photo_url} target="_blank" rel="noreferrer" className="mt-1 block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.photo_url} alt={`Étape ${s.step_number}`} className="max-h-64 rounded-xl object-contain" />
              </a>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
