-- =====================================================================
-- NAVEEN KUMAR VEERAMSETTY — PORTFOLIO DATABASE SCHEMA (Supabase / PG)
-- =====================================================================
-- Run this script once in your Supabase SQL Editor.
-- It creates all tables, indexes, triggers, Row Level Security (RLS)
-- policies, and Storage bucket policies.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Helper: updated_at trigger
-- ---------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Admin Authorization Table (Strict DB-level RBAC)
-- ---------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  role text not null default 'admin' check (role in ('owner', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
  );
$$;

drop policy if exists "Admins can view own record" on public.admin_users;
create policy "Admins can view own record"
  on public.admin_users for select
  using (auth.uid() = user_id or public.is_admin());

-- Only service_role (SQL Editor) can insert/delete admin_users initially.

-- ---------------------------------------------------------------------
-- 1. profiles
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  display_name text not null,
  short_brand text not null default 'NAVEEN',
  monogram text not null default 'NKV',
  intro_label text not null default 'HELLO, I''M',
  headline text not null,
  subheadline text not null default '',
  bio text not null,
  about_intro text not null default '',
  academic_background text not null default '',
  technical_interests text[] not null default '{}',
  career_goals text not null default '',
  engineering_philosophy text not null default '',
  editorial_statement text not null default '',
  interests_outside_coding text[] not null default '{}',
  location text not null default 'Bengaluru, India',
  availability_status text not null default 'Open to internships & collaborations',
  is_available boolean not null default true,
  degree_label text not null default 'CSE Undergraduate | AI/ML Track',
  graduation_year text not null default '2028',
  email text not null default '',
  portrait_url text,
  portrait_shape text not null default 'circle' check (portrait_shape in ('circle', 'portrait', 'square')),
  portrait_focal_x integer not null default 50 check (portrait_focal_x between 0 and 100),
  portrait_focal_y integer not null default 30 check (portrait_focal_y between 0 and 100),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at before update on public.profiles
  for each row execute function public.handle_updated_at();

-- ---------------------------------------------------------------------
-- 2. timeline_items (About journey)
-- ---------------------------------------------------------------------
create table if not exists public.timeline_items (
  id uuid primary key default gen_random_uuid(),
  year_label text not null,
  title text not null,
  category text not null default 'Academic' check (category in ('Academic', 'Learning', 'Project', 'Internship', 'Hackathon', 'Milestone')),
  description text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_timeline_order on public.timeline_items(sort_order, is_published);

-- ---------------------------------------------------------------------
-- 3. education
-- ---------------------------------------------------------------------
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  degree text not null,
  specialization text not null default '',
  initial_track text not null default 'CSE Core',
  current_track text not null default 'CSE – Artificial Intelligence and Machine Learning (AI/ML)',
  track_transition text not null default 'From the beginning of the 3rd year onwards',
  location text not null default '',
  start_year text not null,
  end_year text not null,
  cgpa text not null default '',
  cgpa_scale text not null default '10.0',
  description text not null default '',
  logo_url text,
  campus_photo_url text,
  highlights text[] not null default '{}',
  scholarships text[] not null default '{}',
  -- Each item: { "semester": "Semester 1", "sgpa": "9.76", "notes": "", "is_public": false, "document_url": "" }
  semester_results jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 4. skill_categories & skills
-- ---------------------------------------------------------------------
create table if not exists public.skill_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.skill_categories(id) on delete cascade,
  name text not null,
  icon_key text not null default 'code',
  proficiency_label text not null default '',
  related_project_slug text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_skills_category on public.skills(category_id, sort_order);

-- ---------------------------------------------------------------------
-- 5. projects & project_images
-- ---------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  tagline text not null,
  category text not null default 'Full-Stack' check (category in ('AI/ML', 'Full-Stack', 'Frontend', 'Backend', 'Other')),
  status text not null default 'In Progress' check (status in ('Planning', 'In Progress', 'Prototype', 'Completed', 'Deployed', 'Archived')),
  thumbnail_url text,
  tech_stack text[] not null default '{}',
  overview text not null default '',
  problem_statement text not null default '',
  objectives text[] not null default '{}',
  proposed_solution text not null default '',
  individual_contribution text not null default '',
  key_features text[] not null default '{}',
  technical_architecture text not null default '',
  demo_video_url text,
  github_url text,
  live_url text,
  challenges text[] not null default '{}',
  lessons_learned text[] not null default '{}',
  future_improvements text[] not null default '{}',
  contributors text[] not null default '{}',
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_pub_feat on public.projects(is_published, is_featured, sort_order);
create index if not exists idx_projects_slug on public.projects(slug);

create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  image_url text not null,
  caption text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_project_images_project on public.project_images(project_id, sort_order);

-- ---------------------------------------------------------------------
-- 6. experiences
-- ---------------------------------------------------------------------
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  logo_url text,
  position text not null,
  employment_type text not null default 'Internship' check (employment_type in ('Internship', 'Employment', 'Freelance', 'Research', 'Volunteering', 'Leadership')),
  location text not null default '',
  start_date text not null,
  end_date text,
  is_current boolean not null default false,
  description text not null default '',
  responsibilities text[] not null default '{}',
  achievements text[] not null default '{}',
  tech_stack text[] not null default '{}',
  external_url text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 7. certificates
-- ---------------------------------------------------------------------
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null,
  issue_date text not null,
  credential_id text not null default '',
  verification_url text,
  description text not null default '',
  skills text[] not null default '{}',
  category text not null default 'Technical',
  file_url text,
  file_type text not null default 'image' check (file_type in ('image', 'pdf')),
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 8. achievements
-- ---------------------------------------------------------------------
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text not null,
  achievement_date text not null,
  category text not null default 'Academic' check (category in ('Academic', 'Scholarship', 'Hackathon', 'Competition', 'Ranking', 'Coding', 'Research', 'Publication', 'Leadership')),
  description text not null default '',
  evidence_url text,
  image_url text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 9. coding_profiles
-- ---------------------------------------------------------------------
create table if not exists public.coding_profiles (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('GitHub', 'LeetCode', 'HackerRank', 'CodeChef', 'GeeksforGeeks', 'Other')),
  username text not null default '',
  profile_url text not null default '',
  problems_solved integer,
  contest_rating integer,
  public_repos integer,
  followers integer,
  top_languages text[] not null default '{}',
  highlight_note text not null default '',
  stats_verified boolean not null default false,
  last_synced_at timestamptz,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 10. resumes
-- ---------------------------------------------------------------------
create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  track text not null default 'Software Engineering' check (track in ('Software Engineering', 'AI/ML', 'Full-Stack Development', 'General')),
  version_label text not null default 'v1.0',
  file_url text,
  notes text not null default '',
  is_default boolean not null default false,
  is_published boolean not null default false,
  last_updated_label text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 11. blog_posts
-- ---------------------------------------------------------------------
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content_markdown text not null default '',
  cover_image_url text,
  category text not null default 'Engineering',
  tags text[] not null default '{}',
  reading_time_minutes integer not null default 4,
  seo_title text not null default '',
  seo_description text not null default '',
  published_at timestamptz,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_blog_slug on public.blog_posts(slug);
create index if not exists idx_blog_pub on public.blog_posts(is_published, published_at desc);

-- ---------------------------------------------------------------------
-- 12. learning_items
-- ---------------------------------------------------------------------
create table if not exists public.learning_items (
  id uuid primary key default gen_random_uuid(),
  topic text not null,
  status text not null default 'Exploring' check (status in ('Exploring', 'Active', 'Practicing', 'Completed', 'Paused')),
  description text not null default '',
  start_date text not null default '',
  resource_label text not null default '',
  resource_url text,
  related_project_slug text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 13. gallery_albums & gallery_images
-- ---------------------------------------------------------------------
create table if not exists public.gallery_albums (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null default 'Personal',
  description text not null default '',
  cover_image_url text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  album_id uuid references public.gallery_albums(id) on delete set null,
  image_url text not null,
  title text not null default '',
  caption text not null default '',
  taken_at text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 14. social_links
-- ---------------------------------------------------------------------
create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  label text not null,
  url text not null,
  icon_key text not null default 'link',
  show_in_hero boolean not null default true,
  show_in_footer boolean not null default true,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 15. contact_messages (public INSERT only, admin SELECT/UPDATE/DELETE)
-- ---------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  subject text not null check (char_length(subject) between 1 and 180),
  message text not null check (char_length(message) between 5 and 4000),
  is_read boolean not null default false,
  is_archived boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_created on public.contact_messages(created_at desc);

-- ---------------------------------------------------------------------
-- 16. media_assets
-- ---------------------------------------------------------------------
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  storage_path text not null,
  public_url text not null,
  mime_type text not null,
  size_bytes bigint not null default 0,
  category text not null default 'general',
  alt_text text not null default '',
  width integer,
  height integer,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 17. site_settings
-- ---------------------------------------------------------------------
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  site_title text not null default 'Naveen Kumar Veeramsetty — Portfolio',
  meta_description text not null default '',
  keywords text not null default '',
  canonical_url text not null default '',
  og_image_url text,
  announcement_text text not null default '',
  announcement_active boolean not null default false,
  default_theme text not null default 'dark' check (default_theme in ('dark', 'light')),
  enable_command_palette boolean not null default true,
  enable_terminal boolean not null default true,
  enable_assistant boolean not null default true,
  footer_note text not null default 'Designed & engineered in Bengaluru, India.',
  analytics_id text not null default '',
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 18. activity_logs
-- ---------------------------------------------------------------------
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  entity text not null,
  summary text not null,
  actor_email text not null default '',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'timeline_items','education','skill_categories','skills','projects',
    'experiences','certificates','achievements','coding_profiles','resumes',
    'blog_posts','learning_items','gallery_albums','social_links','site_settings'
  ] loop
    execute format(
      'drop trigger if exists %I on public.%I',
      'set_' || tbl || '_updated_at',
      tbl
    );
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.handle_updated_at()',
      'set_' || tbl || '_updated_at',
      tbl
    );
  end loop;
end $$;

-- =====================================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================================

-- Enable RLS on all tables
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles','timeline_items','education','skill_categories','skills',
    'projects','project_images','experiences','certificates','achievements',
    'coding_profiles','resumes','blog_posts','learning_items',
    'gallery_albums','gallery_images','social_links','contact_messages',
    'media_assets','site_settings','activity_logs'
  ] loop
    execute format('alter table public.%I enable row level security', tbl);
  end loop;
end $$;

-- Public read only published rows; admin full CRUD
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles','timeline_items','education','skill_categories','skills',
    'projects','experiences','certificates','achievements',
    'coding_profiles','resumes','blog_posts','learning_items',
    'gallery_albums','gallery_images','social_links'
  ] loop
    execute format(
      'drop policy if exists %I on public.%I',
      'Public read published ' || tbl,
      tbl
    );
    execute format(
      'create policy %I on public.%I for select using (is_published = true or public.is_admin())',
      'Public read published ' || tbl,
      tbl
    );

    execute format(
      'drop policy if exists %I on public.%I',
      'Admin insert ' || tbl,
      tbl
    );
    execute format(
      'create policy %I on public.%I for insert with check (public.is_admin())',
      'Admin insert ' || tbl,
      tbl
    );

    execute format(
      'drop policy if exists %I on public.%I',
      'Admin update ' || tbl,
      tbl
    );
    execute format(
      'create policy %I on public.%I for update using (public.is_admin()) with check (public.is_admin())',
      'Admin update ' || tbl,
      tbl
    );

    execute format(
      'drop policy if exists %I on public.%I',
      'Admin delete ' || tbl,
      tbl
    );
    execute format(
      'create policy %I on public.%I for delete using (public.is_admin())',
      'Admin delete ' || tbl,
      tbl
    );
  end loop;
