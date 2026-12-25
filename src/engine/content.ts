export type Difficulty = "easy" | "medium" | "hard";
export type Entry = { category: string; word: string; hint: string; difficulty: Difficulty };

export function checkWord(word: string, hint: string, existing: string[]): string | null {
  const w = word.trim().toLowerCase(), h = hint.trim().toLowerCase();
  if (!w || !h) return "Enter both a word and a hint";
  if (h.includes(w)) return "The hint gives the word away";
  if (existing.some(x => x.trim().toLowerCase() === w)) return "That word already exists";
  return null;
}

const HEADER = "category,word,hint,difficulty";
const quote = (v: string) => /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
export const toCsv = (rows: Entry[]) =>
  [HEADER, ...rows.map(r => [r.category, r.word, r.hint, r.difficulty].map(quote).join(","))].join("\n");

export function parseCsv(text: string): Entry[] {
  const rows: string[][] = [[""]];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], row = rows[rows.length - 1];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { row[row.length - 1] += '"'; i++; }
      else if (c === '"') quoted = false;
      else row[row.length - 1] += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") row.push("");
    else if (c === "\n") rows.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }
  return rows
    .map(r => r.map(v => v.trim()))
    .filter(r => r[0] && r[1] && r.join(",").toLowerCase() !== HEADER)
    .map(([category, word, hint = "", d = ""]) => ({
      category, word, hint, difficulty: d === "easy" || d === "hard" ? d : "medium"
    }));
}
