alter table students add column if not exists phone text not null default '';
alter table students add column if not exists language text not null default 'nl';
alter table students add column if not exists notify_mail boolean not null default true;
alter table students add column if not exists notify_planner boolean not null default true;
alter table students add column if not exists notify_grades boolean not null default true;

alter table teachers add column if not exists photo text not null default '';
alter table teachers add column if not exists phone text not null default '';
alter table teachers add column if not exists language text not null default 'nl';
alter table teachers add column if not exists notify_mail boolean not null default true;
alter table teachers add column if not exists notify_planner boolean not null default true;
alter table teachers add column if not exists notify_grades boolean not null default true;

create table if not exists password_resets (
  id text primary key,
  email text not null,
  token_hash text not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists password_resets_hash_idx on password_resets (token_hash);

create table if not exists outbound_mail (
  id text primary key,
  reset_id text not null,
  to_email text not null,
  subject text not null,
  body text not null,
  link text not null,
  status text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists mail_link (
  id text primary key,
  host text not null default '',
  port integer not null default 587,
  username text not null default '',
  password text not null default '',
  from_address text not null default ''
);
insert into mail_link (id) values ('school') on conflict do nothing;
