import { createAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { useGame } from "@/store/useGame";

const FILES = {
  drum: require("../../assets/sounds/drum.wav"),
  tap: require("../../assets/sounds/tap.wav"),
  reveal: require("../../assets/sounds/reveal.wav"),
  win: require("../../assets/sounds/win.wav")
};
const players: Partial<Record<keyof typeof FILES, ReturnType<typeof createAudioPlayer>>> = {};

// Feedback is optional, so a failure here never interrupts the game.
export function fx(name: keyof typeof FILES) {
  const { sound, haptics, volume } = useGame.getState();
  try {
    if (sound) {
      const player = (players[name] ??= createAudioPlayer(FILES[name]));
      player.volume = volume;
      player.seekTo(0).catch(() => {});
      player.play();
    }
    if (haptics && Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  } catch {}
}
