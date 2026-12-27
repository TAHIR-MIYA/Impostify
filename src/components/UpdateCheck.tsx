import { useState } from "react";
import * as Updates from "expo-updates";
import { Linking, Platform, Pressable, StyleSheet, Text } from "react-native";

const LATEST = "https://api.github.com/repos/TAHIR-MIYA/Impostify/releases/latest";
const PAGE = "https://impostify-rust.vercel.app/download.html";

// "v1.1" is newer than "1.0.0"; "v1.0" is the same as "1.0.0".
function isNewer(tag: string, current: string) {
  const a = tag.replace(/^v/i, "").split("."), b = current.split(".");
  for (let i = 0; i < 3; i++) {
    const diff = (Number(a[i]) || 0) - (Number(b[i]) || 0);
    if (diff) return diff > 0;
  }
  return false;
}

export function UpdateCheck() {
  const [label, setLabel] = useState("🔄 Check for update");
  const [action, setAction] = useState<"check" | "install" | "download">("check");
  const [busy, setBusy] = useState(false);

  const press = async () => {
    if (Platform.OS === "web") return window.location.reload();
    if (action === "download") return Linking.openURL(PAGE);
    setBusy(true);
    try {
      if (action === "install") {
        setLabel("Downloading…");
        await Updates.fetchUpdateAsync();
        await Updates.reloadAsync();
        return;
      }
      if (__DEV__ || !Updates.isEnabled) return setLabel("Updates work only in the installed app");
      setLabel("Checking…");
      // A newer APK comes first, because it can contain native changes.
      const res = await fetch(LATEST);
      if (!res.ok) throw new Error("release check failed");
      const { tag_name } = await res.json();
      if (isNewer(tag_name, Updates.runtimeVersion ?? "")) {
        setAction("download");
        return setLabel(`⬇ Version ${tag_name} is out. Download`);
      }
      if ((await Updates.checkForUpdateAsync()).isAvailable) {
        setAction("install");
        return setLabel("✨ Update found. Tap to install");
      }
      setLabel("✅ You’re up to date");
    } catch {
      setLabel("Couldn’t check. Tap to try again");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Pressable style={s.button} onPress={press} disabled={busy}>
      <Text style={s.text}>{Platform.OS === "web" ? "🔄 Reload for the latest version" : label}</Text>
    </Pressable>
  );
}
const s = StyleSheet.create({
  button: { backgroundColor: "#6C3BFF", borderRadius: 16, padding: 16, alignItems: "center" },
  text: { color: "#fff", fontWeight: "800", fontSize: 16 }
});
