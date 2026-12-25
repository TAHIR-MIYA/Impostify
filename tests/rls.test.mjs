import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const [host, guest, outsider] = [1, 2, 3].map(n => `00000000-0000-0000-0000-00000000000${n}`);
const room = "10000000-0000-0000-0000-000000000000", game = "20000000-0000-0000-0000-000000000000";

test("migrations apply and room rules hold", async () => {
  const db = new PGlite();
  // Minimal stand-ins for what Supabase provides.
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth to authenticated; create publication supabase_realtime;`);
  for (const f of readdirSync("supabase/migrations").sort()) await db.exec(readFileSync(`supabase/migrations/${f}`, "utf8"));
  await db.exec(`insert into auth.users values ('${host}'), ('${guest}'), ('${outsider}');
    insert into rooms (id, code, host_id, category_ids, imposters) values ('${room}', 'ABCDEF', '${host}', '{food}', 1);
    insert into room_players (room_id, user_id, name, avatar) values ('${room}', '${host}', 'A', 'x'), ('${room}', '${guest}', 'B', 'x');
    insert into games (id, room_id, word) values ('${game}', '${room}', 'Pizza');
    insert into game_players values ('${game}', '${room}', '${host}', '{}'), ('${game}', '${room}', '${guest}', '{}');
    set role authenticated;`);
  const as = id => db.exec(`set test.uid = '${id}'`);
  const rows = async sql => (await db.query(sql)).rows;

  await as(guest);
  assert.equal((await rows("select * from rooms")).length, 1);
  assert.equal((await rows("select * from game_players")).length, 1);
  await assert.rejects(rows("select * from games"), /permission denied/);
  await assert.rejects(rows(`update rooms set host_id = '${guest}'`), /permission denied/);
  await assert.rejects(rows("update room_players set name = 'Z'"), /permission denied/);

  await as(outsider);
  assert.equal((await rows("select * from rooms")).length, 0);
  await assert.rejects(rows(`select heartbeat('${room}')`), /Not in this room/);
  await assert.rejects(rows(`select claim_host('${room}')`), /Not in this room/);

  await as(host);
  await rows(`select heartbeat('${room}')`);
  await as(guest);
  assert.equal((await rows(`select claim_host('${room}') as ok`))[0].ok, false);
  await db.exec("reset role; update presence set last_seen = now() - interval '1 hour'; set role authenticated;");
  assert.equal((await rows(`select claim_host('${room}') as ok`))[0].ok, true);
});
