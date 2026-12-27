import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { WORDS } from "@/data/words";
import { useGame } from "@/store/useGame";

export function WordPicker({ categoryId, value, onChange }: { categoryId: string; value: string; onChange: (v: string) => void }) {
  const custom = useGame(s => s.custom);
  const all = [...WORDS, ...custom].filter(w => w.categoryId === categoryId).map(w => w.word).sort();
  const q = value.trim().toLowerCase();
  // Suggest only after typing, so the word list is never laid out in full.
  const shown = q ? all.filter(w => w.toLowerCase().includes(q)).slice(0, 8) : [];
  return (
    <View style={{ gap: 10 }}>
      <TextInput style={s.input} value={value} onChangeText={onChange} placeholder="Type your guess" maxLength={60} />
      <View style={s.wrap}>{shown.map(w => (
        <Pressable key={w} style={[s.chip, w === value && s.on]} onPress={() => onChange(w)}><Text style={s.text}>{w}</Text></Pressable>
      ))}</View>
    </View>
  );
}
const s = StyleSheet.create({
  input: { backgroundColor: "#262044", color: "#fff", borderRadius: 14, padding: 14 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center" },
  chip: { backgroundColor: "#262044", borderRadius: 12, padding: 10 },
  on: { backgroundColor: "#6C3BFF" }, text: { color: "#fff", fontWeight: "700" }
});
