import { useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { Pop } from "@/components/Effects";
import { DEFAULT_CATEGORIES } from "@/data/categories";
import { fx } from "@/services/fx";

type Role = { imposter: boolean; categoryId: string; word?: string; hint?: string };

export function RoleCard({ role }: { role: Role }) {
  const [shown, setShown] = useState(false);
  const category = DEFAULT_CATEGORIES.find(c => c.id === role.categoryId)?.name;
  return (
    <Pressable
      onPressIn={() => { fx("reveal"); setShown(true); }}
      onPressOut={() => setShown(false)}
      style={[s.card, shown && { backgroundColor: role.imposter ? "#B3154F" : "#3B1F99" }]}>
      {shown ? <>
        <Text style={s.small}>{category}</Text>
        <Pop><Text style={s.big}>{role.imposter ? "You’re an imposter" : role.word}</Text></Pop>
        {role.imposter && <Text style={s.small}>Hint: {role.hint}</Text>}
      </> : <Text style={s.hold}>👆 Press and hold to see your role</Text>}
    </Pressable>
  );
}
const s = StyleSheet.create({
  card: { minHeight: 200, borderRadius: 30, backgroundColor: "#4A2A6E", alignItems: "center", justifyContent: "center", gap: 12, padding: 20, userSelect: "none" },
  big: { color: "#fff", fontSize: 34, fontWeight: "900", textAlign: "center" },
  small: { color: "#fff", fontSize: 18, textAlign: "center" },
  hold: { color: "#fff", fontSize: 20, fontWeight: "900", textAlign: "center" }
});
