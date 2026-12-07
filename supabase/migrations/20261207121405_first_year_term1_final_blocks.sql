-- Add the three final block instruments without changing any existing marks or instruments.
insert into public.assessment_grade_items(course_id,sa_code,item_key,title,position)
select c.id,'SA1',d.item_key,d.title,d.position
from public.courses c
cross join (values
  ('term1-theory','1.º trimestre · Teoría',100),
  ('term1-physical','1.º trimestre · Trabajo físico',101),
  ('term1-attitude','1.º trimestre · Actitudinal',102)
) as d(item_key,title,position)
where c.bachillerato_year=1 and c.is_active
  and exists(select 1 from public.learning_situations ls where ls.course_id=c.id and ls.code='SA1')
on conflict do nothing;
