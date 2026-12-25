import { create } from "zustand";
const { createJSONStorage, persist }: typeof import("zustand/middleware") = require("zustand/middleware");
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createRound, Round, Word } from "@/engine/round";
import { WORDS } from "@/data/words";
import type { Stats } from "@/engine/stats";
import type { Player } from "@/types/game";

type State = {
  players: Player[]; categoryIds: string[]; imposters: number;
  custom: Word[]; used: string[]; round: Round | null;
  seconds: number; maxRevotes: number; anonymous: boolean; scores: Record<string, number>;
  stats: Stats; cats: { id: string; name: string }[];
  set: (patch: Partial<State>) => void;
  start: () => void;
};

export const useGame = create<State>()(persist((set, get) => ({
  players: [], categoryIds: ["food", "animals"], imposters: 1, custom: [], used: [], round: null,
  seconds: 120, maxRevotes: 1, anonymous: true, scores: {},
  stats: {}, cats: [{ id: "custom", name: "My words" }],
  set: patch => set(patch),
  start: () => {
    const s = get();
    const round = createRound(s.players.map(p => p.id), [...WORDS, ...s.custom], s.categoryIds, s.imposters, s.used);
    set({ round, used: [...s.used, round.word.id].slice(-60) });
  }
}), {
  name: "imposter-v1",
  storage: createJSONStorage(() => AsyncStorage),
  partialize: ({ round, ...rest }) => rest
}));
