-- ============================================================================
-- SafeZam — Initial PostgreSQL Schema Migration
-- Drug Abuse Prevention & Awareness Platform — Zamfara State, Nigeria (SDG 3)
-- ============================================================================

create extension if not exists "pgcrypto";

-- Shared updated_at trigger function
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. profiles (linked 1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  lga text,
  community_role text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'ha')),
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_lga on public.profiles(lga);

create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.handle_updated_at();

-- Auto-create profile row on new Supabase Auth user signup (role is ALWAYS 'user')
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, lga, role)
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'lga', '')), ''),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Prevent non-admin users from escalating their own role via UPDATE
create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_role text;
begin
  if new.role is distinct from old.role then
    -- Allow service role / SQL editor migrations (auth.uid() is null)
    if auth.uid() is null then
      return new;
    end if;

    select p.role into caller_role
    from public.profiles p
    where p.id = auth.uid();

    if caller_role is distinct from 'admin' then
      raise exception 'Forbidden: only authorized administrators may modify user roles.';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_profiles_prevent_role_escalation
before update on public.profiles
for each row execute function public.prevent_role_self_escalation();

-- 2. categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_categories_slug on public.categories(slug);

create trigger trg_categories_updated_at
before update on public.categories
for each row execute function public.handle_updated_at();

-- 3. articles
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  title text not null check (char_length(trim(title)) >= 3),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  summary text not null check (char_length(trim(summary)) >= 10),
  content text not null check (char_length(trim(content)) >= 20),
  cover_image_url text,
  author_name text not null default 'SafeZam Editorial Team',
  reading_time_minutes integer not null default 4 check (reading_time_minutes between 1 and 90),
  language text not null default 'en' check (language in ('en', 'ha')),
  is_featured boolean not null default false,
  is_demo boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_articles_status_published on public.articles(status, published_at desc);
create index if not exists idx_articles_category on public.articles(category_id);
create index if not exists idx_articles_featured on public.articles(is_featured) where status = 'published';
create index if not exists idx_articles_language on public.articles(language);

create trigger trg_articles_updated_at
before update on public.articles
for each row execute function public.handle_updated_at();

-- 4. drug_risks
create table if not exists public.drug_risks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) >= 3),
  category text not null check (
    category in ('physical', 'mental', 'social', 'educational', 'economic', 'warning_signs')
  ),
  severity text not null default 'high' check (severity in ('moderate', 'high', 'critical')),
  summary text not null,
  details text not null,
  examples text[] not null default '{}',
  display_order integer not null default 1,
  is_published boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_drug_risks_category on public.drug_risks(category, display_order);

create trigger trg_drug_risks_updated_at
before update on public.drug_risks
for each row execute function public.handle_updated_at();

-- 5. prevention_tips
create table if not exists public.prevention_tips (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) >= 3),
  audience text not null check (
    audience in ('youth', 'students', 'families', 'educators', 'community')
  ),
  category text not null check (
    category in ('refusal_skills', 'healthy_habits', 'family_support', 'school_life', 'mental_wellbeing')
  ),
  summary text not null,
  action_steps text[] not null default '{}',
  is_featured boolean not null default false,
  is_published boolean not null default true,
  is_demo boolean not null default false,
  display_order integer not null default 1,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_prevention_tips_audience on public.prevention_tips(audience, display_order);

create trigger trg_prevention_tips_updated_at
before update on public.prevention_tips
for each row execute function public.handle_updated_at();

-- 6. support_services
create table if not exists public.support_services (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 3),
  service_type text not null check (
    service_type in ('helpline', 'counseling', 'emergency', 'family_support', 'youth_centre', 'rehabilitation')
  ),
  description text not null,
  how_to_access text not null,
  contact_phone text,
  contact_email text,
  website_url text,
  availability text,
  lga text,
  is_verified boolean not null default false,
  is_demo boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_support_services_type on public.support_services(service_type);
create index if not exists idx_support_services_lga on public.support_services(lga);

create trigger trg_support_services_updated_at
before update on public.support_services
for each row execute function public.handle_updated_at();

-- 7. health_facilities
create table if not exists public.health_facilities (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 3),
  facility_type text not null check (
    facility_type in (
      'hospital',
      'primary_health_centre',
      'rehabilitation_centre',
      'counseling_centre',
      'community_clinic'
    )
  ),
  lga text not null,
  zone text not null check (zone in ('Central', 'North', 'West')),
  address text,
  services_offered text[] not null default '{}',
  contact_phone text,
  operating_hours text,
  latitude double precision check (latitude is null or (latitude between 10.5 and 13.5)),
  longitude double precision check (longitude is null or (longitude between 4.8 and 7.6)),
  is_verified boolean not null default false,
  is_demo boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_health_facilities_lga on public.health_facilities(lga);
create index if not exists idx_health_facilities_zone on public.health_facilities(zone);
create index if not exists idx_health_facilities_type on public.health_facilities(facility_type);

create trigger trg_health_facilities_updated_at
before update on public.health_facilities
for each row execute function public.handle_updated_at();

-- 8. awareness_programs
create table if not exists public.awareness_programs (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) >= 3),
  organizer text not null,
  lga text not null,
  target_audience text not null,
  schedule_info text not null,
  description text not null,
  location_note text,
  status text not null default 'upcoming' check (status in ('upcoming', 'ongoing', 'completed')),
  is_verified boolean not null default false,
  is_demo boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_awareness_programs_lga on public.awareness_programs(lga);
create index if not exists idx_awareness_programs_status on public.awareness_programs(status);

create trigger trg_awareness_programs_updated_at
before update on public.awareness_programs
for each row execute function public.handle_updated_at();

-- 9. bookmarks
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  article_id uuid not null references public.articles(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, article_id)
);

create index if not exists idx_bookmarks_user on public.bookmarks(user_id, created_at desc);
create index if not exists idx_bookmarks_article on public.bookmarks(article_id);

-- 10. feedback
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  sender_name text,
  sender_email text,
  category text not null default 'general' check (
    category in ('general', 'content', 'resource_update', 'bug', 'partnership')
  ),
  subject text not null check (char_length(trim(subject)) between 3 and 160),
  message text not null check (char_length(trim(message)) between 10 and 4000),
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved')),
  admin_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_feedback_status on public.feedback(status, created_at desc);

create trigger trg_feedback_updated_at
before update on public.feedback
for each row execute function public.handle_updated_at();
