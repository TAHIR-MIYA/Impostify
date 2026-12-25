import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DEFAULT_CATEGORIES } from "@/data/categories";
import { WORDS } from "@/data/words";
import { useGame } from "@/store/useGame";

const HUES = ["#FFE3EF", "#FFEBD6", "#E2F0FF", "#DDF7EC", "#FFF5CC", "#EEE7FF"];

export default function Categories() {
  const { categoryIds, set } = useGame();
  return (
    <LinearGradient colors={["#6C3BFF", "#3AA0FF"]} style={s.fill}>
      <SafeAreaView style={s.fill}>
        <ScrollView contentContainerStyle={s.page}>
          <Pressable onPress={() => router.back()}><Text style={s.head}>‹ Back</Text></Pressable>
          <Text style={s.head}>Categories</Text>
          {DEFAULT_CATEGORIES.map((c, i) => {
            const on = categoryIds.includes(c.id);
            return (
              <Pressable key={c.id} style={[s.card, { backgroundColor: HUES[i % HUES.length] }]}
                onPress={() => set({ categoryIds: on ? categoryIds.filter(x => x !== c.id) : [...categoryIds, c.id] })}>
                <Text style={s.name}>{c.emoji} {c.name} {on ? "✓" : ""}</Text>
                <Text style={s.text}>{c.description}</Text>
                <Text style={s.text}>{WORDS.filter(w => w.categoryId === c.id).length} words · easy to hard · {on ? "enabled" : "off"}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1 },
  page: { padding: 20, gap: 12, width: "100%", maxWidth: 560, alignSelf: "center" },
  head: { color: "#fff", fontSize: 24, fontWeight: "900" },
  card: { borderRadius: 22, padding: 16, gap: 4 },
  name: { fontSize: 18, fontWeight: "900", color: "#20123F" },
  text: { color: "#20123F" }
});
