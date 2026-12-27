import { Redirect, router, useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "@/theme";
import { Bob } from "@/components/Bob";
import { useGame } from "@/store/useGame";
import { fx } from "@/services/fx";

const TILES = [
  ["📱", "Local", "/setup", "#A85F22"], ["🌐", "Online", "/online", "#22639F"],
  ["🗂️", "Categories", "/categories", "#1F7A56"], ["✏️", "Custom words", "/custom-words", "#A32F59"],
  ["🏆", "Scoreboard", "/scoreboard", "#8A7016"], ["❓", "How to play", "/how-to-play", "#54409C"],
  ["🙂", "Profile", "/profile", "#247069"], ["⚙️", "Settings", "/settings", "#4A4478"]
] as const;

export default function Home() {
  const { music, set } = useGame();
  const { code } = useLocalSearchParams<{ code?: string }>();
  const go = (path: string) => { fx("tap"); router.push(path as never); };
  if (code) return <Redirect href={{ pathname: "/online", params: { code } }} />;
  return (
    <LinearGradient colors={["#1D1240", "#3D1B4F", "#4A2438"]} style={s.fill}>
      <SafeAreaView style={s.fill}>
        <ScrollView contentContainerStyle={s.page}>
          <Pressable accessibilityLabel={music ? "Mute music" : "Play music"} style={{ alignSelf: "flex-end" }} onPress={() => set({ music: !music })}>
            <Text style={{ fontSize: 28 }}>{music ? "🔊" : "🔇"}</Text>
          </Pressable>
          <View style={s.faces}>{["🦊", "🤖", "👽", "🐼", "🧙"].map((e, i) => <Bob key={e} emoji={e} index={i} />)}</View>
          <Text style={s.logo} adjustsFontSizeToFit numberOfLines={1}>Impostify</Text>
          <Text style={s.tag}>Who doesn’t know?</Text>
          <Pressable onPress={() => go("/setup")} style={({ pressed }) => [s.play, pressed && s.pressed]}><Text style={s.playText}>Play now</Text></Pressable>
          {Platform.OS === "web" && (
            <Pressable accessibilityRole="link" onPress={() => window.location.assign("/download.html")} style={({ pressed }) => [s.play, pressed && s.pressed]}>
              <Text style={s.label}>📲 Download the Android app</Text>
            </Pressable>
          )}
          <View style={s.grid}>
            {TILES.map(([icon, label, path, color]) => (
              <Pressable key={label} onPress={() => go(path)} style={({ pressed }) => [s.tile, { backgroundColor: color }, pressed && s.pressed]}>
                <Text style={s.icon}>{icon}</Text><Text style={s.label}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1 },
  page: { flexGrow: 1, justifyContent: "center", padding: 20, gap: 14, width: "100%", maxWidth: 520, alignSelf: "center" },
  faces: { flexDirection: "row", justifyContent: "space-around", paddingTop: 12 },
  logo: { fontSize: 56, fontWeight: "900", color: "#fff", textAlign: "center" },
  tag: { fontSize: 18, fontWeight: "700", color: "#fff", textAlign: "center" },
  play: { backgroundColor: "#262044", borderRadius: 28, padding: 20, alignItems: "center" },
  playText: { fontSize: 24, fontWeight: "900", color: COLORS.ink },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
  tile: { width: "48%", borderRadius: 22, padding: 16, alignItems: "center", gap: 4 },
  icon: { fontSize: 30 },
  label: { fontWeight: "800", color: "#FFFFFF" },
  label2: { fontSize: 18, fontWeight: "900", color: COLORS.ink },
  pressed: { transform: [{ scale: 0.96 }] }
});
