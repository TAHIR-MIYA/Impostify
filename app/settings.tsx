import { router } from "expo-router";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/theme";

export default function SettingsScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Pressable onPress={() => router.back()} style={styles.back}><Ionicons name="arrow-back" size={22} color={COLORS.ink}/></Pressable>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.copy}>Audio, language, vibration and accessibility preferences will be added as the game develops.</Text>
        <View style={styles.ruleCard}>
          <Text style={styles.ruleTitle}>Current game rules</Text>
          <Text style={styles.rule}>• Imposter wins by surviving OR guessing the word after being caught.</Text>
          <Text style={styles.rule}>• Imposters receive a vague hint.</Text>
          <Text style={styles.rule}>• The normal team must eliminate ALL imposters to win.</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: 24, flex: 1 },
  back: { width: 44, height: 44, borderRadius: 14, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", marginBottom: 35 },
  title: { color: COLORS.ink, fontSize: 36, fontWeight: "900" },
  copy: { color: COLORS.muted, fontSize: 14, lineHeight: 22, marginTop: 10 },
  ruleCard: { backgroundColor: "#fff", borderRadius: 18, padding: 18, marginTop: 25, gap: 12 },
  ruleTitle: { color: COLORS.ink, fontWeight: "900", fontSize: 16, marginBottom: 3 },
  rule: { color: COLORS.muted, fontSize: 13, lineHeight: 20 }
});
