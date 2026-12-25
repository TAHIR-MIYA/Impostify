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
  if (!shown) return (
    <LinearGradient colors={["#6C3BFF", "#FF4F8B"]} style={s.screen}>
      <Text style={s.emoji}>{player.avatarId}</Text>
      <Text style={s.big}>Pass to {player.name}</Text>
      {button("Reveal my role", () => { fx("reveal"); setShown(true); })}
    </LinearGradient>
  );
  const role = roleFor(round, player.id);
  const category = DEFAULT_CATEGORIES.find(c => c.id === role.categoryId)?.name ?? cats.find(c => c.id === role.categoryId)?.name;
  return (
    <View style={[s.screen, { backgroundColor: role.imposter ? COLORS.pink : COLORS.purple }]}>
      <Text style={s.light}>{category}</Text>
      <Pop><Text style={[s.big, s.light]}>{role.imposter ? "You’re an imposter" : role.word}</Text></Pop>
      {role.imposter && <Text style={s.light}>Hint: {role.hint}</Text>}
      {button("Hide and continue", () => { setShown(false); setIndex(index + 1); })}
    </View>
  );
}
const s = StyleSheet.create({
  screen: { flex: 1, alignItems: "center", justifyContent: "center", gap: 18, padding: 24, backgroundColor: COLORS.background },
  emoji: { fontSize: 72 },
  big: { fontSize: 36, fontWeight: "900", textAlign: "center", color: "#fff" },
  text: { fontSize: 16, color: "#fff", textAlign: "center" },
  light: { color: "#fff", fontSize: 18 },
  button: { backgroundColor: COLORS.ink, borderRadius: 18, paddingVertical: 18, paddingHorizontal: 32 },
  buttonText: { color: "#fff", fontWeight: "800", fontSize: 16 }
});
