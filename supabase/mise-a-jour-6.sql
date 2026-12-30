-- OnygoFood : suppléments, accompagnements inclus et heures de suivi.
-- Ajoute seulement : aucune donnée n'est modifiée ni supprimée. Peut être relancé sans risque.
begin;
alter table public.food_dishes add column if not exists sides_included text;
alter table public.food_orders add column if not exists status_times jsonb not null default '{}'::jsonb;
create table if not exists public.food_dish_extras (
  id uuid primary key default gen_random_uuid(),
  dish_id uuid not null references public.food_dishes(id) on delete cascade,
  name text not null,
  price_fcfa integer not null check (price_fcfa >= 0),
  sort_order integer not null default 0
);
alter table public.food_dish_extras enable row level security;
revoke all on public.food_dish_extras from anon, authenticated;
grant select, insert, update, delete on public.food_dish_extras to service_role;
commit;
notify pgrst, 'reload schema';
