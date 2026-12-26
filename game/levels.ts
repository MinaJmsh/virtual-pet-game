// XP, levels and what each level unlocks. Change the numbers here to rebalance.
import { SKINS } from "@/data/catSprites";
import { SHOP_ITEMS } from "@/data/items";
import { INGREDIENTS } from "@/data/recipes";

export const MAX_LEVEL = 10;

export const XP_FEED = 8;
export const XP_BATH = 10; // only when the cat really needed it
// Mini games give a third as much XP as coins (see claimReward).

/** XP needed to go from `level` to the next one: 30, 50, 70 ... (990 in total to reach level 10). */
export const xpToNext = (level: number) => 30 + (level - 1) * 20;

export function levelInfo(xp: number) {
  let level = 1;
  let rest = xp;
  while (level < MAX_LEVEL && rest >= xpToNext(level)) {
    rest -= xpToNext(level);
    level += 1;
  }
  const need = xpToNext(level);
  const max = level === MAX_LEVEL;
  return { level, into: max ? need : rest, need, progress: max ? 1 : rest / need };
}

const SKIN_LEVEL: Record<string, number> = {
  orange: 1,
  gray: 2,
  calico: 3,
  tabby: 4,
  smoky: 4,
  spotty: 5,
  butter: 5,
  cloud: 6,
  moon: 7,
  cocoa: 8,
  cinnamon: 9,
  siamese: 10,
};

// Anything not listed here is available from level 1.
const INGREDIENT_LEVEL: Record<string, number> = {
  milk: 2,
  scallion: 2,
  sugar: 2,
  pork: 3,
  oil: 3,
  soy_sauce: 3,
  corn: 4,
  tomato: 4,
  chili: 5,
  vinegar: 5,
  strawberry: 6,
  mango: 6,
};

// Furniture: in every room the cheapest pieces come first, spread evenly over levels 1-8.
const FURNITURE_LEVEL: Record<string, number> = {};
new Set(SHOP_ITEMS.map((i) => i.room)).forEach((room) => {
  const list = SHOP_ITEMS.filter((i) => i.room === room).sort((a, b) => a.price - b.price);
  list.forEach((item, i) => {
    FURNITURE_LEVEL[item.id] = 1 + Math.floor((i * 8) / list.length);
  });
});

/** The level needed to buy something from the shop. */
export const unlockLevel = (id: string) =>
  SKIN_LEVEL[id] ?? INGREDIENT_LEVEL[id] ?? FURNITURE_LEVEL[id] ?? 1;

/** How many shop things open up after `from`, up to and including `to`. */
export function countUnlocks(from: number, to: number) {
  const ids = [
    ...SKINS.map((s) => s.id),
    ...SHOP_ITEMS.map((i) => i.id),
    ...Object.values(INGREDIENTS).filter((i) => i.price !== undefined).map((i) => i.id),
  ];
  return ids.filter((id) => unlockLevel(id) > from && unlockLevel(id) <= to).length;
}
