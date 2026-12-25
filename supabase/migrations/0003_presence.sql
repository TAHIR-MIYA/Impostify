create table presence (room_id uuid references rooms on delete cascade, user_id uuid, last_seen timestamptz not null default now(), primary key (room_id, user_id));
alter table presence enable row level security;
revoke all on presence from anon, authenticated;
grant all on presence to service_role;

-- Records that the caller is here and returns who else was seen lately.
create function heartbeat(r uuid) returns setof uuid language plpgsql security definer set search_path = public as $$
begin
  if not is_member(r) then raise exception 'Not in this room'; end if;
  insert into presence values (r, auth.uid(), now()) on conflict (room_id, user_id) do update set last_seen = now();
  return query select user_id from presence where room_id = r and last_seen > now() - interval '45 seconds';
end $$;

create function claim_host(r uuid) returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not is_member(r) then raise exception 'Not in this room'; end if;
  update rooms set host_id = auth.uid() where id = r and not exists (
    select 1 from room_players m join presence p using (room_id, user_id)
    where m.room_id = r and m.user_id = rooms.host_id and p.last_seen > now() - interval '45 seconds');
  return found;
end $$;

revoke execute on function heartbeat(uuid), claim_host(uuid) from public, anon;
grant execute on function heartbeat(uuid), claim_host(uuid) to authenticated;
