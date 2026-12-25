import { ReactNode } from "react";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "@/theme";

export const GRADIENTS = {
  purple: ["#6C3BFF", "#B44CFF"], pink: ["#FF4F8B", "#FF9F43"], blue: ["#3AA0FF", "#6C3BFF"],
  green: ["#149E78", "#3AA0FF"], orange: ["#FF7A45", "#FF4F8B"]
} as const;

export function Screen({ title, tone = "purple", back = true, children }:
  { title: string; tone?: keyof typeof GRADIENTS; back?: boolean; children: ReactNode }) {
  return (
    <LinearGradient colors={GRADIENTS[tone]} style={s.fill}>
      <SafeAreaView style={s.frame}>
        <View style={s.header}>
          {back && <Pressable accessibilityLabel="Back" style={s.back} onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}><Text style={s.arrow}>‹</Text></Pressable>}
          <Text style={s.title} numberOfLines={1}>{title}</Text>
        </View>
        <View style={s.sheet}>{children}</View>
      </SafeAreaView>
    </LinearGradient>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1 },
  frame: { flex: 1, width: "100%", maxWidth: 680, alignSelf: "center", padding: 12, gap: 12 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48 },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#ffffff33", alignItems: "center", justifyContent: "center" },
  arrow: { color: "#fff", fontSize: 30, fontWeight: "900", marginTop: -4 },
  title: { flex: 1, color: "#fff", fontSize: 28, fontWeight: "900" },
  sheet: { flex: 1, backgroundColor: COLORS.background, borderRadius: 30, overflow: "hidden" }
});
