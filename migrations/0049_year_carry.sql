alter table year_classes add column if not exists source_class_id text not null default '';

drop index if exists school_classes_name_idx;
create unique index if not exists school_classes_open_name_idx on school_classes (lower(name)) where closed_on = '';
