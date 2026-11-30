create table if not exists smartschool_link (
  id text primary key,
  platform text not null default '',
  client_id text not null default '',
  client_secret text not null default '',
  enabled boolean not null default false
);

insert into smartschool_link (id) values ('school') on conflict do nothing;
