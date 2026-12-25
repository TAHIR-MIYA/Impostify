alter table rooms drop constraint rooms_status_check;
alter table rooms add constraint rooms_status_check check (status in ('lobby','starting','playing','voting','tallying','guess','finishing','done'));
alter table rooms add column view jsonb not null default '{}', add column max_revotes int not null default 1 check (max_revotes between 0 and 3);
alter table games add column ballot int not null default 0, add column slots int not null default 1,
  add column out_ids uuid[] not null default '{}', add column tied_ids uuid[] not null default '{}', add column correct_ids uuid[] not null default '{}';
