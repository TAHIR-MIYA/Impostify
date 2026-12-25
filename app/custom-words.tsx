import { useState } from "react";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "@/theme";
import { WORDS } from "@/data/words";
import { checkWord, Difficulty, parseCsv, toCsv } from "@/engine/content";
import { useGame } from "@/store/useGame";

export default function CustomWords() {
  const { cats, custom, categoryIds, set } = useGame();
  const [cat, setCat] = useState("custom");
  const [catName, setCatName] = useState("");
  const [word, setWord] = useState("");
  const [hint, setHint] = useState("");
  const [level, setLevel] = useState<Difficulty>("medium");
  const [editing, setEditing] = useState("");
  const [csv, setCsv] = useState("");
  const [note, setNote] = useState("");

  const nameProblem = () => {
    const n = catName.trim();
    return !n || n.length > 24 || cats.some(c => c.name.toLowerCase() === n.toLowerCase());
  };
  const saveCategory = (rename: boolean) => {
    if (nameProblem()) return setNote("Use a new category name of 1 to 24 characters");
    const id = rename ? cat : `c${Date.now()}`;
    set({ cats: rename ? cats.map(c => c.id === id ? { id, name: catName.trim() } : c) : [...cats, { id, name: catName.trim() }] });
    setCat(id); setCatName(""); setNote("Category saved");
  };
  const removeCategory = () => {
    set({ cats: cats.filter(c => c.id !== cat), custom: custom.filter(w => w.categoryId !== cat), categoryIds: categoryIds.filter(id => id !== cat) });
    setCat("custom"); setEditing(""); setNote("Category and its words deleted");
  };
  const reset = () => { setWord(""); setHint(""); setEditing(""); };
  const saveWord = () => {
    const others = [...WORDS, ...custom.filter(w => w.id !== editing)].map(w => w.word);
    const problem = checkWord(word, hint, others);
    if (problem) return setNote(problem);
    const entry = { id: editing || `custom:${Date.now()}`, word: word.trim(), hint: hint.trim(), categoryId: cat, difficulty: level };
    set({ custom: editing ? custom.map(w => w.id === editing ? entry : w) : [...custom, entry] });
    reset(); setNote("Word saved");
  };
  const importCsv = () => {
    const nextCats = [...cats], nextWords = [...custom];
    let skipped = 0;
    parseCsv(csv).forEach((r, i) => {
      if (r.category.length > 24 || checkWord(r.word, r.hint, [...WORDS, ...nextWords].map(w => w.word))) return skipped++;
      let c = nextCats.find(x => x.name.toLowerCase() === r.category.toLowerCase());
      if (!c) nextCats.push(c = { id: `c${Date.now()}-${i}`, name: r.category });
      nextWords.push({ id: `custom:${Date.now()}-${i}`, word: r.word, hint: r.hint, categoryId: c.id, difficulty: r.difficulty });
    });
    set({ cats: nextCats, custom: nextWords });
    setNote(`Imported ${nextWords.length - custom.length}, skipped ${skipped}`);
  };

  const chip = (label: string, press: () => void, on = false) => (
    <Pressable key={label} onPress={press} style={[s.chip, on && s.on]}><Text style={[s.text, on && s.white]}>{label}</Text></Pressable>
  );
  const input = (value: string, change: (v: string) => void, placeholder: string, multiline = false) => (
    <TextInput style={[s.input, multiline && s.area]} value={value} onChangeText={change} placeholder={placeholder} multiline={multiline} />
  );
  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        {chip("Back", () => router.back())}
        <Text style={s.title}>My words</Text>
        {!!note && <Text style={s.note}>{note}</Text>}
        <View style={s.wrap}>{cats.map(c => chip(c.name, () => { setCat(c.id); reset(); }, c.id === cat))}</View>
        {input(catName, setCatName, "Category name")}
        <View style={s.wrap}>
          {chip("New category", () => saveCategory(false))}
          {cat !== "custom" && chip("Rename selected", () => saveCategory(true))}
          {cat !== "custom" && chip("Delete selected", removeCategory)}
        </View>
        {input(word, setWord, "Secret word")}
        {input(hint, setHint, "Vague hint for imposters")}
        <View style={s.wrap}>{(["easy", "medium", "hard"] as const).map(d => chip(d, () => setLevel(d), d === level))}</View>
        {chip(editing ? "Save changes" : "Add word", saveWord, true)}
        {custom.filter(w => w.categoryId === cat).map(w => (
          <View key={w.id} style={s.wrap}>
            <Text style={[s.text, s.row]}>{w.word} ({w.hint})</Text>
            <Pressable onPress={() => { setEditing(w.id); setWord(w.word); setHint(w.hint); setLevel(w.difficulty ?? "medium"); }}><Text style={s.note}>Edit</Text></Pressable>
            <Pressable onPress={() => { set({ custom: custom.filter(x => x.id !== w.id) }); if (editing === w.id) reset(); }}><Text style={s.note}>Delete</Text></Pressable>
          </View>
        ))}
        <Text style={s.title}>Import or export</Text>
        {input(csv, setCsv, "category,word,hint,difficulty", true)}
        <View style={s.wrap}>
          {chip("Import this text", importCsv)}
          {chip("Export my words", () => setCsv(toCsv(custom.map(w => ({
            category: cats.find(c => c.id === w.categoryId)?.name ?? "My words", word: w.word, hint: w.hint, difficulty: w.difficulty ?? "medium"
          })))))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  page: { padding: 20, gap: 12, width: "100%", maxWidth: 640, alignSelf: "center" },
  title: { fontSize: 24, fontWeight: "900", color: COLORS.ink },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" },
  chip: { backgroundColor: "#fff", borderRadius: 14, padding: 12, alignSelf: "flex-start" },
  on: { backgroundColor: COLORS.purple }, white: { color: "#fff" },
  text: { color: COLORS.ink, fontWeight: "700" }, row: { flex: 1 },
  note: { color: COLORS.purple, fontWeight: "800" },
  input: { backgroundColor: "#fff", borderRadius: 14, padding: 14, color: COLORS.ink },
  area: { minHeight: 120, textAlignVertical: "top" }
});
