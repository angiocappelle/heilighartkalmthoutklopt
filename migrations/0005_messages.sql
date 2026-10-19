-- Postvak. Enkel de aangemelde persoon leest het eigen postvak.
-- Leerlingen en leerkrachten zijn het adresboek; hun namen zitten in de bestaande tabellen.

create table if not exists messages (
  id text primary key,
  sender_user_id text not null,
  sender_name text not null,
  subject text not null default '',
  body text not null default '',
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create table if not exists message_recipients (
  message_id text not null references messages (id) on delete cascade,
  field text not null,
  kind text not null,
  person_id text not null,
  person_name text not null,
  primary key (message_id, field, kind, person_id)
);

create table if not exists mailbox (
  user_id text not null,
  message_id text not null references messages (id) on delete cascade,
  folder text not null,
  flag text not null default '',
  read_at timestamptz,
  primary key (user_id, message_id, folder)
);

create index if not exists mailbox_user_folder_idx on mailbox (user_id, folder);