end $$;

-- project_images: readable if parent project is published or admin
drop policy if exists "Public read project_images" on public.project_images;
create policy "Public read project_images" on public.project_images for select
  using (
    public.is_admin() or exists (
      select 1 from public.projects p where p.id = project_id and p.is_published = true
    )
  );
drop policy if exists "Admin manage project_images" on public.project_images;
create policy "Admin manage project_images" on public.project_images for all
  using (public.is_admin()) with check (public.is_admin());

-- site_settings: public read, admin write
drop policy if exists "Public read site_settings" on public.site_settings;
create policy "Public read site_settings" on public.site_settings for select using (true);
drop policy if exists "Admin manage site_settings" on public.site_settings;
create policy "Admin manage site_settings" on public.site_settings for all
  using (public.is_admin()) with check (public.is_admin());

-- media_assets: public read, admin write
drop policy if exists "Public read media_assets" on public.media_assets;
create policy "Public read media_assets" on public.media_assets for select using (true);
drop policy if exists "Admin manage media_assets" on public.media_assets;
create policy "Admin manage media_assets" on public.media_assets for all
  using (public.is_admin()) with check (public.is_admin());

-- contact_messages: anonymous INSERT allowed, ONLY admin SELECT/UPDATE/DELETE
drop policy if exists "Anyone can submit contact message" on public.contact_messages;
create policy "Anyone can submit contact message" on public.contact_messages for insert
  with check (
    char_length(name) between 1 and 120 and
    char_length(email) between 3 and 254 and
    char_length(subject) between 1 and 180 and
    char_length(message) between 5 and 4000
  );
