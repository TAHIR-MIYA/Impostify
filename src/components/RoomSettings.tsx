import { Pressable, StyleSheet, Text, View } from "react-native";
import { DEFAULT_CATEGORIES } from "@/data/categories";

export type Settings = {
  categoryIds: string[]; imposters: number; difficulty: "all" | "easy" | "medium" | "hard";
  undercover: boolean; target: number; maxRevotes: number; showVotes: boolean;
};

export function RoomSettings({ value: v, onChange, hideCategories }:
  { value: Settings; onChange: (patch: Partial<Settings>) => void; hideCategories?: boolean }) {
  const chip = (label: string, on: boolean, press: () => void) => (
    <Pressable key={label} style={[s.chip, on && s.on]} onPress={press}><Text style={s.text}>{label}</Text></Pressable>
  );
  const row = (title: string, chips: React.ReactNode) => <><Text style={s.text}>{title}</Text><View style={s.wrap}>{chips}</View></>;
  const ids = v.categoryIds;
  return (
    <View style={{ gap: 8 }}>
      {!hideCategories && row("Categories", DEFAULT_CATEGORIES.map(c => chip(`${c.emoji} ${c.name}`, ids.includes(c.id), () => {
        const next = ids.includes(c.id) ? ids.filter(x => x !== c.id) : [...ids, c.id];
        if (next.length) onChange({ categoryIds: next });
      })))}
      {row("Difficulty", (["all", "easy", "medium", "hard"] as const).map(d => chip(d, v.difficulty === d, () => onChange({ difficulty: d }))))}
      {row("Imposters", [1, 2, 3].map(n => chip(`${n} 🕵️`, v.imposters === n, () => onChange({ imposters: n }))))}
      {row("Revotes on a tie", [0, 1, 2, 3].map(n => chip(`${n}×`, v.maxRevotes === n, () => onChange({ maxRevotes: n }))))}
      {row("Play until", [0, 10, 15, 20].map(n => chip(n ? `${n} points` : "No limit", v.target === n, () => onChange({ target: n }))))}
      <View style={s.wrap}>
        {chip(`Undercover: ${v.undercover ? "on" : "off"}`, v.undercover, () => onChange({ undercover: !v.undercover }))}
        {chip(`Show who voted: ${v.showVotes ? "on" : "off"}`, v.showVotes, () => onChange({ showVotes: !v.showVotes }))}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { backgroundColor: "#262044", borderRadius: 12, padding: 10 },
  on: { backgroundColor: "#6C3BFF" }, text: { color: "#EDEAF8", fontWeight: "700" }
});
