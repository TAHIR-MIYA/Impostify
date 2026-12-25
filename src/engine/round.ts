export type Word = { id: string; word: string; categoryId: string; hint: string; difficulty?: "easy" | "medium" | "hard" };
export type Round = { word: Word; imposterIds: string[] };
type Rng = () => number;

export const maxImposters = (players: number) => Math.max(1, Math.min(3, players - 1));

export function validateName(name: string, others: string[]): string | null {
  const n = name.trim();
  if (!n) return "Enter a name";
  if (n.length > 16) return "Use 16 characters or fewer";
  if (others.some(o => o.trim().toLowerCase() === n.toLowerCase())) return "That name is taken";
  return null;
}

export function createRound(
  playerIds: string[], words: Word[], categoryIds: string[],
  imposters: number, used: string[] = [], rng: Rng = Math.random
): Round {
  if (playerIds.length < 3 || playerIds.length > 15) throw new Error("Add 3 to 15 players");
  if (new Set(playerIds).size !== playerIds.length) throw new Error("Duplicate player");
  if (imposters < 1 || imposters > maxImposters(playerIds.length)) throw new Error("Invalid imposter count");
  const pool = words.filter(w => categoryIds.includes(w.categoryId));
  if (!pool.length) throw new Error("Pick a category that has words");
  const fresh = pool.filter(w => !used.includes(w.id));
  const list = fresh.length ? fresh : pool.filter(w => w.id !== used[used.length - 1]);
  const choices = list.length ? list : pool;
  const word = choices[Math.floor(rng() * choices.length)];
  const rest = [...playerIds];
  const imposterIds = Array.from({ length: imposters }, () => rest.splice(Math.floor(rng() * rest.length), 1)[0]);
  return { word, imposterIds };
}

export function roleFor(round: Round, playerId: string) {
  return round.imposterIds.includes(playerId)
    ? { imposter: true as const, categoryId: round.word.categoryId, hint: round.word.hint }
    : { imposter: false as const, categoryId: round.word.categoryId, word: round.word.word };
}
