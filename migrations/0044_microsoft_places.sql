alter table entra_link add column if not exists sharepoint_url text not null default '';
alter table entra_link add column if not exists teams_url text not null default '';
