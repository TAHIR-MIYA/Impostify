create table profiles (id uuid primary key references auth.users on delete cascade, name text not null check (char_length(name) between 1 and 16), created_at timestamptz default now());
create table categories (id text primary key, name text not null, created_at timestamptz default now());
create table words (id text primary key, category_id text not null references categories, word text not null, hint text not null, difficulty text default 'medium', active boolean default true, created_at timestamptz default now(), unique (category_id, word));
create table custom_categories (id uuid primary key default gen_random_uuid(), owner uuid not null references auth.users on delete cascade, name text not null, created_at timestamptz default now(), unique (owner, name));
create table custom_words (id uuid primary key default gen_random_uuid(), category_id uuid not null references custom_categories on delete cascade, owner uuid not null references auth.users on delete cascade, word text not null, hint text not null, created_at timestamptz default now(), unique (category_id, word));
create table rooms (id uuid primary key default gen_random_uuid(), code text not null unique check (char_length(code) = 6), host_id uuid not null references auth.users, status text not null default 'lobby' check (status in ('lobby','starting','playing')), category_ids text[] not null, imposters int not null check (imposters between 1 and 3), created_at timestamptz default now());
create table room_players (room_id uuid references rooms on delete cascade, user_id uuid references auth.users on delete cascade, name text not null check (char_length(name) between 1 and 16), avatar text not null, ready boolean not null default false, joined_at timestamptz default now(), primary key (room_id, user_id));
create unique index room_names on room_players (room_id, lower(name));
create table games (id uuid primary key default gen_random_uuid(), room_id uuid not null references rooms on delete cascade, word text not null, created_at timestamptz default now());
create table game_players (game_id uuid references games on delete cascade, room_id uuid not null references rooms on delete cascade, user_id uuid not null, secret jsonb not null, created_at timestamptz default now(), primary key (game_id, user_id));
create table votes (game_id uuid references games on delete cascade, ballot int not null default 0, voter uuid not null, target uuid not null check (target <> voter), created_at timestamptz default now(), primary key (game_id, ballot, voter));
create table scores (room_id uuid references rooms on delete cascade, user_id uuid not null, points int not null default 0, updated_at timestamptz default now(), primary key (room_id, user_id));
create index on games (room_id);
create index on game_players (room_id, user_id);

create function is_member(r uuid) returns boolean language sql security definer set search_path = public stable as
$$ select exists (select 1 from room_players where room_id = r and user_id = auth.uid()) $$;

do $$ declare t text; begin
  foreach t in array array['profiles','categories','words','custom_categories','custom_words','rooms','room_players','games','game_players','votes','scores'] loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from anon, authenticated', t);
    execute format('grant all on %I to service_role', t);
  end loop;
end $$;
grant select, insert, update, delete on profiles, custom_categories, custom_words to authenticated;
grant select on rooms, room_players, game_players, scores to authenticated;
grant update (ready), delete on room_players to authenticated;

create policy own on profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy own on custom_categories for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy own on custom_words for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid() and exists (select 1 from custom_categories c where c.id = category_id and c.owner = auth.uid()));
create policy member_read on rooms for select to authenticated using (is_member(id));
create policy member_read on room_players for select to authenticated using (is_member(room_id));
create policy own_ready on room_players for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_leave on room_players for delete to authenticated using (user_id = auth.uid());
create policy own_secret on game_players for select to authenticated using (user_id = auth.uid());
create policy member_read on scores for select to authenticated using (is_member(room_id));
alter publication supabase_realtime add table rooms, room_players;
