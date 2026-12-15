-- Public directory data is deliberately separate from private account profiles.
create table public.instructor_profiles (
  user_id uuid primary key,
  instructor_role text generated always as ('instructor'::text) stored,
  display_name text not null check (
    char_length(display_name) between 1 and 80 and display_name = btrim(display_name)
    and display_name !~ '[[:cntrl:]]' and display_name ~ '[^[:space:]]'
  ),
  avatar_path text check (
    char_length(avatar_path) <= 512
    and avatar_path ~* '^([A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+\.(avif|jpe?g|png|webp)$'
  ),
  specialty text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (user_id, instructor_role) references public.user_roles(user_id, role) on delete cascade
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null unique check (btrim(name) <> ''),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (btrim(title) <> ''),
  subtitle text not null default '',
  description text not null default '',
  instructor_id uuid not null references public.instructor_profiles(user_id) on delete restrict,
  image_path text check (
    char_length(image_path) <= 512
    and image_path ~* '^([A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+\.(avif|jpe?g|png|webp)$'
  ),
  category_id uuid not null references public.categories(id),
  subcategory text not null default '',
  language text not null default 'English' check (btrim(language) <> ''),
  level text not null check (level in ('Beginner', 'Intermediate', 'Advanced')),
  price_cents integer not null check (price_cents >= 0),
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  featured integer check (featured > 0),
  objectives text[] not null default '{}',
  requirement text not null default '',
  audience text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status = 'published') = (published_at is not null))
);

create index courses_instructor_idx on public.courses(instructor_id);
create index courses_category_idx on public.courses(category_id);
create index courses_publication_idx on public.courses(published_at desc, slug) where status = 'published';

create table public.course_sections (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null check (btrim(title) <> ''),
  position integer not null check (position >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (course_id, position)
);

-- Lesson metadata only. Do not store playback identifiers or private file paths here.
create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.course_sections(id) on delete cascade,
  title text not null check (btrim(title) <> ''),
  seconds integer not null check (seconds > 0),
  position integer not null check (position >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (section_id, position)
);

create trigger instructor_profiles_touch before update on public.instructor_profiles
  for each row execute function skillora_private.touch_updated_at();
create trigger categories_touch before update on public.categories
  for each row execute function skillora_private.touch_updated_at();
create trigger courses_touch before update on public.courses
  for each row execute function skillora_private.touch_updated_at();
create trigger sections_touch before update on public.course_sections
  for each row execute function skillora_private.touch_updated_at();
create trigger lessons_touch before update on public.lessons
  for each row execute function skillora_private.touch_updated_at();

alter table public.categories enable row level security;
alter table public.instructor_profiles enable row level security;
alter table public.courses enable row level security;
alter table public.course_sections enable row level security;
alter table public.lessons enable row level security;

-- The catalog is read-only for all application roles in Phase 2.
revoke all on public.categories, public.instructor_profiles, public.courses,
  public.course_sections, public.lessons from public, anon, authenticated;
grant select on public.categories, public.instructor_profiles, public.courses,
  public.course_sections, public.lessons to anon, authenticated;

create policy categories_read on public.categories for select to anon, authenticated using (true);
create policy published_courses_read on public.courses for select to anon, authenticated
  using (status = 'published' and published_at <= now());

-- These checks run as the caller, inheriting the parent tables' RLS.
create policy published_instructors_read on public.instructor_profiles for select to anon, authenticated
  using (exists (select 1 from public.courses where instructor_id = instructor_profiles.user_id));
create policy published_sections_read on public.course_sections for select to anon, authenticated
  using (exists (select 1 from public.courses where id = course_sections.course_id));
create policy published_lessons_read on public.lessons for select to anon, authenticated
  using (exists (select 1 from public.course_sections where id = lessons.section_id));

insert into public.categories (slug, name)
select lower(replace(name, ' ', '-')), name from unnest(array[
  'Design', 'Development', 'Photography', 'Business', 'Artificial Intelligence',
  'Music', 'Marketing', 'Cooking', 'Finance', 'Languages', 'Personal Development',
  'Technology', 'Professional Skills', 'Health and Fitness'
]) as seed(name);
