-- Keep this schema outside the Supabase Data API's exposed schemas.
create schema skillora_private;
revoke all on schema skillora_private from public, anon, authenticated;
grant usage on schema skillora_private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (
    char_length(display_name) between 1 and 80
    and display_name = btrim(display_name)
    and display_name !~ '[[:cntrl:]]'
    and display_name ~ '[^[:space:]]'
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('student', 'instructor', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, role)
);

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
revoke all on public.profiles, public.user_roles from public, anon, authenticated;
grant select on public.profiles, public.user_roles to authenticated;
grant update (display_name) on public.profiles to authenticated;

create function skillora_private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := statement_timestamp();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles
  for each row execute function skillora_private.touch_updated_at();
create trigger user_roles_touch before update on public.user_roles
  for each row execute function skillora_private.touch_updated_at();

-- Ask Auth about this session's user. Neither client metadata nor JWT role
-- labels establish email verification or confer a Skillora role.
create function skillora_private.verified_uid() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from auth.users
  where id = (select auth.uid()) and email_confirmed_at is not null;
$$;

-- Malformed signup metadata must never block provisioning or grant privileges.
create function skillora_private.initial_display_name(metadata jsonb) returns text
language sql immutable set search_path = '' as $$
  select case
    when jsonb_typeof(metadata -> 'display_name') = 'string'
      and char_length(candidate) between 1 and 80
      and candidate !~ '[[:cntrl:]]'
      and candidate ~ '[^[:space:]]'
    then candidate
    else 'Student'
  end
  from (select btrim(metadata ->> 'display_name') as candidate) as input;
$$;

create function skillora_private.provision_student() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
    values (new.id, skillora_private.initial_display_name(new.raw_user_meta_data));
  insert into public.user_roles (user_id, role) values (new.id, 'student');
  return new;
end;
$$;

revoke all on all functions in schema skillora_private from public, anon, authenticated;
grant execute on function skillora_private.verified_uid() to authenticated;

create policy profiles_read_self on public.profiles for select to authenticated
  using (id = (select skillora_private.verified_uid()));
create policy profiles_edit_self on public.profiles for update to authenticated
  using (id = (select skillora_private.verified_uid()))
  with check (id = (select skillora_private.verified_uid()));
create policy roles_read_self on public.user_roles for select to authenticated
  using (user_id = (select skillora_private.verified_uid()));

create trigger skillora_auth_signup after insert on auth.users
  for each row execute function skillora_private.provision_student();

-- Preserve existing users when applying this migration to an active Auth project.
insert into public.profiles (id, display_name)
  select id, skillora_private.initial_display_name(raw_user_meta_data) from auth.users
  on conflict (id) do nothing;
insert into public.user_roles (user_id, role)
  select id, 'student' from public.profiles
  on conflict (user_id, role) do nothing;
