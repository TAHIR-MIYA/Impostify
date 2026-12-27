import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { createRound, roleFor, maxImposters } from "../../../src/engine/round.ts";
import { WORDS } from "../../../src/data/words.ts";
import { play, Refused } from "./play.ts";
import { makeCode } from "../../../src/engine/code.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: cors });
const who = { name: z.string().trim().min(1).max(16), avatar: z.string().min(1).max(8) };
const settings = {
  categoryIds: z.array(z.string()).min(1).max(30), imposters: z.number().int().min(1).max(3),
  difficulty: z.enum(["all", "easy", "medium", "hard"]), undercover: z.boolean(),
  target: z.union([z.literal(0), z.literal(10), z.literal(15), z.literal(20)]),
  maxRevotes: z.number().int().min(0).max(3), showVotes: z.boolean()
};
const columns = (b: any) => ({ category_ids: b.categoryIds, imposters: b.imposters, difficulty: b.difficulty,
  undercover: b.undercover, target: b.target, max_revotes: b.maxRevotes, show_votes: b.showVotes });
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("create"), ...who, ...settings }),
  z.object({ action: z.literal("settings"), roomId: z.string().uuid(), ...settings }),
  z.object({ action: z.literal("join"), ...who, code: z.string().length(6) }),
  z.object({ action: z.literal("start"), roomId: z.string().uuid() }),
  z.object({ action: z.enum(["openVoting", "closeVoting", "again", "endNight", "newNight"]), roomId: z.string().uuid() }),
  z.object({ action: z.literal("vote"), roomId: z.string().uuid(), target: z.string().uuid(), ballot: z.number().int().min(0) }),
  z.object({ action: z.literal("guess"), roomId: z.string().uuid(), word: z.string().trim().min(1).max(60) })
]);
const rng = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;

async function handle(req: Request, stats: { queries: number; action: string }) {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    global: { fetch: (input, init) => { if (String(input).includes("/rest/v1/")) stats.queries++; return fetch(input, init); } }
  });
  const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
  const { data: { user } } = await db.auth.getUser(token);
  if (!user) return reply({ error: "Sign in first" }, 401);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return reply({ error: "Invalid request" }, 400);
  const b = parsed.data;
  stats.action = b.action;

  if (b.action === "create") {
    for (let i = 0; i < 5; i++) {
      const { data, error } = await db.from("rooms").insert({ code: makeCode(rng), host_id: user.id, ...columns(b) }).select().single();
      if (error) continue;
      const joined = await db.from("room_players").insert({ room_id: data.id, user_id: user.id, name: b.name, avatar: b.avatar, ready: true });
      return joined.error ? reply({ error: "Could not join the room" }, 500) : reply({ roomId: data.id });
    }
    return reply({ error: "Could not create a room" }, 500);
  }

  if (b.action === "join") {
    const { data: room } = await db.from("rooms").select().eq("code", b.code.toUpperCase()).maybeSingle();
    if (!room) return reply({ error: "No room with that code" }, 404);
    const { data: members } = await db.from("room_players").select("user_id").eq("room_id", room.id);
    if (members?.some(m => m.user_id === user.id)) return reply({ roomId: room.id });
    if (room.status !== "lobby") return reply({ error: "That game has started" }, 409);
    if ((members?.length ?? 0) >= 15) return reply({ error: "Room is full" }, 409);
    const { error } = await db.from("room_players").insert({ room_id: room.id, user_id: user.id, name: b.name, avatar: b.avatar });
    return error ? reply({ error: "That name is taken" }, 409) : reply({ roomId: room.id });
  }

  if (b.action === "settings") {
    const { data } = await db.from("rooms").update(columns(b)).eq("id", b.roomId).eq("host_id", user.id).eq("status", "lobby").select();
    return data?.length ? reply({ ok: true }) : reply({ error: "Only the host can change settings, in the lobby" }, 409);
  }

  if (b.action !== "start") {
    try { await play(db, user.id, b); return reply({ ok: true }); }
    catch (e) { return reply({ error: e instanceof Refused ? e.message : "Something went wrong" }, e instanceof Refused ? 409 : 500); }
  }

  const { data: room } = await db.from("rooms").select().eq("id", b.roomId).maybeSingle();
  if (!room || room.host_id !== user.id) return reply({ error: "Only the host can start" }, 403);
  const { data: members } = await db.from("room_players").select("user_id, ready").eq("room_id", room.id);
  if (!members || members.length < 3 || !members.every(m => m.ready)) return reply({ error: "Need at least 3 players, all ready" }, 409);
  if (room.imposters > maxImposters(members.length)) return reply({ error: "Too many imposters for this group" }, 409);
  const lock = await db.from("rooms").update({ status: "starting" }).eq("id", room.id).eq("status", "lobby").select();
  if (!lock.data?.length) return reply({ error: "Already started" }, 409);
  try {
    const round = createRound(members.map(m => m.user_id), WORDS.filter(w => room.difficulty === "all" || w.difficulty === room.difficulty), room.category_ids, room.imposters, [], rng, room.undercover);
    const game = await db.from("games").insert({ room_id: room.id, word: round.word.word, slots: room.imposters, imposter_ids: round.imposterIds, decoy: round.decoy ?? null }).select().single();
    if (game.error) throw game.error;
    const dealt = await db.from("game_players").insert(members.map(m => ({ game_id: game.data.id, room_id: room.id, user_id: m.user_id, secret: roleFor(round, m.user_id) })));
    if (dealt.error) throw dealt.error;
    await db.from("rooms").update({ status: "playing", view: { endsAt: Date.now() + 120000, ballot: 0, voted: 0, out: [], tied: [], players: members.map(m => m.user_id) } }).eq("id", room.id);
    return reply({ ok: true });
  } catch {
    await db.from("rooms").update({ status: "lobby" }).eq("id", room.id);
    return reply({ error: "Could not start the game" }, 500);
  }
}

Deno.serve(async req => {
  const stats = { queries: 0, action: "none" };
  const res = await handle(req, stats);
  if (req.method !== "OPTIONS") console.log(`action=${stats.action} queries=${stats.queries} status=${res.status}`);
  return res;
});
