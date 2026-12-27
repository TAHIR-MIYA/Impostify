import { useEffect, useRef } from "react";
import { createAudioPlayer } from "expo-audio";
import { AppState, Platform } from "react-native";
import { useGame } from "@/store/useGame";

export function Music() {
  const music = useGame(s => s.music);
  const volume = useGame(s => s.volume);
  const ref = useRef<ReturnType<typeof createAudioPlayer> | null>(null);

  // One player only: it is created when music is switched on, not on volume changes.
  useEffect(() => {
    if (!music) return;
    const player = createAudioPlayer(require("../../assets/sounds/music.wav"));
    ref.current = player;
    player.loop = true;
    player.volume = useGame.getState().volume * 0.35;
    player.play();
    const sub = AppState.addEventListener("change", state => (state === "active" ? player.play() : player.pause()));
    // Browsers block sound until the first tap or click.
    const start = () => player.play();
    if (Platform.OS === "web") document.addEventListener("pointerdown", start, { once: true });
    return () => {
      sub.remove();
      if (Platform.OS === "web") document.removeEventListener("pointerdown", start);
      // remove() alone can leave the sound playing, so stop it first.
      player.pause();
      player.remove();
      ref.current = null;
    };
  }, [music]);

  useEffect(() => {
    if (ref.current) ref.current.volume = volume * 0.35;
  }, [volume]);

  return null;
}
