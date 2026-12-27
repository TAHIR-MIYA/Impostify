import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { COLORS } from "@/theme";

const SECTIONS = [
  ["🎯 The idea", "Everyone gets the same secret word except the imposter. The imposter sees the category and a vague hint, and has to blend in."],
  ["1. Set up", "Add 3 to 15 players, pick categories, difficulty and the number of imposters. Online, one person creates a room and others join with the code or invite link."],
  ["2. See your role", "On one phone, pass it around. Press and hold to see your card, let go to hide it. Don’t let others peek."],
  ["3. Give clues", "Take turns saying one clue about the word. Too vague looks suspicious. Too clear helps the imposter."],
  ["4. Vote", "Vote for who you think the imposter is. You can’t vote for yourself. A tie means a revote. If it stays tied, a tied imposter escapes."],
  ["5. Last guess", "If every imposter is caught, they get one shared guess at the word. A correct guess wins it for them."],
  ["⭐ Points", "+2 for voting for an imposter. +3 to each imposter for escaping or guessing the word."],
  ["🥸 Undercover mode", "The imposter gets a similar word instead of a hint, and nobody is told who it is, not even the imposter. Listen for clues that don’t quite fit."],
  ["👑 Game night", "Set a target of 10, 15 or 20 points, or play with no limit. When someone reaches the target, or you end the night, awards are shown: top score, best liar, sharpest detective and most suspected."]
];

export default function HowToPlay() {
  return (
    <Screen title="How to play" tone="blue">
      <ScrollView contentContainerStyle={s.page}>
        {SECTIONS.map(([title, text]) => (
          <View key={title} style={s.card}>
            <Text style={s.title}>{title}</Text>
            <Text style={s.text}>{text}</Text>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  page: { padding: 18, gap: 12 },
  card: { backgroundColor: "#262044", borderRadius: 20, padding: 16, gap: 6 },
  title: { color: COLORS.ink, fontSize: 18, fontWeight: "900" },
  text: { color: COLORS.ink, fontSize: 16, lineHeight: 24 }
});
