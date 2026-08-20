-- Filantropy — Phase 2 schema
-- Paste this into the Supabase SQL Editor (Project > SQL Editor > New query) and run once.
-- No extensions required — distance uses a plain haversine calculation so this works on any
-- Supabase plan without enabling PostGIS.

-- ─────────────────────────────────────────────────────────────────────────
-- profiles — one row per authenticated user, keyed to auth.users
-- ─────────────────────────────────────────────────────────────────────────
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  city text,
  lat double precision,
  lng double precision,
  radius_km numeric not null default 5,
  audience_mode text not null default 'volunteer' check (audience_mode in ('volunteer', 'organization')),
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────
-- causes — fixed lookup table (Environment, Education, Seniors, ...)
-- ─────────────────────────────────────────────────────────────────────────
create table causes (
  id serial primary key,
  slug text not null unique,
  label text not null
);

-- ─────────────────────────────────────────────────────────────────────────
-- organizations
-- ─────────────────────────────────────────────────────────────────────────
create table organizations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references profiles(id) on delete set null,
  name text not null,
  description text,
  logo_url text,
  verified boolean not null default false,
  city text,
  address text,
  lat double precision,
  lng double precision,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────
-- opportunities
-- ─────────────────────────────────────────────────────────────────────────
create table opportunities (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  cause_id int not null references causes(id),
  title text not null,
  description text not null,
  photo_url text,
  address text,
  lat double precision not null,
  lng double precision not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  schedule_label text not null, -- e.g. "Sat, Jul 26 · 9–12pm" — display string, source of truth is starts_at/ends_at
  spots_total int not null,
  spots_remaining int not null,
  requirements text,
  status text not null default 'open' check (status in ('open', 'full', 'closed')),
  created_at timestamptz not null default now()
);

create index opportunities_cause_id_idx on opportunities(cause_id);
create index opportunities_org_id_idx on opportunities(org_id);
create index opportunities_status_idx on opportunities(status);

-- ─────────────────────────────────────────────────────────────────────────
-- applications
-- ─────────────────────────────────────────────────────────────────────────
create table applications (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references opportunities(id) on delete cascade,
  volunteer_id uuid not null references profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed')),
  message text,
  created_at timestamptz not null default now(),
  unique (opportunity_id, volunteer_id)
);

create index applications_volunteer_id_idx on applications(volunteer_id);

