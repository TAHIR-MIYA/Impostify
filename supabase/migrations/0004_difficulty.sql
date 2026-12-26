alter table rooms add column difficulty text not null default 'all' check (difficulty in ('all','easy','medium','hard'));
