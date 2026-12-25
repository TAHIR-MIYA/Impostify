import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View, Text, StyleSheet, Pressable, ScrollView, useWindowDimensions
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SHADOW } from "@/theme";

function ActionCard({
  icon, title, subtitle, color, onPress
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [
      styles.actionCard, pressed && { opacity: 0.86, transform: [{ scale: 0.985 }] }
    ]}>
      <View style={[styles.actionIcon, { backgroundColor: color }]}>
        <Ionicons name={icon} size={24} color="#fff" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={COLORS.muted} />
    </Pressable>
  );
}

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const compact = width < 390;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <View style={styles.brandMark}>
            <Ionicons name="eye" size={21} color="#fff" />
          </View>
          <Text style={styles.brand}>IMPOSTIFY<Text style={{ color: COLORS.pink }}>.</Text></Text>
          <Pressable style={styles.settingsButton} onPress={() => router.push("/settings")}>
            <Ionicons name="settings-outline" size={21} color={COLORS.ink} />
          </Pressable>
        </View>

        <LinearGradient
          colors={["#7657F6", "#A34FE8", "#F05B9B"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroPill}>
            <View style={styles.liveDot} />
            <Text style={styles.heroPillText}>THE PARTY GAME</Text>
          </View>
          <Text style={[styles.heroTitle, compact && { fontSize: 35 }]}>
            One word.{ "\n" }One imposter.
          </Text>
          <Text style={styles.heroCopy}>
            Can you spot the player who doesn't know the secret?
          </Text>
          <View style={styles.heroBottom}>
            <View style={styles.avatarStack}>
              {["🦊", "🐼", "🐸", "🐯"].map((a, i) => (
                <View key={a} style={[styles.miniAvatar, { marginLeft: i === 0 ? 0 : -9, zIndex: 5 - i }]}>
                  <Text style={{ fontSize: 20 }}>{a}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.heroFootnote}>3–15 PLAYERS</Text>
          </View>
          <View style={styles.heroDecorOne} />
          <View style={styles.heroDecorTwo} />
        </LinearGradient>

        <Pressable onPress={() => router.push("/setup")} style={({ pressed }) => [styles.playButton, pressed && { opacity: 0.9 }]}>
          <LinearGradient colors={["#FFB547", "#FF7A45"]} style={styles.playGradient}>
            <Ionicons name="play" size={23} color="#fff" />
            <Text style={styles.playText}>PLAY NOW</Text>
            <Ionicons name="arrow-forward" size={21} color="#fff" />
          </LinearGradient>
        </Pressable>

        <Text style={styles.sectionLabel}>GET STARTED</Text>
        <View style={styles.actions}>
          <ActionCard
            icon="people"
            title="Local game"
            subtitle="Pass one phone around"
            color="#4F8DF7"
            onPress={() => router.push("/setup")}
          />
          <ActionCard
            icon="globe-outline"
            title="Online game"
            subtitle="Play with friends remotely"
            color="#25B98A"
            onPress={() => router.push("/online")}
          />
          <ActionCard
            icon="book"
            title="How to play"
            subtitle="Learn the rules in a minute"
            color="#F29A38"
            onPress={() => router.push("/how-to-play")}
          />
        </View>

        <View style={styles.footer}>
          <Ionicons name="sparkles" size={15} color={COLORS.purple} />
          <Text style={styles.footerText}>BLUFF • CLUE • VOTE • REVEAL</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 22, paddingTop: 8, paddingBottom: 30, maxWidth: 620, width: "100%", alignSelf: "center" },
  topBar: { height: 54, flexDirection: "row", alignItems: "center", marginBottom: 18 },
  brandMark: { width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.ink, alignItems: "center", justifyContent: "center", marginRight: 10 },
  brand: { fontSize: 19, fontWeight: "900", letterSpacing: 1.1, color: COLORS.ink },
  settingsButton: { marginLeft: "auto", width: 42, height: 42, borderRadius: 14, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", ...SHADOW },
  hero: { borderRadius: 28, padding: 25, minHeight: 265, overflow: "hidden", justifyContent: "space-between", ...SHADOW },
  heroPill: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.2)", paddingHorizontal: 11, paddingVertical: 7, borderRadius: 20 },
  liveDot: { width: 7, height: 7, borderRadius: 5, backgroundColor: "#B9FFCF", marginRight: 7 },
  heroPillText: { color: "#fff", fontSize: 10, fontWeight: "900", letterSpacing: 1.4 },
  heroTitle: { color: "#fff", fontSize: 40, lineHeight: 45, fontWeight: "900", letterSpacing: -1.3, marginTop: 20 },
  heroCopy: { color: "rgba(255,255,255,0.9)", fontSize: 14, lineHeight: 21, maxWidth: 255, marginTop: 8 },
  heroBottom: { flexDirection: "row", alignItems: "center", marginTop: 22 },
  avatarStack: { flexDirection: "row", alignItems: "center" },
  miniAvatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#fff", borderWidth: 2, borderColor: "#A66AE9", alignItems: "center", justifyContent: "center" },
  heroFootnote: { color: "#fff", fontSize: 10, fontWeight: "900", letterSpacing: 1.5, marginLeft: 12 },
  heroDecorOne: { position: "absolute", width: 145, height: 145, borderRadius: 80, borderWidth: 25, borderColor: "rgba(255,255,255,0.10)", right: -40, top: 35 },
  heroDecorTwo: { position: "absolute", width: 80, height: 80, borderRadius: 40, backgroundColor: "rgba(255,255,255,0.08)", right: 72, bottom: -42 },
  playButton: { marginTop: 17, borderRadius: 19, overflow: "hidden", ...SHADOW },
  playGradient: { height: 62, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 13 },
  playText: { color: "#fff", fontSize: 16, fontWeight: "900", letterSpacing: 1.4 },
  sectionLabel: { color: COLORS.muted, fontSize: 11, fontWeight: "900", letterSpacing: 1.6, marginTop: 29, marginBottom: 12 },
  actions: { gap: 10 },
  actionCard: { backgroundColor: "#fff", borderRadius: 18, padding: 14, flexDirection: "row", alignItems: "center", gap: 13, ...SHADOW },
  actionIcon: { width: 45, height: 45, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  actionTitle: { color: COLORS.ink, fontSize: 15, fontWeight: "800" },
  actionSubtitle: { color: COLORS.muted, fontSize: 12, marginTop: 3 },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, marginTop: 27 },
  footerText: { color: COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 1.3 }
});