-- ─────────────────────────────────────────────────────────────────────────
-- saved_opportunities
-- ─────────────────────────────────────────────────────────────────────────
create table saved_opportunities (
  volunteer_id uuid not null references profiles(id) on delete cascade,
  opportunity_id uuid not null references opportunities(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (volunteer_id, opportunity_id)
);

-- ─────────────────────────────────────────────────────────────────────────
-- survey_responses — Phase 4 matching quiz
-- ─────────────────────────────────────────────────────────────────────────
create table survey_responses (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  answers jsonb not null,
  cause_scores jsonb not null,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────
-- nearby_opportunities — the primary matching signal (distance) done server-side
-- so a single call returns filtered, sorted, distance-annotated results.
-- ─────────────────────────────────────────────────────────────────────────
create or replace function nearby_opportunities(
  user_lat double precision,
  user_lng double precision,
  radius_km numeric default 5,
  cause_slugs text[] default null,
  search_query text default null,
  sort_by text default 'distance' -- 'distance' | 'date' | 'need'
)
returns table (
  id uuid,
  org_id uuid,
  org_name text,
  org_verified boolean,
  cause_slug text,
  cause_label text,
  title text,
  description text,
  photo_url text,
  address text,
  starts_at timestamptz,
  schedule_label text,
  spots_total int,
  spots_remaining int,
  requirements text,
  status text,
  distance_km double precision
)
language sql stable
as $$
  select
    o.id, o.org_id, org.name as org_name, org.verified as org_verified,
    c.slug as cause_slug, c.label as cause_label,
    o.title, o.description, o.photo_url, o.address, o.starts_at, o.schedule_label,
    o.spots_total, o.spots_remaining, o.requirements, o.status,
    (
      6371 * acos(
        least(1.0, greatest(-1.0,
          cos(radians(user_lat)) * cos(radians(o.lat)) *
          cos(radians(o.lng) - radians(user_lng)) +
          sin(radians(user_lat)) * sin(radians(o.lat))
        ))
      )
    ) as distance_km
  from opportunities o
  join organizations org on org.id = o.org_id
  join causes c on c.id = o.cause_id
  where
    (
      6371 * acos(
        least(1.0, greatest(-1.0,
          cos(radians(user_lat)) * cos(radians(o.lat)) *
          cos(radians(o.lng) - radians(user_lng)) +
          sin(radians(user_lat)) * sin(radians(o.lat))
        ))
      )
    ) <= radius_km
    and (cause_slugs is null or c.slug = any(cause_slugs))
    and (
      search_query is null
      or o.title ilike '%' || search_query || '%'
      or org.name ilike '%' || search_query || '%'
      or c.label ilike '%' || search_query || '%'
    )
  order by
    case when sort_by = 'distance' then distance_km end asc,
    case when sort_by = 'date' then o.starts_at end asc,
    case when sort_by = 'need' then o.spots_remaining end asc;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- decrement_spots — atomic spot decrement + auto status flip to 'full', called
-- right after an application insert so two volunteers applying at once can't
-- both grab the last spot.
-- ─────────────────────────────────────────────────────────────────────────
-- security definer: a volunteer applying isn't the opportunity's org owner, so this needs
-- to bypass the owner-only RLS update policy above. Scope is tight (one row, two columns,
-- clamped) so that's safe; search_path is pinned per Postgres security-definer best practice.
create or replace function decrement_spots(p_opportunity_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update opportunities
  set
    spots_remaining = greatest(spots_remaining - 1, 0),
    status = case when spots_remaining - 1 <= 0 then 'full' else status end
  where id = p_opportunity_id;
end;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- Row Level Security
-- ─────────────────────────────────────────────────────────────────────────
alter table profiles enable row level security;
alter table organizations enable row level security;
alter table opportunities enable row level security;
alter table applications enable row level security;
alter table saved_opportunities enable row level security;
alter table survey_responses enable row level security;

-- profiles: public read of name/avatar (needed to show org owner names etc.), self-write
create policy "profiles are publicly readable" on profiles for select using (true);
create policy "users manage their own profile" on profiles for insert with check (auth.uid() = id);
create policy "users update their own profile" on profiles for update using (auth.uid() = id);

-- organizations & opportunities: public read, org owner writes
create policy "organizations are publicly readable" on organizations for select using (true);
create policy "org owners manage their organization" on organizations for insert with check (auth.uid() = owner_id);
create policy "org owners update their organization" on organizations for update using (auth.uid() = owner_id);

create policy "opportunities are publicly readable" on opportunities for select using (true);
create policy "org owners manage their opportunities" on opportunities for insert with check (
  exists (select 1 from organizations where organizations.id = org_id and organizations.owner_id = auth.uid())
);
create policy "org owners update their opportunities" on opportunities for update using (
  exists (select 1 from organizations where organizations.id = org_id and organizations.owner_id = auth.uid())
);

-- applications: volunteer sees/manages only their own; org owner can see applications to their opportunities
create policy "volunteers read their own applications" on applications for select using (
  auth.uid() = volunteer_id
  or exists (
    select 1 from opportunities o join organizations org on org.id = o.org_id
    where o.id = opportunity_id and org.owner_id = auth.uid()
  )
);
create policy "volunteers create their own applications" on applications for insert with check (auth.uid() = volunteer_id);
create policy "volunteers update their own applications" on applications for update using (auth.uid() = volunteer_id);

-- saved_opportunities: strictly owner-only
create policy "volunteers manage their saved opportunities" on saved_opportunities for all using (auth.uid() = volunteer_id);

-- survey_responses: strictly owner-only
create policy "volunteers manage their survey responses" on survey_responses for all using (auth.uid() = profile_id);

-- causes: public read, no writes from the client
alter table causes enable row level security;
create policy "causes are publicly readable" on causes for select using (true);

-- ─────────────────────────────────────────────────────────────────────────
-- seed: causes (fixed lookup — not city-specific, safe to run once)
-- ─────────────────────────────────────────────────────────────────────────
insert into causes (slug, label) values
  ('environment', 'Environment'),
  ('education', 'Education'),
  ('seniors', 'Seniors'),
  ('animal-welfare', 'Animal Welfare'),
  ('health', 'Health'),
  ('skills-training', 'Skills Training'),
  ('community', 'Community');
