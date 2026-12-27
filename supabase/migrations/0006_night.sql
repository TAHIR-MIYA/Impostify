alter table rooms add column target int not null default 0 check (target in (0,10,15,20)), add column night jsonb not null default '{}';
