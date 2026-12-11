-- ============================================================================
-- Portfolio CMS & Admin Dashboard — Initial Supabase Schema
-- Run this in Supabase SQL Editor (Dashboard -> SQL Editor -> New query)
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Authorized administrators table
-- Only users listed here can access admin write operations.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'admin' check (role in ('owner', 'admin')),
  created_at timestamptz not null default now()
);

-- Security-definer helper used by RLS policies
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
  );
$$;

-- 2. Section-level content with draft & published JSON snapshots
create table if not exists public.site_content (
  section_key text primary key check (section_key in ('hero', 'about', 'contact', 'seo', 'settings')),
  draft_data jsonb not null default '{}'::jsonb,
  published_data jsonb not null default '{}'::jsonb,
  is_published boolean not null default true,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

-- 3. Skills categories & items
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  name text not null,
  sort_order integer not null default 0,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text not null default '',
  category text not null default '',
  short_desc text not null default '',
  detail text not null default '',
  stack text[] not null default '{}',
  cover_image_url text,
  gallery_urls text[] not null default '{}',
  live_url text,
  github_url text,
  badge_text text default 'Concept project',
  featured boolean not null default false,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Process steps
create table if not exists public.process_steps (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  sort_order integer not null default 0,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Navigation items
create table if not exists public.navigation_items (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  href text not null,
  sort_order integer not null default 0,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Media library metadata (files live in Supabase Storage bucket: portfolio-media)
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  public_url text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null default 0,
  alt_text text default '',
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 8. Private contact form messages
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  subject text default '' check (char_length(subject) <= 200),
  message text not null check (char_length(message) between 5 and 5000),
  status text not null default 'unread' check (status in ('unread', 'read', 'archived')),
  created_at timestamptz not null default now()
);

-- 9. Revision history for publishing & rollback audit trail
create table if not exists public.content_revisions (
  id uuid primary key default gen_random_uuid(),
  section_key text not null,
  snapshot jsonb not null,
  action text not null check (action in ('draft', 'publish', 'unpublish', 'restore')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_skills_sort on public.skills (sort_order, created_at);
create index if not exists idx_projects_sort on public.projects (sort_order, created_at);
create index if not exists idx_projects_published on public.projects (published);
create index if not exists idx_process_sort on public.process_steps (sort_order, created_at);
create index if not exists idx_nav_sort on public.navigation_items (sort_order, created_at);
create index if not exists idx_messages_status on public.contact_messages (status, created_at desc);
create index if not exists idx_revisions_section on public.content_revisions (section_key, created_at desc);

-- Updated-at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_site_content_updated on public.site_content;
create trigger trg_site_content_updated before update on public.site_content
  for each row execute function public.set_updated_at();

drop trigger if exists trg_skills_updated on public.skills;
create trigger trg_skills_updated before update on public.skills
  for each row execute function public.set_updated_at();

drop trigger if exists trg_projects_updated on public.projects;
create trigger trg_projects_updated before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists trg_process_updated on public.process_steps;
create trigger trg_process_updated before update on public.process_steps
  for each row execute function public.set_updated_at();

drop trigger if exists trg_nav_updated on public.navigation_items;
create trigger trg_nav_updated before update on public.navigation_items
  for each row execute function public.set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.admin_users enable row level security;
alter table public.site_content enable row level security;
alter table public.skills enable row level security;
alter table public.projects enable row level security;
alter table public.process_steps enable row level security;
alter table public.navigation_items enable row level security;
alter table public.media_assets enable row level security;
alter table public.contact_messages enable row level security;
alter table public.content_revisions enable row level security;

-- admin_users: users can check only their own row; only admins can view all
drop policy if exists "admin_users_select_self_or_admin" on public.admin_users;
create policy "admin_users_select_self_or_admin" on public.admin_users
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- site_content: anyone can read published rows; only admins can write
drop policy if exists "site_content_public_read" on public.site_content;
create policy "site_content_public_read" on public.site_content
  for select to anon, authenticated
  using (is_published = true or public.is_admin());

drop policy if exists "site_content_admin_all" on public.site_content;
create policy "site_content_admin_all" on public.site_content
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- skills: anyone can read enabled skills; only admins can modify
drop policy if exists "skills_public_read" on public.skills;
create policy "skills_public_read" on public.skills
  for select to anon, authenticated
  using (enabled = true or public.is_admin());

drop policy if exists "skills_admin_all" on public.skills;
create policy "skills_admin_all" on public.skills
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- projects: anyone can read published projects; only admins can modify
drop policy if exists "projects_public_read" on public.projects;
create policy "projects_public_read" on public.projects
  for select to anon, authenticated
  using (published = true or public.is_admin());

drop policy if exists "projects_admin_all" on public.projects;
create policy "projects_admin_all" on public.projects
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- process_steps: anyone can read enabled steps; only admins can modify
drop policy if exists "process_public_read" on public.process_steps;
create policy "process_public_read" on public.process_steps
  for select to anon, authenticated
  using (enabled = true or public.is_admin());

drop policy if exists "process_admin_all" on public.process_steps;
create policy "process_admin_all" on public.process_steps
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- navigation_items: anyone can read enabled items; only admins can modify
drop policy if exists "nav_public_read" on public.navigation_items;
create policy "nav_public_read" on public.navigation_items
  for select to anon, authenticated
  using (enabled = true or public.is_admin());

drop policy if exists "nav_admin_all" on public.navigation_items;
create policy "nav_admin_all" on public.navigation_items
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- media_assets: public read, admin write
drop policy if exists "media_public_read" on public.media_assets;
create policy "media_public_read" on public.media_assets
  for select to anon, authenticated
  using (true);

drop policy if exists "media_admin_all" on public.media_assets;
create policy "media_admin_all" on public.media_assets
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- contact_messages: anonymous insert allowed (public contact form), ONLY admins can read/update/delete
drop policy if exists "messages_public_insert" on public.contact_messages;
create policy "messages_public_insert" on public.contact_messages
  for insert to anon, authenticated
  with check (
    char_length(name) between 1 and 120
    and char_length(email) between 3 and 254
    and char_length(message) between 5 and 5000
    and status = 'unread'
  );

drop policy if exists "messages_admin_read" on public.contact_messages;
create policy "messages_admin_read" on public.contact_messages
  for select to authenticated
  using (public.is_admin());

drop policy if exists "messages_admin_update" on public.contact_messages;
create policy "messages_admin_update" on public.contact_messages
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "messages_admin_delete" on public.contact_messages;
create policy "messages_admin_delete" on public.contact_messages
  for delete to authenticated
  using (public.is_admin());

-- content_revisions: admin only
drop policy if exists "revisions_admin_all" on public.content_revisions;
create policy "revisions_admin_all" on public.content_revisions
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- STORAGE BUCKET & POLICIES
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  52428800, -- 50 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'video/mp4', 'video/webm']
)
on conflict (id) do nothing;

drop policy if exists "portfolio_media_public_read" on storage.objects;
create policy "portfolio_media_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'portfolio-media');

drop policy if exists "portfolio_media_admin_insert" on storage.objects;
create policy "portfolio_media_admin_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "portfolio_media_admin_update" on storage.objects;
create policy "portfolio_media_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'portfolio-media' and public.is_admin())
  with check (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "portfolio_media_admin_delete" on storage.objects;
create policy "portfolio_media_admin_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'portfolio-media' and public.is_admin());

-- ============================================================================
-- SEED DATA (Matches existing live portfolio content)
-- ============================================================================

insert into public.site_content (section_key, draft_data, published_data, is_published, published_at)
values
  ('hero', jsonb_build_object(
    'hud', 'SYS.ONLINE — WEBGL / R3F',
    'kicker', 'Creative Developer',
    'heading', E'Building Digital\nExperiences.',
    'subtitle', '',
    'description', 'I design and develop immersive digital experiences through creative technology, thoughtful interfaces, and modern web development.',
    'primaryCtaLabel', 'Explore my work',
    'primaryCtaLink', '#projects',
    'secondaryCtaLabel', 'Let''s connect',
    'secondaryCtaLink', '#contact',
    'visible', true
  ), jsonb_build_object(
    'hud', 'SYS.ONLINE — WEBGL / R3F',
    'kicker', 'Creative Developer',
    'heading', E'Building Digital\nExperiences.',
    'subtitle', '',
    'description', 'I design and develop immersive digital experiences through creative technology, thoughtful interfaces, and modern web development.',
    'primaryCtaLabel', 'Explore my work',
    'primaryCtaLink', '#projects',
    'secondaryCtaLabel', 'Let''s connect',
    'secondaryCtaLink', '#contact',
    'visible', true
  ), true, now()),

  ('about', jsonb_build_object(
    'label', 'About',
    'heading', E'Beyond Code.\nInto Experiences.',
    'lead', 'I’m a fictional developer persona who treats the browser as a stage: interfaces that move, respond and feel spatial, while staying fast and readable.',
    'body', 'This site is a portfolio concept. The biography is a placeholder — replace it with your own story, and keep claims you can stand behind. I care about the craft between design and engineering: motion that explains, 3D that serves the idea, and code that stays maintainable.',
    'imageUrl', '',
    'visible', true
  ), jsonb_build_object(
    'label', 'About',
    'heading', E'Beyond Code.\nInto Experiences.',
    'lead', 'I’m a fictional developer persona who treats the browser as a stage: interfaces that move, respond and feel spatial, while staying fast and readable.',
    'body', 'This site is a portfolio concept. The biography is a placeholder — replace it with your own story, and keep claims you can stand behind. I care about the craft between design and engineering: motion that explains, 3D that serves the idea, and code that stays maintainable.',
    'imageUrl', '',
    'visible', true
  ), true, now()),

  ('contact', jsonb_build_object(
    'label', 'Contact',
    'heading', E'Have Something\nInteresting in Mind?',
    'lead', 'Let’s create something worth experiencing.',
    'email', '',
    'github', '',
    'linkedin', '',
    'availability', 'Available for select projects',
    'ctaLabel', 'Start a conversation',
    'formEnabled', true
  ), jsonb_build_object(
    'label', 'Contact',
    'heading', E'Have Something\nInteresting in Mind?',
    'lead', 'Let’s create something worth experiencing.',
    'email', '',
    'github', '',
    'linkedin', '',
    'availability', 'Available for select projects',
    'ctaLabel', 'Start a conversation',
    'formEnabled', true
  ), true, now()),

  ('seo', jsonb_build_object(
    'siteTitle', 'Creative Developer — Immersive Portfolio',
    'metaDescription', 'Immersive 3D creative developer portfolio.',
    'homeTitle', 'Creative Developer — Immersive Portfolio',
    'homeDescription', 'Immersive 3D creative developer portfolio.',
    'ogTitle', 'Creative Developer — Immersive Portfolio',
    'ogDescription', 'Immersive 3D creative developer portfolio.',
    'ogImage', '',
    'canonicalUrl', 'https://tutorial090.vercel.app/',
    'allowIndexing', true
  ), jsonb_build_object(
    'siteTitle', 'Creative Developer — Immersive Portfolio',
    'metaDescription', 'Immersive 3D creative developer portfolio.',
    'homeTitle', 'Creative Developer — Immersive Portfolio',
    'homeDescription', 'Immersive 3D creative developer portfolio.',
    'ogTitle', 'Creative Developer — Immersive Portfolio',
    'ogDescription', 'Immersive 3D creative developer portfolio.',
    'ogImage', '',
    'canonicalUrl', 'https://tutorial090.vercel.app/',
    'allowIndexing', true
  ), true, now()),

  ('settings', jsonb_build_object(
    'brandName', 'DEV/FOLIO',
    'footerText', 'Creative Developer. Portfolio concept — all projects are fictional.',
    'accentColor', '#E5E551',
    'projectsHeading', 'Selected Experiments.',
    'projectsNote', 'Three fictional concept projects built to demonstrate approach and technique.',
    'skillsHeading', 'My Creative Toolkit.',
    'processHeading', 'From Concept to Creation.',
    'sitePublished', true
  ), jsonb_build_object(
    'brandName', 'DEV/FOLIO',
    'footerText', 'Creative Developer. Portfolio concept — all projects are fictional.',
    'accentColor', '#E5E551',
    'projectsHeading', 'Selected Experiments.',
    'projectsNote', 'Three fictional concept projects built to demonstrate approach and technique.',
    'skillsHeading', 'My Creative Toolkit.',
    'processHeading', 'From Concept to Creation.',
    'sitePublished', true
  ), true, now())
on conflict (section_key) do nothing;

-- Seed navigation (idempotent)
insert into public.navigation_items (label, href, sort_order, enabled)
select * from (values
  ('Home', '#home', 0, true),
  ('About', '#about', 1, true),
  ('Skills', '#skills', 2, true),
  ('Projects', '#projects', 3, true),
  ('Process', '#process', 4, true),
  ('Contact', '#contact', 5, true)
) as v(label, href, sort_order, enabled)
where not exists (select 1 from public.navigation_items);

-- Seed skills (idempotent)
insert into public.skills (category, name, sort_order, enabled)
select * from (values
  ('Frontend', 'HTML', 0, true),
  ('Frontend', 'CSS', 1, true),
  ('Frontend', 'JavaScript', 2, true),
  ('Frontend', 'TypeScript', 3, true),
  ('Frontend', 'React', 4, true),
  ('3D & Interaction', 'Three.js', 5, true),
  ('3D & Interaction', 'React Three Fiber', 6, true),
  ('3D & Interaction', 'GSAP', 7, true),
  ('3D & Interaction', 'Framer Motion', 8, true),
  ('Development', 'WordPress', 9, true),
  ('Development', 'Elementor', 10, true),
  ('Development', 'Shopify', 11, true),
  ('Development', 'WooCommerce', 12, true),
  ('Development', 'Responsive Development', 13, true)
) as v(category, name, sort_order, enabled)
where not exists (select 1 from public.skills);

-- Seed projects (idempotent)
insert into public.projects (slug, name, tagline, category, short_desc, detail, stack, badge_text, featured, published, sort_order)
values
  ('nexus', 'NEXUS', 'Immersive Digital Experience', 'Interactive 3D',
   'A futuristic interactive web experience where navigation is camera movement through a shared 3D space.',
   'Concept: a single continuous WebGL scene driven by scroll. Explores camera choreography, particle fields and emissive lighting.',
   array['React Three Fiber', 'GSAP', 'TypeScript'], 'Concept project', true, true, 0),
  ('forme', 'FORME', 'Modern E-commerce', 'Commerce',
   'A sophisticated digital commerce interface with a rotatable product stage.',
   'Concept: a storefront where products are inspected as 3D objects, with a clean cart flow and fast, accessible catalogue pages.',
   array['Shopify', 'React', 'Three.js'], 'Concept project', true, true, 1),
  ('orbit', 'ORBIT', 'Creative Technology', 'Experimental',
   'An experimental interactive platform built around orbital, data-driven geometry.',
   'Concept: a generative interface where content nodes orbit a core and respond to pointer proximity.',
   array['Three.js', 'GSAP', 'Vite'], 'Concept project', false, true, 2)
on conflict (slug) do nothing;

-- Seed process steps (idempotent)
insert into public.process_steps (title, description, sort_order, enabled)
select * from (values
  ('Discover', 'Understanding the idea and defining the direction.', 0, true),
  ('Design', 'Creating the visual language and user experience.', 1, true),
  ('Develop', 'Building the experience using modern technologies.', 2, true),
  ('Refine', 'Testing, optimizing, and polishing every detail.', 3, true)
) as v(title, description, sort_order, enabled)
where not exists (select 1 from public.process_steps);