drop policy if exists "Admin read contact_messages" on public.contact_messages;
create policy "Admin read contact_messages" on public.contact_messages for select using (public.is_admin());
drop policy if exists "Admin update contact_messages" on public.contact_messages;
create policy "Admin update contact_messages" on public.contact_messages for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admin delete contact_messages" on public.contact_messages;
create policy "Admin delete contact_messages" on public.contact_messages for delete using (public.is_admin());

-- activity_logs: admin only
drop policy if exists "Admin manage activity_logs" on public.activity_logs;
create policy "Admin manage activity_logs" on public.activity_logs for all
  using (public.is_admin()) with check (public.is_admin());

-- Table privileges are separate from RLS policies. These grants provide only
-- the operations used by the app; RLS still restricts admin-only rows/actions.
grant usage on schema public to anon, authenticated;
grant select on public.admin_users to authenticated;

grant select on public.resumes to anon, authenticated;
grant insert, update, delete on public.resumes to authenticated;

grant select on public.media_assets to anon, authenticated;
grant insert, update, delete on public.media_assets to authenticated;

grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

grant select, insert, update, delete on public.activity_logs to authenticated;

-- =====================================================================
-- SUPABASE STORAGE BUCKET
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  26214400, -- 25 MB
  array['image/jpeg','image/png','image/webp','application/pdf','video/mp4']
)
on conflict (id) do nothing;

drop policy if exists "Public view portfolio-media" on storage.objects;
create policy "Public view portfolio-media"
  on storage.objects for select
  using (bucket_id = 'portfolio-media');

drop policy if exists "Admin upload portfolio-media" on storage.objects;
create policy "Admin upload portfolio-media"
  on storage.objects for insert
  with check (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "Admin update portfolio-media" on storage.objects;
create policy "Admin update portfolio-media"
  on storage.objects for update
  using (bucket_id = 'portfolio-media' and public.is_admin())
  with check (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "Admin delete portfolio-media" on storage.objects;
create policy "Admin delete portfolio-media"
  on storage.objects for delete
  using (bucket_id = 'portfolio-media' and public.is_admin());

-- =====================================================================
-- AFTER RUNNING THIS SCRIPT:
-- 1. Create your admin user in Supabase Auth -> Users -> Add User.
-- 2. Register that user as admin:
--    INSERT INTO public.admin_users (user_id, email, role)
--    VALUES ('<AUTH_USER_UUID>', '<YOUR_EMAIL>', 'owner');
-- 3. Run supabase/seed.sql to load your initial editable portfolio data.
-- =====================================================================
