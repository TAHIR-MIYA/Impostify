import { useState } from "react";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "@/theme";
import { DEFAULT_CATEGORIES } from "@/data/categories";
import { WORDS } from "@/data/words";
import { maxImposters, validateName } from "@/engine/round";
import { useGame } from "@/store/useGame";

const AVATARS = [..."🐶🐱🦊🐼🐸🦁🐯🐨🐵🦉🐙🦄🐲🐧🐢🤖👾👽🧙🧚🧛🧜🦸🥷🤠🥸🤡👻🎃⭐🌈🔥"];
const CUSTOM = { id: "custom", name: "My words", emoji: "✏️" };

export default function SetupScreen() {
  const { players, categoryIds, imposters, custom, seconds, maxRevotes, anonymous, set, start } = useGame();
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [word, setWord] = useState("");
  const [hint, setHint] = useState("");
  const [error, setError] = useState("");
  const max = maxImposters(players.length);
  const count = Math.min(imposters, max);

  const addPlayer = () => {
    const problem = players.length >= 15 ? "15 players is the limit" : validateName(name, players.map(p => p.name));
    if (problem) return setError(problem);
    set({ players: [...players, { id: `${Date.now()}`, name: name.trim(), avatarId: avatar }] });
    setName(""); setError("");
  };
  const addWord = () => {
    const w = word.trim(), h = hint.trim();
    if (!w || !h) return setError("Enter both a word and a hint");
    if (h.toLowerCase().includes(w.toLowerCase())) return setError("The hint gives the word away");
    if ([...WORDS, ...custom].some(x => x.word.toLowerCase() === w.toLowerCase())) return setError("That word already exists");
    set({ custom: [...custom, { id: `custom:${w}`, word: w, hint: h, categoryId: "custom" }] });
    setWord(""); setHint(""); setError("");
  };
  const play = () => {
    try { set({ imposters: count }); start(); setError(""); router.push("/reveal"); }
    catch (e) { setError((e as Error).message); }
  };
  const chip = (key: string, label: string, on: boolean, press: () => void) => (
    <Pressable key={key} onPress={press} style={[s.chip, on && s.on]}><Text style={[s.chipText, on && s.white]}>{label}</Text></Pressable>
  );
  const all = [...DEFAULT_CATEGORIES, CUSTOM];

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        {chip("back", "Back", false, () => router.back())}
        <Text style={s.title}>Who’s playing? ({players.length}/15)</Text>
        <View style={s.wrap}>{players.map(p => chip(p.id, `${p.avatarId} ${p.name}  ✕`, false, () => set({ players: players.filter(x => x.id !== p.id) })))}</View>
        <View style={s.wrap}>{AVATARS.map(a => chip(a, a, a === avatar, () => setAvatar(a)))}</View>
        <TextInput style={s.input} value={name} onChangeText={setName} placeholder="Player name" onSubmitEditing={addPlayer} />
        {chip("add", "Add player", true, addPlayer)}
        <Text style={s.title}>Categories</Text>
        <View style={s.wrap}>
          {chip("all", "Select all", false, () => set({ categoryIds: all.map(c => c.id).filter(id => id !== "custom" || custom.length) }))}
          {all.map(c => chip(c.id, `${c.emoji} ${c.name}`, categoryIds.includes(c.id), () =>
            set({ categoryIds: categoryIds.includes(c.id) ? categoryIds.filter(x => x !== c.id) : [...categoryIds, c.id] })))}
        </View>
        <Text style={s.title}>Add your own word</Text>
        <TextInput style={s.input} value={word} onChangeText={setWord} placeholder="Secret word" />
        <TextInput style={s.input} value={hint} onChangeText={setHint} placeholder="Vague hint for imposters" />
        {chip("word", `Save word (${custom.length} saved)`, false, addWord)}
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
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  page: { padding: 20, gap: 12, width: "100%", maxWidth: 640, alignSelf: "center" },
  title: { fontSize: 22, fontWeight: "900", color: COLORS.ink, marginTop: 12 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, backgroundColor: "#fff", alignSelf: "flex-start" },
  on: { backgroundColor: COLORS.purple }, white: { color: "#fff" },
  chipText: { color: COLORS.ink, fontWeight: "700" },
  input: { backgroundColor: "#fff", borderRadius: 14, padding: 14, color: COLORS.ink },
  error: { color: "#C62F5F", fontWeight: "700" },
  play: { backgroundColor: COLORS.pink, borderRadius: 18, padding: 18, alignItems: "center" }
});
