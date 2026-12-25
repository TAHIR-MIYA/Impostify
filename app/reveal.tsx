import { useEffect, useState } from "react";
import { Redirect, router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { AppState, Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "@/theme";
import { DEFAULT_CATEGORIES } from "@/data/categories";
import { roleFor } from "@/engine/round";
import { Pop } from "@/components/Effects";
import { fx } from "@/services/fx";
import { useGame } from "@/store/useGame";

export default function Reveal() {
  const { players, round, cats } = useGame();
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(false);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const sub = AppState.addEventListener("change", state => { if (state !== "active") setShown(false); });
    return () => sub.remove();
  }, []);
  if (!round) return <Redirect href="/setup" />;

  const player = players[index];
  const button = (label: string, press: () => void) => (
    <Pressable style={s.button} onPress={press}><Text style={s.buttonText}>{label}</Text></Pressable>
  );
  if (!player) return (
    <LinearGradient colors={["#6C3BFF", "#FF4F8B"]} style={s.screen}>
      <Text style={s.big}>Everyone’s ready</Text>
      <Text style={s.text}>{players[0].name} starts. Take turns giving one clue each.</Text>
      {button("Start discussion", () => router.replace("/game"))}
    </LinearGradient>
  );
  const role = roleFor(round, player.id);
  const category = DEFAULT_CATEGORIES.find(c => c.id === role.categoryId)?.name ?? cats.find(c => c.id === role.categoryId)?.name;
  return (
    <LinearGradient colors={["#6C3BFF", "#FF4F8B"]} style={s.screen}>
      <Text style={s.emoji}>{player.avatarId}</Text>
      <Text style={s.big}>Pass to {player.name}</Text>
      <Pressable
        onPressIn={() => { fx("reveal"); setShown(true); setSeen(true); }}
        onPressOut={() => setShown(false)}
        style={[s.card, shown && { backgroundColor: role.imposter ? "#B3154F" : "#3B1F99" }]}>
        {shown ? <>
          <Text style={s.light}>{category}</Text>
          <Pop><Text style={[s.big, s.light]}>{role.imposter ? "You’re an imposter" : role.word}</Text></Pop>
          {role.imposter && <Text style={s.light}>Hint: {role.hint}</Text>}
        </> : <Text style={s.hold}>👆 Press and hold to see your role</Text>}
      </Pressable>
      {seen && !shown && button("Done, pass it on", () => { setSeen(false); setIndex(index + 1); })}
    </LinearGradient>
  );
}
const s = StyleSheet.create({
  screen: { flex: 1, alignItems: "center", justifyContent: "center", gap: 18, padding: 24, backgroundColor: COLORS.background },
  emoji: { fontSize: 72 },
  big: { fontSize: 36, fontWeight: "900", textAlign: "center", color: "#fff" },
  text: { fontSize: 16, color: "#fff", textAlign: "center" },
  light: { color: "#fff", fontSize: 18 },
  card: { width: "100%", maxWidth: 360, minHeight: 220, borderRadius: 30, backgroundColor: "#ffffff33", alignItems: "center", justifyContent: "center", gap: 12, padding: 20, userSelect: "none" },
  hold: { color: "#fff", fontSize: 20, fontWeight: "900", textAlign: "center" },
  button: { backgroundColor: COLORS.ink, borderRadius: 18, paddingVertical: 18, paddingHorizontal: 32 },
  buttonText: { color: "#fff", fontWeight: "800", fontSize: 16 }
});
