-- Wissen van een leerkracht liep vast op foreign keys zonder index,
-- en op ON DELETE SET NULL / CASCADE over hele tabellen.
-- Rooster, klas en oudercontact mogen niet meer stilletjes mee verdwijnen.

create index if not exists class_tutors_teacher_idx on class_tutors (teacher_id);
create index if not exists assessments_teacher_idx on assessments (teacher_id);
create index if not exists planner_meeting_teacher_idx on planner_meeting_members (teacher_id);
create index if not exists contact_teachers_teacher_idx on contact_teachers (teacher_id);
create index if not exists contact_bookings_teacher_idx on contact_bookings (teacher_id);
create index if not exists contact_blocks_teacher_idx on contact_blocks (teacher_id);
create index if not exists contact_pause_teacher_idx on contact_pause_requests (teacher_id);
create index if not exists planner_items_teacher_idx on planner_items (teacher_id);
create index if not exists planner_items_owner_idx on planner_items (owner_user_id);
create index if not exists planner_items_created_idx on planner_items (created_by);
create index if not exists messages_sender_user_idx on messages (sender_user_id);
create index if not exists messages_sender_person_idx on messages (sender_kind, sender_person_id);
create index if not exists message_recipients_person_idx on message_recipients (kind, person_id);
create index if not exists mailbox_message_idx on mailbox (message_id);

do $$
declare con record;
begin
  for con in
    select t.relname as table_name, c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_class f on f.oid = c.confrelid
    where c.contype = 'f'
      and f.relname = 'teachers'
      and t.relname in (
        'schedule_slots',
        'class_tutors',
        'contact_teachers',
        'contact_bookings',
        'contact_blocks',
        'contact_pause_requests'
      )
  loop
    execute format('alter table %I drop constraint %I', con.table_name, con.conname);
  end loop;
end $$;

alter table schedule_slots
  add constraint schedule_slots_teacher_fkey foreign key (teacher_id) references teachers (id) on delete restrict;
alter table class_tutors
  add constraint class_tutors_teacher_fkey foreign key (teacher_id) references teachers (id) on delete restrict;
alter table contact_teachers
  add constraint contact_teachers_teacher_fkey foreign key (teacher_id) references teachers (id) on delete restrict;
alter table contact_bookings
  add constraint contact_bookings_teacher_fkey foreign key (teacher_id) references teachers (id) on delete restrict;
alter table contact_blocks
  add constraint contact_blocks_teacher_fkey foreign key (teacher_id) references teachers (id) on delete restrict;
alter table contact_pause_requests
  add constraint contact_pause_teacher_fkey foreign key (teacher_id) references teachers (id) on delete restrict;
