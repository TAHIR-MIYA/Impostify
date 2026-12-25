import { router } from "expo-router";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/theme";

const steps = [
  ["1", "Get your secret role", "Everyone sees the same secret word except the imposters, who receive a vague hint."],
  ["2", "Give clues", "Take turns giving clues without saying the secret word out loud."],
  ["3", "Discuss and vote", "Talk it out, then vote for the players you think are imposters."],
  ["4", "Reveal the result", "Normal players win when every imposter is eliminated. An imposter can still win by guessing the word after being caught."]
];

export default function HowToPlayScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Pressable onPress={() => router.back()} style={styles.back}><Ionicons name="arrow-back" size={22} color={COLORS.ink}/></Pressable>
        <Text style={styles.title}>How to play</Text>
        <Text style={styles.copy}>A little bluffing goes a long way.</Text>
        {steps.map(([number, title, body]) => (
          <View key={number} style={styles.step}>
            <View style={styles.number}><Text style={styles.numberText}>{number}</Text></View>
            <View style={{ flex: 1 }}><Text style={styles.stepTitle}>{title}</Text><Text style={styles.stepCopy}>{body}</Text></View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: 24, gap: 18 },
  back: { width: 44, height: 44, borderRadius: 14, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", marginBottom: 15 },
  title: { color: COLORS.ink, fontSize: 36, fontWeight: "900" },
  copy: { color: COLORS.muted, fontSize: 15, marginTop: -10, marginBottom: 8 },
  step: { flexDirection: "row", gap: 14, backgroundColor: "#fff", borderRadius: 18, padding: 16 },
  number: { width: 36, height: 36, borderRadius: 13, backgroundColor: "#EEE9FF", alignItems: "center", justifyContent: "center" },
  numberText: { color: COLORS.purple, fontWeight: "900", fontSize: 16 },
  stepTitle: { color: COLORS.ink, fontWeight: "900", fontSize: 15 },
  stepCopy: { color: COLORS.muted, fontSize: 13, lineHeight: 20, marginTop: 5 }
});
