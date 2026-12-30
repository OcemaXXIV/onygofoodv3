-- Onygo ID : un identifiant unique par compte, commun à toutes les applications Onygo.
-- Ajoute une table ; ne modifie ni ne supprime aucune donnée existante. Peut être relancé sans risque.
begin;

create table if not exists public.onygo_ids (
  user_id uuid primary key references auth.users(id) on delete cascade,
  onygo_id text not null unique,
  created_at timestamptz not null default now()
);

-- Chacun ne voit que son propre identifiant ; les serveurs des applications les voient tous.
alter table public.onygo_ids enable row level security;
drop policy if exists onygo_ids_lecture on public.onygo_ids;
create policy onygo_ids_lecture on public.onygo_ids for select to authenticated using (user_id = auth.uid());
revoke all on public.onygo_ids from anon, authenticated;
grant select on public.onygo_ids to authenticated;
grant select, insert, update, delete on public.onygo_ids to service_role;

-- Attribue un identifiant du type ONY-7K3P9QXM (sans 0, O, 1, I, L, faciles à confondre).
create or replace function public.onygo_attribuer_id(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  alphabet constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  candidat text;
begin
  for essai in 1..5 loop
    if exists (select 1 from public.onygo_ids where user_id = p_user) then return; end if;
    select 'ONY-' || string_agg(substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1), '')
      into candidat from generate_series(1, 8);
    insert into public.onygo_ids (user_id, onygo_id) values (p_user, candidat) on conflict do nothing;
  end loop;
end $$;
revoke all on function public.onygo_attribuer_id(uuid) from public, anon, authenticated;

-- Nouveaux comptes. Une erreur ici ne doit jamais empêcher une inscription.
create or replace function public.onygo_nouveau_compte() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  begin
    perform public.onygo_attribuer_id(new.id);
  exception when others then
    raise warning 'Onygo ID non attribué : %', sqlerrm;
  end;
  return new;
end $$;

drop trigger if exists onygo_id_nouveau_compte on auth.users;
create trigger onygo_id_nouveau_compte after insert on auth.users
for each row execute function public.onygo_nouveau_compte();

-- Comptes déjà existants.
select public.onygo_attribuer_id(id) from auth.users;

commit;

-- Contrôle : les deux nombres doivent être identiques.
select (select count(*) from auth.users) as comptes, (select count(*) from public.onygo_ids) as onygo_id;
