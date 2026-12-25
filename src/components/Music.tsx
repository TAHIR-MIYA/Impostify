import { useEffect } from "react";
import { createAudioPlayer } from "expo-audio";
import { AppState, Platform } from "react-native";
import { useGame } from "@/store/useGame";

export function Music() {
  const music = useGame(s => s.music);
  const volume = useGame(s => s.volume);

  useEffect(() => {
    if (!music) return;
    const player = createAudioPlayer(require("../../assets/sounds/music.wav"));
    player.loop = true;
    player.volume = volume * 0.35;
    player.play();
    const sub = AppState.addEventListener("change", state => (state === "active" ? player.play() : player.pause()));
    // Browsers block sound until the first tap or click.
    const start = () => player.play();
    if (Platform.OS === "web") document.addEventListener("pointerdown", start, { once: true });
    return () => {
      sub.remove();
      if (Platform.OS === "web") document.removeEventListener("pointerdown", start);
      player.remove();
    };
  }, [music, volume]);

  return null;
}
