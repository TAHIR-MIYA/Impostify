import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "@/theme";
import { fx } from "@/services/fx";
import { useGame } from "@/store/useGame";

export default function Settings() {
  const { sound, haptics, animations, volume, set } = useGame();
  const row = (label: string, press: () => void) => (
    <Pressable key={label} style={s.row} onPress={press}><Text style={s.text}>{label}</Text></Pressable>
  );
  const onOff = (v: boolean) => (v ? "on" : "off");
  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.page}>
        {row("Back", () => router.back())}
        <Text style={s.title}>Settings</Text>
        {row(`Sound: ${onOff(sound)}`, () => set({ sound: !sound }))}
        {row(`Volume: ${Math.round(volume * 100)}% (tap to change)`, () => { set({ volume: volume >= 1 ? 0.1 : Math.min(1, volume + 0.3) }); fx("tap"); })}
        {row(`Vibration: ${onOff(haptics)}`, () => set({ haptics: !haptics }))}
        {row(`Animations: ${onOff(animations)}`, () => set({ animations: !animations }))}
        <Text style={s.title}>Privacy</Text>
        <Text style={s.text}>Local games stay on this device. Online games send your nickname, avatar and votes to the game’s Supabase server.</Text>
        <Text style={s.title}>About</Text>
        <Text style={s.text}>Impostify, a party game about finding who doesn’t know the word.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  page: { padding: 20, gap: 12, width: "100%", maxWidth: 560, alignSelf: "center" },
  title: { fontSize: 26, fontWeight: "900", color: COLORS.ink, marginTop: 8 },
  row: { backgroundColor: "#fff", borderRadius: 16, padding: 16 },
  text: { color: COLORS.ink, fontWeight: "600", fontSize: 16 }
});
