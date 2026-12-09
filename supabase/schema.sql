-- Appli potager : à coller dans le SQL Editor de Supabase (une seule fois)
-- Tables préfixées potager_

create table if not exists potager_parcelles (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  exposition text not null default 'soleil' check (exposition in ('soleil', 'mi-ombre', 'ombre')),
  ordre int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists potager_cultures (
  id uuid primary key default gen_random_uuid(),
  parcelle_id uuid references potager_parcelles(id) on delete set null,
  nom text not null,
  type text not null default 'legume',          -- legume, fruit, fleur, aromatique
  cycle text not null default 'annuelle',       -- annuelle, vivace, arbre
  besoin_eau int not null default 2 check (besoin_eau between 1 and 3), -- 1 faible, 2 moyen, 3 fort
  gel_sensible boolean not null default false,
  tuteur boolean not null default false,
  limaces boolean not null default false,
  mildiou boolean not null default false,
  jours_recolte int,
  date_plantation date not null default current_date,
  quantite text,
  notes text,
  actif boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists potager_taches (
  id uuid primary key default gen_random_uuid(),
  culture_id uuid references potager_cultures(id) on delete cascade,
  parcelle_id uuid references potager_parcelles(id) on delete set null,
  type text not null,                           -- arrosage, protection, chaleur, vent, limaces, mildiou, recolte
  note text,
  done_at timestamptz not null default now()
);
create index if not exists potager_taches_culture_idx on potager_taches (culture_id, type, done_at desc);

-- Corrections météo à l'heure près (écrasent les prévisions)
create table if not exists potager_meteo_hours (
  hour_key text primary key,                    -- ex: 2026-12-09T14:00 (heure locale)
  temp numeric,
  rain_mm numeric,
  wind numeric,
  note text,
  created_at timestamptz not null default now()
);

-- Sécurité : accès ouvert avec la clé anon (comme une appli perso sans connexion).
-- Si tu as une authentification, remplace "using (true)" par ta condition.
alter table potager_parcelles enable row level security;
alter table potager_cultures enable row level security;
alter table potager_taches enable row level security;
alter table potager_meteo_hours enable row level security;

drop policy if exists potager_parcelles_all on potager_parcelles;
drop policy if exists potager_cultures_all on potager_cultures;
drop policy if exists potager_taches_all on potager_taches;
drop policy if exists potager_meteo_hours_all on potager_meteo_hours;

create policy potager_parcelles_all on potager_parcelles for all to anon, authenticated using (true) with check (true);
create policy potager_cultures_all on potager_cultures for all to anon, authenticated using (true) with check (true);
create policy potager_taches_all on potager_taches for all to anon, authenticated using (true) with check (true);
create policy potager_meteo_hours_all on potager_meteo_hours for all to anon, authenticated using (true) with check (true);

-- Tes 4 parcelles (ajoutées seulement si la table est vide)
insert into potager_parcelles (nom, exposition, ordre)
select * from (values
  ('Soleil 3x4 m', 'soleil', 1),
  ('Soleil 4x2 m', 'soleil', 2),
  ('Mi-ombre 3x1 m', 'mi-ombre', 3),
  ('Ombre 3x2 m', 'ombre', 4)
) as v(nom, exposition, ordre)
where not exists (select 1 from potager_parcelles);
