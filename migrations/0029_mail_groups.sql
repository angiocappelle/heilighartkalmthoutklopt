create table if not exists message_files (
  id text primary key,
  message_id text not null references messages (id) on delete cascade,
  name text not null,
  mime text not null,
  content text not null
);

create index if not exists message_files_message_idx on message_files (message_id);

create table if not exists mail_groups (
  id text primary key,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists mail_group_members (
  group_id text not null references mail_groups (id) on delete cascade,
  kind text not null,
  person_id text not null,
  primary key (group_id, kind, person_id)
);
