export const GAME_RULES = {
  imposterWinCondition: "survive_or_guess",
  imposterHint: "vague_hint",
  normalTeamWinCondition: "eliminate_all_imposters"
} as const;

export type ImposterWinCondition = typeof GAME_RULES.imposterWinCondition;
export type ImposterHintMode = typeof GAME_RULES.imposterHint;
export type NormalTeamWinCondition = typeof GAME_RULES.normalTeamWinCondition;
