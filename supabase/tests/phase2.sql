-- Run as postgres against an isolated, migrated database. No test extensions required.
begin;

create function pg_temp.expect(ok boolean, message text) returns void
language plpgsql as $$
begin
  if ok is not true then raise exception 'Failed: %', message; end if;
end;
$$;

-- Security invoker: statements are executed under the role being tested.
create function pg_temp.expect_error(statement text, expected_state text default '42501') returns void
language plpgsql as $$
begin
  begin
    execute statement;
  exception when others then
    if sqlstate = expected_state then return; end if;
    raise;
  end;
  raise exception 'Unexpected success: %', statement;
end;
$$;

select pg_temp.expect(not exists (
  select from auth.users u
  left join public.profiles p on p.id = u.id
  left join public.user_roles r on r.user_id = u.id and r.role = 'student'
  where p.id is null or r.user_id is null
), 'existing users backfilled');

insert into auth.users (id, email_confirmed_at, raw_user_meta_data) values
  ('10000000-0000-4000-8000-000000000001', now(), '{"display_name":"  Sam  ","role":"admin","roles":["admin","instructor"]}'),
  ('10000000-0000-4000-8000-000000000002', now(), '{"display_name":"Private name"}'),
  ('10000000-0000-4000-8000-000000000003', now(), null),
  ('10000000-0000-4000-8000-000000000004', null, '{"display_name":["Unsafe"],"email_verified":true}'),
  ('10000000-0000-4000-8000-000000000005', now(), jsonb_build_object('display_name', repeat('a', 81))),
  ('10000000-0000-4000-8000-000000000006', now(), '{"display_name":"Bad\nName"}');

select pg_temp.expect((select count(*) = 4 from public.profiles
  where id between '10000000-0000-4000-8000-000000000003' and '10000000-0000-4000-8000-000000000006'
    and display_name = 'Student'), 'invalid signup names safely fall back');
select pg_temp.expect_error($q$insert into public.instructor_profiles (user_id, display_name)
  values ('10000000-0000-4000-8000-000000000001', 'Sam')$q$, '23503');

insert into public.user_roles (user_id, role) values
  ('10000000-0000-4000-8000-000000000002', 'instructor'),
  ('10000000-0000-4000-8000-000000000003', 'instructor'),
  ('10000000-0000-4000-8000-000000000003', 'admin');
insert into public.instructor_profiles (user_id, display_name) values
  ('10000000-0000-4000-8000-000000000002', 'Published instructor'),
  ('10000000-0000-4000-8000-000000000003', 'Draft instructor');
insert into public.courses (slug, title, instructor_id, category_id, level, price_cents, status, published_at)
select slug, slug, instructor_id::uuid, (select id from public.categories where slug = 'design'),
  'Beginner', 990, status, published_at
from (values
  ('rls-public', '10000000-0000-4000-8000-000000000002', 'published', now()),
  ('rls-draft', '10000000-0000-4000-8000-000000000003', 'draft', null),
  ('rls-future', '10000000-0000-4000-8000-000000000003', 'published', now() + interval '1 day')
) as seed(slug, instructor_id, status, published_at);
insert into public.course_sections (course_id, title, position)
  select id, slug, 0 from public.courses where slug like 'rls-%';
insert into public.lessons (section_id, title, seconds, position)
  select id, title, 100, 0 from public.course_sections where title like 'rls-%';
select pg_temp.expect_error($q$update public.courses set image_path = '../private.png' where slug = 'rls-public'$q$, '23514');

create function pg_temp.expect_public_catalog() returns void language plpgsql as $$
begin
  perform pg_temp.expect((select count(*) = 14 from public.categories), 'initial taxonomy');
  perform pg_temp.expect((select array_agg(slug) = array['rls-public'] from public.courses
    where slug like 'rls-%'), 'published courses only');
  perform pg_temp.expect((select array_agg(title) = array['rls-public'] from public.course_sections
    where title like 'rls-%'), 'published sections only');
  perform pg_temp.expect((select array_agg(title) = array['rls-public'] from public.lessons
    where title like 'rls-%'), 'published lessons only');
  perform pg_temp.expect((select array_agg(display_name) = array['Published instructor']
    from public.instructor_profiles where user_id in (
      '10000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000003'
    )), 'public instructor names only');
  perform pg_temp.expect_error($q$update public.courses set price_cents = 0 where slug = 'rls-public'$q$);
  perform pg_temp.expect_error('delete from public.lessons');
end;
$$;

set local role anon;
select pg_temp.expect_public_catalog();
select pg_temp.expect_error('select * from public.profiles');
select pg_temp.expect_error('select * from public.user_roles');

set local role authenticated;
set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000004';
set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated","user_metadata":{"email_verified":true}}';
select pg_temp.expect(not exists (select from public.profiles), 'unconfirmed profile hidden');
select pg_temp.expect(not exists (select from public.user_roles), 'unconfirmed roles hidden');
with changed as (update public.profiles set display_name = 'Unconfirmed' returning id)
  select pg_temp.expect(not exists (select from changed), 'unconfirmed update blocked');

set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000001';
set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","user_metadata":{"role":"admin"}}';
select pg_temp.expect((select array_agg(display_name) = array['Sam'] from public.profiles), 'only own profile visible');
select pg_temp.expect((select array_agg(role) = array['student'] from public.user_roles), 'signup cannot grant roles');
with changed as (update public.profiles set display_name = 'New name' returning id)
  select pg_temp.expect((select count(*) = 1 and bool_and(id = '10000000-0000-4000-8000-000000000001') from changed), 'only self updated');
select pg_temp.expect((select display_name = 'New name' from public.profiles), 'own display name persisted');
select pg_temp.expect_error($q$update public.profiles set display_name = '   '$q$, '23514');
select pg_temp.expect_error($q$update public.profiles set display_name = repeat('a', 81)$q$, '23514');
select pg_temp.expect_error('update public.profiles set id = gen_random_uuid()');
select pg_temp.expect_error('update public.profiles set updated_at = now()');
select pg_temp.expect_error($q$insert into public.user_roles (user_id, role) values ('10000000-0000-4000-8000-000000000001', 'admin')$q$);
select pg_temp.expect_error($q$update public.user_roles set role = 'admin'$q$);
select pg_temp.expect_error('delete from public.user_roles');
select pg_temp.expect_public_catalog();

-- Even an account holding all three application roles has no catalog write API.
set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000003';
set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated"}';
select pg_temp.expect((select array_agg(role order by role) = array['admin','instructor','student']
  from public.user_roles), 'multiple assigned roles');
select pg_temp.expect((select count(*) = 1 from public.profiles), 'admin cannot enumerate accounts');
select pg_temp.expect_public_catalog();

reset role;
delete from auth.users where id = '10000000-0000-4000-8000-000000000001';
select pg_temp.expect(not exists (select from public.profiles where id = '10000000-0000-4000-8000-000000000001')
  and not exists (select from public.user_roles where user_id = '10000000-0000-4000-8000-000000000001'),
  'student deletion cascades');
rollback;
