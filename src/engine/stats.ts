export type Stat = { name: string; points: number; games: number; wins: number; imposterWins: number; crewWins: number };
export type Stats = Record<string, Stat>;

export const statKey = (name: string) => name.trim().toLowerCase();

export function applyRound(
  stats: Stats, players: { id: string; name: string }[], imposterIds: string[],
  points: Record<string, number>, crewWon: boolean
): Stats {
  const next = { ...stats };
  for (const p of players) {
    const key = statKey(p.name);
    const s = next[key] ?? { name: p.name, points: 0, games: 0, wins: 0, imposterWins: 0, crewWins: 0 };
    const imposter = imposterIds.includes(p.id);
    const won = imposter !== crewWon;
    next[key] = {
      name: p.name, points: s.points + (points[p.id] ?? 0), games: s.games + 1,
      wins: s.wins + (won ? 1 : 0),
      imposterWins: s.imposterWins + (won && imposter ? 1 : 0),
      crewWins: s.crewWins + (won && !imposter ? 1 : 0)
    };
  }
  return next;
}
