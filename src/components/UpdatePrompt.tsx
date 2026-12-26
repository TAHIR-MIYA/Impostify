import { useEffect, useState } from "react";
import * as Updates from "expo-updates";
import { AppState, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "@/theme";

export function UpdatePrompt() {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Updates are disabled in Expo Go, development builds and on unconfigured apps.
    if (__DEV__ || !Updates.isEnabled) return;
    const check = () => Updates.checkForUpdateAsync()
      .then(result => { if (result.isAvailable) setVisible(true); })
      .catch(() => {});
    check();
    const sub = AppState.addEventListener("change", state => { if (state === "active") check(); });
    return () => sub.remove();
  }, []);

  const install = async () => {
    setBusy(true); setError("");
    try {
      await Updates.fetchUpdateAsync();
      await Updates.reloadAsync();
    } catch {
      setError("Download failed. Check your internet and try again.");
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
      <View style={s.shade}>
        <View style={s.card}>
          <Text style={s.title}>Update available 🎉</Text>
          <Text style={s.text}>A new version of Impostify is ready. The app restarts after downloading, so finish your round first.</Text>
          {!!error && <Text style={s.error}>{error}</Text>}
          <Pressable style={s.button} disabled={busy} onPress={install}><Text style={s.label}>{busy ? "Downloading…" : "Update now"}</Text></Pressable>
          {!busy && <Pressable onPress={() => setVisible(false)}><Text style={s.text}>Later</Text></Pressable>}
        </View>
      </View>
    </Modal>
  );
}
const s = StyleSheet.create({
  shade: { flex: 1, backgroundColor: "#0009", alignItems: "center", justifyContent: "center", padding: 24 },
  card: { width: "100%", maxWidth: 360, backgroundColor: "#262044", borderRadius: 26, padding: 24, gap: 14 },
  title: { fontSize: 24, fontWeight: "900", color: COLORS.ink, textAlign: "center" },
  text: { color: COLORS.ink, textAlign: "center" },
  error: { color: "#FF7AA2", textAlign: "center", fontWeight: "700" },
  button: { backgroundColor: COLORS.purple, borderRadius: 18, padding: 16, alignItems: "center" },
  label: { color: "#fff", fontWeight: "900", fontSize: 16 }
});
