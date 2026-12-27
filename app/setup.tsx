import { useState } from "react";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Screen } from "@/components/Screen";
import { COLORS } from "@/theme";
import { WORDS } from "@/data/words";
import { DEFAULT_CATEGORIES } from "@/data/categories";
import { maxImposters, validateName } from "@/engine/round";
import { useGame } from "@/store/useGame";

const AVATARS = [..."🐶🐱🦊🐼🐸🦁🐯🐨🐵🦉🐙🦄🐲🐧🐢🤖👾👽🧙🧚🧛🧜🦸🥷🤠🥸🤡👻🎃⭐🌈🔥"];

export default function SetupScreen() {
  const { players, categoryIds, imposters, custom, target, undercover, difficulty, cats, seconds, maxRevotes, anonymous, set, start } = useGame();
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [error, setError] = useState("");
  const max = maxImposters(players.length);
  const count = Math.min(imposters, max);

  const addPlayer = () => {
    const problem = players.length >= 15 ? "15 players is the limit" : validateName(name, players.map(p => p.name));
    if (problem) return setError(problem);
    set({ players: [...players, { id: `${Date.now()}`, name: name.trim(), avatarId: avatar }] });
    setName(""); setError("");
  };
  const play = () => {
    try { set({ imposters: count }); start(); setError(""); router.push("/reveal"); }
    catch (e) { setError((e as Error).message); }
  };
  const chip = (key: string, label: string, on: boolean, press: () => void) => (
    <Pressable key={key} onPress={press} style={[s.chip, on && s.on]}><Text style={[s.chipText, on && s.white]}>{label}</Text></Pressable>
  );
  const all = [...DEFAULT_CATEGORIES, ...cats.map(c => ({ ...c, emoji: "✏️" }))];

  return (
    <Screen title="Game setup" tone="orange">
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        <Text style={s.title}>Who’s playing? ({players.length}/15)</Text>
        <View style={s.wrap}>{players.map(p => chip(p.id, `${p.avatarId} ${p.name}  ✕`, false, () => set({ players: players.filter(x => x.id !== p.id) })))}</View>
        <View style={s.wrap}>{AVATARS.map(a => chip(a, a, a === avatar, () => setAvatar(a)))}</View>
        <TextInput style={s.input} value={name} onChangeText={setName} placeholder="Player name" onSubmitEditing={addPlayer} />
        {chip("add", "Add player", true, addPlayer)}
        <Text style={s.title}>Categories</Text>
        <View style={s.wrap}>
          {chip("all", "Random / Mixed (all)", false, () => set({ categoryIds: all.map(c => c.id).filter(id => !cats.some(c => c.id === id) || custom.some(w => w.categoryId === id)) }))}
          {all.map(c => chip(c.id, `${c.emoji} ${c.name} (${[...WORDS, ...custom].filter(w => w.categoryId === c.id).length})`, categoryIds.includes(c.id), () =>
            set({ categoryIds: categoryIds.includes(c.id) ? categoryIds.filter(x => x !== c.id) : [...categoryIds, c.id] })))}
        </View>
        {chip("manage", "Manage my words", false, () => router.push("/custom-words"))}
        {chip("board", "Scoreboard", false, () => router.push("/scoreboard"))}
        {chip("under", `Undercover mode: ${undercover ? "on" : "off"}`, undercover, () => set({ undercover: !undercover }))}
        <Text style={s.title}>Play until</Text>
        <View style={s.wrap}>{[0, 10, 15, 20].map(n => chip(`p${n}`, n ? `${n} points` : "No limit", n === target, () => set({ target: n })))}</View>
        <Text style={s.title}>Difficulty</Text>
        <View style={s.wrap}>{(["all", "easy", "medium", "hard"] as const).map(d => chip(`d${d}`, d, d === difficulty, () => set({ difficulty: d })))}</View>
        <Text style={s.title}>Imposters</Text>
        <View style={s.wrap}>{[1, 2, 3].filter(n => n <= max).map(n => chip(`i${n}`, `${n}`, n === count, () => set({ imposters: n })))}</View>
        <Text style={s.title}>Discussion time</Text>
        <View style={s.wrap}>{[60, 120, 180, 300].map(n => chip(`t${n}`, `${n / 60} min`, n === seconds, () => set({ seconds: n })))}</View>
        <Text style={s.title}>Revotes on a tie</Text>
        <View style={s.wrap}>{[0, 1, 2, 3].map(n => chip(`r${n}`, `${n}`, n === maxRevotes, () => set({ maxRevotes: n })))}</View>
        {chip("anon", `Anonymous voting: ${anonymous ? "on" : "off"}`, anonymous, () => set({ anonymous: !anonymous }))}
        {!!error && <Text style={s.error}>{error}</Text>}
        <Pressable style={s.play} onPress={play}><Text style={[s.chipText, s.white]}>Deal the roles</Text></Pressable>
      </ScrollView>
    </Screen>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  page: { padding: 20, gap: 12, width: "100%", maxWidth: 640, alignSelf: "center" },
  title: { fontSize: 22, fontWeight: "900", color: COLORS.ink, marginTop: 12 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, backgroundColor: "#262044", alignSelf: "flex-start" },
  on: { backgroundColor: COLORS.purple }, white: { color: "#fff" },
  chipText: { color: COLORS.ink, fontWeight: "700" },
  input: { backgroundColor: "#262044", borderRadius: 14, padding: 14, color: COLORS.ink },
  error: { color: "#FF7AA2", fontWeight: "700" },
  play: { backgroundColor: COLORS.pink, borderRadius: 18, padding: 18, alignItems: "center" }
});
