export type Tally = { name: string; points: number; liar: number; sleuth: number; suspected: number };
export type Night = Record<string, Tally>;

export function addRound(
  night: Night, players: { id: string; name: string }[], imposterIds: string[], points: Record<string, number>,
  imposterWon: boolean, correctVoters: string[], received: Record<string, number>
): Night {
  const next = { ...night };
  for (const p of players) {
    const key = p.name.trim().toLowerCase();
    const t = next[key] ?? { name: p.name, points: 0, liar: 0, sleuth: 0, suspected: 0 };
    const imposter = imposterIds.includes(p.id);
    next[key] = {
      name: p.name,
      points: t.points + (points[p.id] ?? 0),
      liar: t.liar + (imposter && imposterWon ? 1 : 0),
      sleuth: t.sleuth + (!imposter && correctVoters.includes(p.id) ? 1 : 0),
      suspected: t.suspected + (received[p.id] ?? 0)
    };
  }
  return next;
}

// Everyone tied at the top shares a title; nobody gets one for zero.
export function leaders(night: Night, field: "points" | "liar" | "sleuth" | "suspected") {
  const all = Object.values(night);
  const top = Math.max(0, ...all.map(t => t[field]));
  return top ? all.filter(t => t[field] === top).map(t => t.name) : [];
}

export const champions = (night: Night, target: number) =>
  target > 0 && Object.values(night).some(t => t.points >= target) ? leaders(night, "points") : [];
