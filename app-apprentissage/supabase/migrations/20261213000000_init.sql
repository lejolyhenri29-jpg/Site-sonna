-- Schéma de la base Supabase de l'app.
-- Principe : la base ne contient que le strict nécessaire (RGPD, minimisation).

-- 1. Progression synchronisée : une ligne par utilisateur, données en JSON.
create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

-- Chacun ne peut lire et écrire QUE sa propre ligne.
create policy "progress: lecture de ses données" on public.progress
  for select using (auth.uid() = user_id);
create policy "progress: création de ses données" on public.progress
  for insert with check (auth.uid() = user_id);
create policy "progress: mise à jour de ses données" on public.progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "progress: suppression de ses données" on public.progress
  for delete using (auth.uid() = user_id);

-- 2. Cache des explications IA (partagé, contenu pédagogique uniquement, aucune donnée personnelle).
create table if not exists public.explain_cache (
  key text primary key,
  text text not null,
  model text,
  created_at timestamptz not null default now()
);
alter table public.explain_cache enable row level security;
-- Aucune policy : seule la fonction serveur (clé service) y accède.

-- 3. Compteur quotidien d'explications IA par utilisateur RevenueCat (identifiant pseudonyme).
create table if not exists public.explain_usage (
  app_user_id text not null,
  day date not null default (now() at time zone 'utc')::date,
  count integer not null default 0,
  primary key (app_user_id, day)
);
alter table public.explain_usage enable row level security;

-- Incrémente et renvoie le compteur du jour, de façon atomique.
create or replace function public.increment_explain_usage(p_user text)
returns integer
language sql
security definer
set search_path = public
as $$
  insert into public.explain_usage (app_user_id, day, count)
  values (p_user, (now() at time zone 'utc')::date, 1)
  on conflict (app_user_id, day) do update set count = public.explain_usage.count + 1
  returning count;
$$;
revoke all on function public.increment_explain_usage(text) from public, anon, authenticated;

-- Nettoyage : on ne garde pas l'historique d'usage plus de 30 jours.
create or replace function public.purge_explain_usage()
returns void language sql security definer set search_path = public as $$
  delete from public.explain_usage where day < (now() at time zone 'utc')::date - 30;
$$;
revoke all on function public.purge_explain_usage() from public, anon, authenticated;
