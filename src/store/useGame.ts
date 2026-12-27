import { create } from "zustand";
const { createJSONStorage, persist }: typeof import("zustand/middleware") = require("zustand/middleware");
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createRound, Round, Word } from "@/engine/round";
import { WORDS } from "@/data/words";
import type { Night } from "@/engine/awards";
import type { Stats } from "@/engine/stats";
import type { Player } from "@/types/game";

type State = {
  players: Player[]; categoryIds: string[]; imposters: number;
  custom: Word[]; used: string[]; round: Round | null;
  seconds: number; maxRevotes: number; anonymous: boolean; scores: Record<string, number>;
  stats: Stats; cats: { id: string; name: string }[];
  sound: boolean; haptics: boolean; animations: boolean; volume: number;
  difficulty: "all" | "easy" | "medium" | "hard";
  profile: { name: string; avatar: string };
  music: boolean;
  undercover: boolean;
  target: number; night: Night;
  onlineStats: Stats; seenRounds: string[];
  set: (patch: Partial<State>) => void;
  start: () => void;
};

export const useGame = create<State>()(persist((set, get) => ({
  players: [], categoryIds: ["food", "animals"], imposters: 1, custom: [], used: [], round: null,
  seconds: 120, maxRevotes: 1, anonymous: true, scores: {},
  onlineStats: {}, seenRounds: [],
  target: 0, night: {},
  undercover: false,
  music: true,
  profile: { name: "", avatar: "🦊" },
  difficulty: "all",
  sound: true, haptics: true, animations: true, volume: 0.7,
  stats: {}, cats: [{ id: "custom", name: "My words" }],
  set: patch => set(patch),
  start: () => {
    const s = get();
    const round = createRound(s.players.map(p => p.id), [...WORDS, ...s.custom].filter(w => s.difficulty === "all" || (w.difficulty ?? "medium") === s.difficulty), s.categoryIds, s.imposters, s.used, Math.random, s.undercover);
    set({ round, used: [...s.used, round.word.id].slice(-60) });
  }
}), {
  name: "imposter-v1",
  storage: createJSONStorage(() => AsyncStorage),
  partialize: ({ round, ...rest }) => rest
}));
