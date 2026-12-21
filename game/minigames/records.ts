// Best score and stars per game and level, saved apart from the main game save.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { GameId, Level } from "./catalog";

export interface Best {
  score: number;
  stars: number;
}
export type Records = Record<string, Best>;
const KEY = "virtual-cat-minigames";
export const recordKey = (id: GameId, level: Level) => `${id}:${level}`;

export async function loadRecords(): Promise<Records> {
  try {
    const json = await AsyncStorage.getItem(KEY);
    const data = json ? JSON.parse(json) : {};
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

export async function saveRecord(id: GameId, level: Level, score: number, stars: number) {
  const all = await loadRecords();
  const k = recordKey(id, level);
  const old = all[k];
  all[k] = { score: Math.max(score, old?.score ?? 0), stars: Math.max(stars, old?.stars ?? 0) };
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // best effort
  }
}
