export type Votes = Record<string, string>;

// Takes the top `slots` suspects. A tie across the last slot goes to a revote.
export function tally(votes: Votes, slots: number) {
  const counts: Record<string, number> = {};
  for (const [voter, target] of Object.entries(votes)) {
    if (voter === target) throw new Error("No voting for yourself");
    counts[target] = (counts[target] ?? 0) + 1;
  }
  const ranked = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  if (ranked.length <= slots) return { out: ranked, tied: [] as string[], left: 0, counts };
  const cut = counts[ranked[slots - 1]];
  if (counts[ranked[slots]] < cut) return { out: ranked.slice(0, slots), tied: [], left: 0, counts };
  const out = ranked.filter(id => counts[id] > cut);
  return { out, tied: ranked.filter(id => counts[id] === cut), left: slots - out.length, counts };
}

export const allCaught = (imposterIds: string[], out: string[]) => imposterIds.every(id => out.includes(id));

const clean = (s: string) => s.toLowerCase().replace(/[\s\-_.'’]/g, "");
export const isCorrectGuess = (guess: string, word: string) => clean(guess) === clean(word);

export function roundPoints(
  playerIds: string[], imposterIds: string[], correctVoters: string[],
  result: "survived" | "guessed" | "normal"
): Record<string, number> {
  return Object.fromEntries(playerIds.map(id => [id,
    imposterIds.includes(id) ? (result === "normal" ? 0 : 3) : (correctVoters.includes(id) ? 2 : 0)]));
}
