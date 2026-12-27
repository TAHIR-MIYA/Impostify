import { useState } from "react";
import { Platform, Pressable, Share, StyleSheet, Text, View } from "react-native";
import { leaders, Night } from "@/engine/awards";

export function NightCard({ night }: { night: Night }) {
  const [note, setNote] = useState("");
  const rows = ([
    ["🏆 Top score", "points"], ["🎭 Best liar", "liar"], ["🕵️ Sharpest detective", "sleuth"], ["👀 Most suspected", "suspected"]
  ] as const).map(([title, field]) => [title, leaders(night, field).join(", ")]).filter(r => r[1]);
  const share = async () => {
    const message = ["Impostify game night", ...rows.map(r => `${r[0]}: ${r[1]}`)].join("\n");
    try {
      if (Platform.OS !== "web") await Share.share({ message });
      else if (navigator.share) await navigator.share({ text: message });
      else { await navigator.clipboard.writeText(message); setNote("Awards copied"); }
    } catch { setNote("Couldn’t share. Take a screenshot instead."); }
  };
  return (
    <View style={s.card}>
      <Text style={s.title}>Tonight’s awards</Text>
      {rows.map(r => <Text key={r[0]} style={s.text}>{r[0]}: {r[1]}</Text>)}
      <Pressable style={s.button} onPress={share}><Text style={s.text}>📤 Share awards</Text></Pressable>
      {!!note && <Text style={s.text}>{note}</Text>}
    </View>
  );
}
const s = StyleSheet.create({
  card: { backgroundColor: "#3F1D57", borderRadius: 24, padding: 18, gap: 10 },
  title: { color: "#FFD43B", fontSize: 24, fontWeight: "900", textAlign: "center" },
  text: { color: "#fff", fontSize: 16, fontWeight: "700", textAlign: "center" },
  button: { backgroundColor: "#6C3BFF", borderRadius: 16, padding: 14 }
});
