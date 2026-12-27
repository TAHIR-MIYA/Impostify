alter table rooms add column undercover boolean not null default false;
alter table games add column imposter_ids uuid[], add column decoy text;
