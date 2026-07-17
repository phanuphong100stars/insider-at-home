export type Role = "master" | "insider" | "commoner";

export type Player = {
  id: string;
  name: string;
};

export type Assignment = {
  player: Player;
  role: Role;
  /** null = commoner (ไม่เห็นคำลับ) */
  word: string | null;
};

export type MasterMode = "random" | "manual";
export type WordMode = "random" | "manual";

export type GameConfig = {
  players: Player[];
  insiderCount: number;
  masterMode: MasterMode;
  masterId: string | null;
  wordMode: WordMode;
  customWord: string;
};

export type GameSession = {
  assignments: Assignment[];
  word: string;
};

export type ThemeMode = "light" | "dark";

export type Settings = {
  animations: boolean;
  sound: boolean;
  haptics: boolean;
  theme: ThemeMode;
};

export type WordData = {
  categories: Record<string, string[]>;
};

export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 20;
