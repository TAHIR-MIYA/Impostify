import { router } from "expo-router";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/theme";

export default function OnlineScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Pressable onPress={() => router.back()} style={styles.back}><Ionicons name="arrow-back" size={22} color={COLORS.ink}/></Pressable>
        <Ionicons name="globe" size={42} color={COLORS.green}/>
        <Text style={styles.title}>Play online</Text>
        <Text style={styles.copy}>Online rooms will be added after the local game is working. The online version will use private room codes and server-secured roles.</Text>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: 24, flex: 1 },
  back: { width: 44, height: 44, borderRadius: 14, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", marginBottom: 45 },
  title: { fontSize: 34, fontWeight: "900", color: COLORS.ink, marginTop: 15 },
  copy: { fontSize: 15, lineHeight: 24, color: COLORS.muted, marginTop: 12 }
});
