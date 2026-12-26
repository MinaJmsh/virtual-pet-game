export type NeedKey = "hunger" | "energy" | "hygiene" | "happiness";
export type Needs = Record<NeedKey, number>;
export type LifeStage = "kitten" | "young" | "adult";
export type RoomId = "kitchen" | "playroom" | "bathroom" | "bedroom";
export type ItemCategory = "furniture" | "decor";
export type SkinId = "orange" | "gray" | "calico" | "tabby" | "cocoa" | "smoky" | "spotty" | "butter" | "siamese" | "moon" | "cinnamon" | "cloud";
export interface PlacedItem {
  id: string;
  col: number; // grid column
  row: number; // grid row
}
export interface CatState {
  name: string;
  lifeStage: LifeStage;
  needs: Needs;
  sleepingUntil: number | null;
  growthProgress: number;
}

export interface Daily {
  giftDay: string; // date of the last gift
  streak: number;
  day: string; // the date the wish progress belongs to
  progress: Record<string, number>;
  claimed: string[];
}

export interface GameState {
  daily: Daily;
  saveVersion: number;
  lastUpdated: number;
  coins: number;
  xp: number;
  cat: CatState;
  ingredients: Record<string, number>;
  meals: Record<string, number>; // cooked dishes on the kitchen shelf, by recipe id
  ownedItems: string[];
  skin: SkinId; // the look the cat is using
  ownedSkins: SkinId[];
  placed: Partial<Record<RoomId, string[]>>; // decorations placed per room
  selectedRoom: RoomId;
  lastPetAt: number;
  layout: Partial<Record<RoomId, PlacedItem[]>>; // free-placement furniture per room
}

export interface ActionResult {
  state: GameState;
  ok: boolean;
  coins: number;
  message: string;
}
