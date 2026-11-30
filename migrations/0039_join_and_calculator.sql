alter table school_flags add column if not exists calculator_on boolean not null default false;

create table if not exists join_requests (
  id text primary key,
  email text not null,
  outlook_name text not null default '',
  first_name text not null default '',
  last_name text not null default '',
  kind text not null,
  class_hint text not null default '',
  oid text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by text not null default ''
);

create index if not exists join_requests_email_idx on join_requests (email, status);
