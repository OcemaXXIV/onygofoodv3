-- OnygoFood : temps de préparation des plats.
-- Ajoute une colonne : aucune donnée n'est modifiée ni supprimée. Peut être relancé sans risque.
alter table public.food_dishes add column if not exists prep_time_minutes integer check (prep_time_minutes >= 0);
notify pgrst, 'reload schema';
