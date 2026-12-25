export type Player = {
  id: string;
  name: string;
  avatarId: string;
};

export type PlayerRole = "normal" | "imposter";

export type AssignedRole = {
  playerId: string;
  role: PlayerRole;
};

export type Category = {
  id: string;
  name: string;
  emoji: string;
  description: string;
};
