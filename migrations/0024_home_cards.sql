alter table notices add column if not exists image text not null default '';

create table if not exists contact_blocks (
  id text primary key,
  evening_id text not null references contact_evenings (id) on delete cascade,
  teacher_id text not null references teachers (id) on delete cascade,
  starts_at text not null,
  ends_at text not null
);

create index if not exists contact_blocks_evening_idx on contact_blocks (evening_id, teacher_id);
