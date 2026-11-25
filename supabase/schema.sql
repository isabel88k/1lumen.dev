-- ============================================================================
-- LUMEN — Esquema completo para Supabase (Auth + Proyectos + Videos + Storage)
-- Ejecuta este script completo en: Supabase Dashboard -> SQL Editor -> New query
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. PERFILES Y ROL ADMIN
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

-- Crea automáticamente la fila en public.profiles cuando se crea un usuario en Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'user')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Rellena perfiles para usuarios ya creados antes de ejecutar este script
insert into public.profiles (id, email, role)
select id, email, 'user' from auth.users
on conflict (id) do nothing;

-- 2. TABLA DE PROYECTOS
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  title text not null,
  category text not null default 'web' check (category in ('pos', 'web', 'apps', 'marketing')),
  description text not null default '',
  img text not null default '',
  tech_stack text[] not null default '{}',
  features text[] not null default '{}',
  link text not null default '',
  github text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Compatibilidad si ya existía una tabla projects anterior
alter table public.projects add column if not exists slug text;
alter table public.projects add column if not exists category text not null default 'web';
alter table public.projects add column if not exists sort_order integer not null default 0;
alter table public.projects add column if not exists updated_at timestamptz not null default now();

create unique index if not exists projects_slug_uidx on public.projects (slug) where slug is not null and slug <> '';

alter table public.projects enable row level security;

drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects"
  on public.projects for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert projects" on public.projects;
create policy "Admins can insert projects"
  on public.projects for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update projects" on public.projects;
create policy "Admins can update projects"
  on public.projects for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete projects" on public.projects;
create policy "Admins can delete projects"
  on public.projects for delete
  to authenticated
  using (public.is_admin());

-- 3. TABLA DE VIDEOS POR APARTADO (Web, Apps, Marketing, Lumen POS)
create table if not exists public.service_videos (
  id uuid primary key default gen_random_uuid(),
  line_key text not null check (line_key in ('pos', 'web', 'apps', 'marketing')),
  section_key text not null,
  title text not null,
  video_url text not null default '',
  webm_url text not null default '',
  poster_url text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists service_videos_line_section_idx
  on public.service_videos (line_key, section_key, sort_order);

alter table public.service_videos enable row level security;

drop policy if exists "Public can read service videos" on public.service_videos;
create policy "Public can read service videos"
  on public.service_videos for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert service videos" on public.service_videos;
create policy "Admins can insert service videos"
  on public.service_videos for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update service videos" on public.service_videos;
create policy "Admins can update service videos"
  on public.service_videos for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete service videos" on public.service_videos;
create policy "Admins can delete service videos"
  on public.service_videos for delete
  to authenticated
  using (public.is_admin());

-- Trigger automático de updated_at
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_service_videos_updated_at on public.service_videos;
create trigger trg_service_videos_updated_at
  before update on public.service_videos
  for each row execute function public.touch_updated_at();

-- 4. PERMISOS DE ESQUEMA Y TABLAS (requerido junto con RLS en proyectos nuevos)
grant usage on schema public to anon, authenticated;
grant select on public.projects, public.service_videos to anon, authenticated;
grant insert, update, delete on public.projects, public.service_videos to authenticated;
grant select on public.profiles to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- 5. STORAGE BUCKETS PÚBLICOS (Imágenes de proyectos y Videos/Pósters)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'project-images',
    'project-images',
    true,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'service-videos',
    'service-videos',
    true,
    52428800,
    array['video/mp4', 'video/webm', 'image/jpeg', 'image/png', 'image/webp']
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read project-images" on storage.objects;
create policy "Public read project-images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'project-images');

drop policy if exists "Admins manage project-images" on storage.objects;
create policy "Admins manage project-images"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'project-images' and public.is_admin())
  with check (bucket_id = 'project-images' and public.is_admin());

drop policy if exists "Public read service-videos" on storage.objects;
create policy "Public read service-videos"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'service-videos');

drop policy if exists "Admins manage service-videos" on storage.objects;
create policy "Admins manage service-videos"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'service-videos' and public.is_admin())
  with check (bucket_id = 'service-videos' and public.is_admin());

-- ============================================================================
-- 5. PASO FINAL MANUAL (EJECUTA ESTO DESPUÉS DE CREAR TU USUARIO EN AUTH -> USERS):
-- Reemplaza con tu correo administrador real:
--
--   update public.profiles
--   set role = 'admin'
--   where email = 'hola@1lumen.dev';
-- ============================================================================
