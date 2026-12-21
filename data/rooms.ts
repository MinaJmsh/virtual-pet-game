import { RoomId } from "@/game/types";

// Kept so RoomBackground still compiles: no room has a tappable object any more.
// Games and sleeping now live on the bottom bar of the playroom and the bedroom.
export type RoomAction = "lamp" | "games";
// Rooms where furniture is placed freely on a grid.
export const FREE_PLACEMENT_ROOMS: RoomId[] = [
  "bedroom",
  "kitchen",
  "bathroom",
  "playroom",
];
export const MAX_FURNITURE = 10;

export interface RoomObject {
  id: string;
  icon: string; // icon (see components/cozy/Illustration.tsx)
  altIcon?: string; // shown when the room is dark
  label?: string; // accessibility
  x: number; // % of room width
  y: number; // % of room height
  size: number;
  action?: RoomAction;
}

export const ROOM_ORDER: RoomId[] = [
  "kitchen",
  "playroom",
  "bathroom",
  "bedroom",
];

// Where decorations the player places appear (% of room width/height).
export const PLACE_SLOTS: [number, number][] = [
  [3, 36],
  [3, 52],
  [84, 52],
  [84, 36],
];
export const MAX_PLACED = PLACE_SLOTS.length;

export const ROOMS: Record<RoomId, { name: string; objects: RoomObject[] }> = {
  kitchen: {
    name: "Kitchen",
    objects: [],
  },
  playroom: { name: "Playroom", objects: [] },
  bathroom: {
    name: "Bathroom",
    objects: [],
  },
  bedroom: { name: "Bedroom", objects: [] },
};
