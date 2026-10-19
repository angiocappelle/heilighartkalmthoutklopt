-- Beheerder kan de site bekijken als een leerling of leerkracht.

alter table user_settings add column if not exists preview_kind text not null default '';
alter table user_settings add column if not exists preview_id text not null default '';
