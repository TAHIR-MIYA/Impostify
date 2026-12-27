import { addRound } from "../../../src/engine/awards.ts";
import { allCaught, isCorrectGuess, roundPoints, tally } from "../../../src/engine/match.ts";

type Result = "survived" | "guessed" | "normal";
export class Refused extends Error {}

export async function play(db: any, userId: string, b: { action: string; roomId: string; target?: string; word?: string; ballot?: number }) {
  const [{ data: room }, { data: game }] = await Promise.all([
    db.from("rooms").select().eq("id", b.roomId).maybeSingle(),
    db.from("games").select().eq("room_id", b.roomId).order("created_at", { ascending: false }).limit(1).maybeSingle()
  ]);
  if (!room || !game) throw new Refused("Game not found");
  const { data: dealt } = await db.from("game_players").select("user_id, secret").eq("game_id", game.id);
  const ids: string[] = dealt.map((d: any) => d.user_id);
  const imposters: string[] = game.imposter_ids ?? dealt.filter((d: any) => d.secret.imposter).map((d: any) => d.user_id);
  if (!ids.includes(userId)) throw new Refused("You are not in this game");
  const host = () => { if (room.host_id !== userId) throw new Refused("Only the host can do that"); };
  // Moves the room on only if nobody else has moved it first.
  const lock = async (from: string, to: string) =>
    !!(await db.from("rooms").update({ status: to }).eq("id", room.id).eq("status", from).select()).data?.length;

  const finish = async (result: Result, correct: string[]) => {
    const points = roundPoints(ids, imposters, correct, result);
    const { data: old } = await db.from("scores").select().eq("room_id", room.id);
    const rows = ids.map(id => ({ room_id: room.id, user_id: id, points: (old.find((s: any) => s.user_id === id)?.points ?? 0) + points[id] }));
    await db.from("scores").upsert(rows);
    const { data: people } = await db.from("room_players").select("user_id, name").eq("room_id", room.id);
    const { data: allVotes } = await db.from("votes").select("target").eq("game_id", game.id);
    const received: Record<string, number> = {};
    for (const v of allVotes ?? []) received[v.target] = (received[v.target] ?? 0) + 1;
    const players = ids.map(id => ({ id, name: people?.find((p: any) => p.user_id === id)?.name ?? "Player who left" }));
    const night = addRound(room.night ?? {}, players, imposters, points, result !== "normal", correct, received);
    await db.from("rooms").update({ status: "done", night, view: { ...room.view, result, word: game.word, decoy: game.decoy, imposterIds: imposters, points } }).eq("id", room.id);
  };

  const count = async () => {
    if (!(await lock("voting", "tallying"))) return;
    const { data: cast } = await db.from("votes").select().eq("game_id", game.id).eq("ballot", game.ballot);
    const t = tally(Object.fromEntries(cast.map((v: any) => [v.voter, v.target])), game.slots);
    const out = [...game.out_ids, ...t.out];
    const correct = [...new Set([...game.correct_ids, ...cast.filter((v: any) => imposters.includes(v.target)).map((v: any) => v.voter)])] as string[];
    const revote = t.tied.length > 0 && game.ballot < room.max_revotes;
    await db.from("games").update({ out_ids: out, correct_ids: correct, tied_ids: t.tied, slots: revote ? t.left : game.slots, ballot: game.ballot + (revote ? 1 : 0) }).eq("id", game.id);
    const history = room.show_votes ? [...(room.view.history ?? []), ...cast.map((v: any) => ({ round: game.ballot + 1, voter: v.voter, target: v.target }))] : [];
    const view = { ...room.view, history, out, tied: t.tied, counts: t.counts, voted: 0, ballot: game.ballot + (revote ? 1 : 0) };
    room.view = view;
    if (revote) await db.from("rooms").update({ status: "voting", view }).eq("id", room.id);
    else if (allCaught(imposters, out)) await db.from("rooms").update({ status: "guess", view }).eq("id", room.id);
    else await finish("survived", correct);
  };

  if (b.action === "openVoting") {
    host();
    if (!(await lock("playing", "voting"))) throw new Refused("Voting can’t start now");
  } else if (b.action === "vote") {
    if (room.status !== "voting" || b.ballot !== game.ballot) throw new Refused("That vote is closed");
    const target = b.target!;
    if (target === userId || !ids.includes(target) || game.out_ids.includes(target) || (game.ballot > 0 && !game.tied_ids.includes(target)))
      throw new Refused("You can’t vote for that player");
    const { error } = await db.from("votes").insert({ game_id: game.id, ballot: game.ballot, voter: userId, target });
    if (error) throw new Refused("You already voted");
    const { count: n } = await db.from("votes").select("*", { count: "exact", head: true }).eq("game_id", game.id).eq("ballot", game.ballot);
    if (n >= ids.length) await count();
    else await db.from("rooms").update({ view: { ...room.view, voted: n } }).eq("id", room.id).eq("status", "voting").eq("view->>ballot", String(game.ballot));
  } else if (b.action === "closeVoting") {
    host();
    await count();
  } else if (b.action === "guess") {
    if (!imposters.includes(userId)) throw new Refused("Only an imposter can guess");
    if (!(await lock("guess", "finishing"))) throw new Refused("The guess is closed");
    await finish(isCorrectGuess(b.word!, game.word) ? "guessed" : "normal", game.correct_ids);
  } else if (b.action === "endNight") {
    host();
    if (room.status !== "done") throw new Refused("Finish the round first");
    await db.from("rooms").update({ view: { ...room.view, ended: true } }).eq("id", room.id).eq("status", "done");
  } else if (b.action === "newNight") {
    host();
    if (!(await lock("done", "lobby"))) throw new Refused("Finish the round first");
    await db.from("rooms").update({ night: {} }).eq("id", room.id);
  } else if (b.action === "again") {
    host();
    if (!(await lock("done", "lobby"))) throw new Refused("Finish the round first");
  }
}
