-- Een agenda-afspraak die alleen de gekozen leerlingen zien, niet de hele klas.

create table if not exists planner_pupil_members (
  item_id text not null references planner_items (id) on delete cascade,
  student_id text not null references students (id) on delete cascade,
  primary key (item_id, student_id)
);
