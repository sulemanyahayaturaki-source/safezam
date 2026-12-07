-- ============================================================================
-- SafeZam — Row Level Security (RLS) Policies & Supabase Storage Setup
-- ============================================================================

-- Safe helper function checking if current authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Enable RLS on all 10 tables
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.articles enable row level security;
alter table public.drug_risks enable row level security;
alter table public.prevention_tips enable row level security;
alter table public.support_services enable row level security;
alter table public.health_facilities enable row level security;
alter table public.awareness_programs enable row level security;
alter table public.bookmarks enable row level security;
alter table public.feedback enable row level security;

-- ── profiles ────────────────────────────────────────────────
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can insert only their own non-admin profile"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'user');

create policy "Users can update their own profile without changing role"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

create policy "Admins can manage profiles"
  on public.profiles for all
  using (public.is_admin())
  with check (public.is_admin());

-- ── categories ──────────────────────────────────────────────
create policy "Public can read categories"
  on public.categories for select
  using (true);

create policy "Admins can manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- ── articles ────────────────────────────────────────────────
create policy "Public can read published articles"
  on public.articles for select
  using (status = 'published' or public.is_admin());

create policy "Admins can insert articles"
  on public.articles for insert
  with check (public.is_admin());

create policy "Admins can update articles"
  on public.articles for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete articles"
  on public.articles for delete
  using (public.is_admin());

-- ── drug_risks ──────────────────────────────────────────────
create policy "Public can read published drug risks"
  on public.drug_risks for select
  using (is_published = true or public.is_admin());

create policy "Admins can manage drug risks"
  on public.drug_risks for all
  using (public.is_admin())
  with check (public.is_admin());

-- ── prevention_tips ─────────────────────────────────────────
create policy "Public can read published prevention tips"
  on public.prevention_tips for select
  using (is_published = true or public.is_admin());

create policy "Admins can manage prevention tips"
  on public.prevention_tips for all
  using (public.is_admin())
  with check (public.is_admin());

-- ── support_services ────────────────────────────────────────
create policy "Public can read published support services"
  on public.support_services for select
  using (is_published = true or public.is_admin());

create policy "Admins can manage support services"
  on public.support_services for all
  using (public.is_admin())
  with check (public.is_admin());

-- ── health_facilities ───────────────────────────────────────
create policy "Public can read published health facilities"
  on public.health_facilities for select
  using (is_published = true or public.is_admin());

create policy "Admins can manage health facilities"
  on public.health_facilities for all
  using (public.is_admin())
  with check (public.is_admin());

-- ── awareness_programs ──────────────────────────────────────
create policy "Public can read published awareness programs"
  on public.awareness_programs for select
  using (is_published = true or public.is_admin());

create policy "Admins can manage awareness programs"
  on public.awareness_programs for all
  using (public.is_admin())
  with check (public.is_admin());

-- ── bookmarks ───────────────────────────────────────────────
create policy "Users can read their own bookmarks"
  on public.bookmarks for select
  using (auth.uid() = user_id);

create policy "Users can create their own bookmarks"
  on public.bookmarks for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own bookmarks"
  on public.bookmarks for delete
  using (auth.uid() = user_id);

-- ── feedback ────────────────────────────────────────────────
-- Anyone can submit feedback with status locked to 'new' and empty admin_notes
create policy "Anyone can submit feedback"
  on public.feedback for insert
  with check (
    status = 'new'
    and admin_notes is null
    and (user_id is null or user_id = auth.uid())
  );

create policy "Only admins can read feedback"
  on public.feedback for select
  using (public.is_admin());

create policy "Only admins can update feedback"
  on public.feedback for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Only admins can delete feedback"
  on public.feedback for delete
  using (public.is_admin());

-- ============================================================================
-- Supabase Storage Buckets & Policies
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('article-covers', 'article-covers', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Public read access for published image buckets
create policy "Public can view article cover images"
  on storage.objects for select
  using (bucket_id = 'article-covers');

create policy "Admins can upload article cover images"
  on storage.objects for insert
  with check (bucket_id = 'article-covers' and public.is_admin());

create policy "Admins can update article cover images"
  on storage.objects for update
  using (bucket_id = 'article-covers' and public.is_admin());

create policy "Admins can delete article cover images"
  on storage.objects for delete
  using (bucket_id = 'article-covers' and public.is_admin());

create policy "Public can view user avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Users can upload their own avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can update their own avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete their own avatar"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
