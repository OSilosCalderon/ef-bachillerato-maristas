-- SA2 architecture only: one or two sport choices per first-year pupil.
-- Existing sports, tests, attempts, journals, grades and visibility are untouched.
create table public.first_year_sa2_choices (
  student_id uuid primary key references public.students(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  sport_codes text[] not null,
  updated_at timestamptz not null default now(),
  constraint first_year_sa2_choices_allowed check (
    cardinality(sport_codes) between 1 and 2
    and array_ndims(sport_codes) = 1 and array_lower(sport_codes,1) = 1
    and array_position(sport_codes,null) is null
    and sport_codes <@ array['futbol-7','voleibol','badminton','tenis-mesa','padel','baloncesto','atletismo']::text[]
    and (cardinality(sport_codes) = 1 or sport_codes[1] <> sport_codes[2])
  )
);
create index first_year_sa2_choices_course on public.first_year_sa2_choices(course_id);
alter table public.first_year_sa2_choices enable row level security;
revoke all on public.first_year_sa2_choices from public, anon, authenticated;
grant select,insert,update on public.first_year_sa2_choices to authenticated;

create policy first_year_sa2_choices_read on public.first_year_sa2_choices
for select to authenticated using (
  (select public.is_teacher()) or exists (
    select 1 from public.students s
    where s.id = first_year_sa2_choices.student_id and s.profile_id = (select auth.uid()) and s.course_id = first_year_sa2_choices.course_id
  )
);
create policy first_year_sa2_choices_insert on public.first_year_sa2_choices
for insert to authenticated with check (
  exists (
    select 1 from public.students s join public.courses c on c.id = s.course_id
    join public.learning_situations ls on ls.course_id = c.id and ls.code = 'SA2' and ls.published
    where s.id = first_year_sa2_choices.student_id and s.profile_id = (select auth.uid()) and s.active
      and s.course_id = first_year_sa2_choices.course_id and c.bachillerato_year = 1 and c.is_active
  )
);
create policy first_year_sa2_choices_update on public.first_year_sa2_choices
for update to authenticated using (
  exists (
    select 1 from public.students s join public.courses c on c.id = s.course_id
    join public.learning_situations ls on ls.course_id = c.id and ls.code = 'SA2' and ls.published
    where s.id = first_year_sa2_choices.student_id and s.profile_id = (select auth.uid()) and s.active
      and s.course_id = first_year_sa2_choices.course_id and c.bachillerato_year = 1 and c.is_active
  )
) with check (
  exists (
    select 1 from public.students s join public.courses c on c.id = s.course_id
    join public.learning_situations ls on ls.course_id = c.id and ls.code = 'SA2' and ls.published
    where s.id = first_year_sa2_choices.student_id and s.profile_id = (select auth.uid()) and s.active
      and s.course_id = first_year_sa2_choices.course_id and c.bachillerato_year = 1 and c.is_active
  )
);
