import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { statKey } from "@/engine/stats";
import { useGame } from "@/store/useGame";

export default function Profile() {
  const { profile, stats, set } = useGame();
  const mine = stats[statKey(profile.name)];
  return (
    <LinearGradient colors={["#1D1240", "#3D1B4F"]} style={s.fill}>
      <SafeAreaView style={s.fill}>
        <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => router.back()}><Text style={s.head}>‹ Back</Text></Pressable>
          <Text style={s.face}>{profile.avatar}</Text>
          <TextInput style={s.input} value={profile.name} maxLength={16} placeholder="Your name"
            onChangeText={name => set({ profile: { ...profile, name } })} />
          <View style={s.wrap}>
            {["🐱", "🦊", "🐼", "🤖", "👽", "🧙", "🦄", "🐸"].map(a => (
              <Pressable key={a} style={[s.pick, a === profile.avatar && s.on]} onPress={() => set({ profile: { ...profile, avatar: a } })}>
                <Text style={{ fontSize: 30 }}>{a}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={s.head}>{mine ? `${mine.points} points, ${mine.wins} wins from ${mine.games} games` : "No local games under this name yet"}</Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1 },
  page: { padding: 20, gap: 14, width: "100%", maxWidth: 520, alignSelf: "center" },
  head: { color: "#fff", fontSize: 20, fontWeight: "900" },
  face: { fontSize: 90, textAlign: "center" },
  input: { backgroundColor: "#262044", borderRadius: 16, padding: 14, fontSize: 18, color: "#EDEAF8" },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "center" },
  pick: { backgroundColor: "#ffffff66", borderRadius: 16, padding: 10 },
  on: { backgroundColor: "#262044" }
});
