-- OnygoFood : ajouts pour les codes de plats et les photos de recette.
-- Ajoute uniquement des colonnes : aucune donnée n'est modifiée ni supprimée. Peut être relancé sans risque.
alter table public.food_dishes add column if not exists code text;
alter table public.food_dish_steps add column if not exists photo_url text;
create unique index if not exists food_dishes_code_unique on public.food_dishes (lower(code)) where code is not null;
notify pgrst, 'reload schema';
