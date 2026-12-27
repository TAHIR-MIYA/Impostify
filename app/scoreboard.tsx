import { useState } from "react";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { COLORS } from "@/theme";
import { useGame } from "@/store/useGame";

export default function Scoreboard() {
  const { stats, onlineStats, set } = useGame();
  const [sure, setSure] = useState(false);
  const ranked = Object.values(stats).sort((a, b) => b.points - a.points || b.wins - a.wins);
  return (
    <Screen title="Scoreboard" tone="green">
      <ScrollView contentContainerStyle={s.page}>
        {!ranked.length && <Text style={s.text}>Finish a round to see rankings here.</Text>}
        {ranked.map((p, i) => (
          <View key={p.name} style={s.card}>
            <Text style={s.name}>{i + 1}. {p.name}: {p.points} points</Text>
            <Text style={s.text}>Played {p.games}, won {p.wins}, lost {p.games - p.wins} ({Math.round(100 * p.wins / p.games)}% wins)</Text>
            <Text style={s.text}>Imposter wins {p.imposterWins}, crew wins {p.crewWins}</Text>
          </View>
        ))}
        <Text style={s.title}>Online</Text>
        {!Object.keys(onlineStats).length && <Text style={s.text}>Online results you see on this device appear here.</Text>}
        {Object.values(onlineStats).sort((a, b) => b.points - a.points).map((p, i) => (
          <View key={p.name} style={s.card}>
            <Text style={s.name}>{i + 1}. {p.name}: {p.points} points</Text>
            <Text style={s.text}>Played {p.games}, won {p.wins}, imposter wins {p.imposterWins}</Text>
          </View>
        ))}
        {!!(ranked.length || Object.keys(onlineStats).length) && (
          <Pressable onPress={() => { if (sure) set({ stats: {}, scores: {}, onlineStats: {} }); setSure(!sure); }}>
            <Text style={s.link}>{sure ? "Tap again to erase all scores" : "Reset scores"}</Text>
          </Pressable>
        )}
      </ScrollView>
    </Screen>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  page: { padding: 20, gap: 12, width: "100%", maxWidth: 640, alignSelf: "center" },
  title: { fontSize: 30, fontWeight: "900", color: COLORS.ink },
  card: { backgroundColor: "#262044", borderRadius: 18, padding: 16, gap: 4 },
  name: { fontSize: 18, fontWeight: "800", color: COLORS.ink },
  text: { color: COLORS.ink },
  link: { color: COLORS.purple, fontWeight: "800", paddingVertical: 10 }
});
