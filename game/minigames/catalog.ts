// The mini games and all their balancing numbers.
export type GameId = "catch" | "stack" | "merge" | "trail" | "memory";
export type Level = 0 | 1 | 2;
export const LEVEL_NAMES = ["Easy", "Normal", "Hard"] as const;
export const COINS_PER_STAR = [6, 9, 13]; // by level
export const PARTICIPATION_COINS = 2;

export interface GameInfo {
  id: GameId;
  name: string;
  icon: string;
  blurb: string; // games menu
  howTo: string; // start popup
  unit: string; // what the score counts
  goals: [number, number, number][]; // [1, 2, 3 stars] for each level
}

export const GAMES: GameInfo[] = [
  {
    id: "catch", name: "Snack Rush", icon: "fa:basket-shopping@coral",
    blurb: "Fill the orders, dodge the chilies.",
    howTo: "Slide the basket. Catch the snack on the order card to build a combo. Other snacks break it, and chilies cost a heart.",
    unit: "points",
    goals: [[150, 350, 600], [200, 450, 750], [250, 500, 850]],
  },
  {
    id: "stack", name: "Pancake Tower", icon: "fa:layer-group@gold",
    blurb: "Stack them straight. How high can you go?",
    howTo: "Tap to drop each pancake. Anything hanging over the edge is cut off. Three perfect drops in a row make it wider again.",
    unit: "floors",
    goals: [[8, 16, 26], [10, 20, 32], [10, 20, 32]],
  },
  {
    id: "merge", name: "Snack Merge", icon: "fa:table-cells-large@coral",
    blurb: "Combine matching snacks into a feast.",
    howTo: "Swipe to slide every tile. Two matching tiles merge into a better snack. Reach the goal before the board is stuck. You get one undo.",
    unit: "points",
    goals: [[400, 800, 1200], [1000, 1800, 2500], [2500, 4000, 5500]],
  },
  {
    id: "trail", name: "Yarn Trail", icon: "fa:route@rose",
    blurb: "Gather fish without tangling your yarn.",
    howTo: "Swipe or use the arrows. Each fish makes the yarn longer and faster. Don't hit the walls, the rocks or your own yarn.",
    unit: "fish",
    goals: [[6, 14, 24], [6, 14, 22], [5, 12, 20]],
  },
  {
    id: "memory", name: "Memory Feast", icon: "fa:clone@coral",
    blurb: "Peek, remember, and match before moves run out.",
    howTo: "Look at the dishes before they flip over. Find every pair within the move limit. Matches in a row and spare moves score extra.",
    unit: "points",
    goals: [[600, 850, 1050], [800, 1150, 1450], [1000, 1450, 1900]],
  },
];

export const getGame = (id: GameId) => GAMES.find((g) => g.id === id)!;
export const starsFor = (info: GameInfo, level: Level, score: number) =>
  info.goals[level].filter((goal) => score >= goal).length;
export const coinsFor = (stars: number, level: Level, score: number) =>
  score <= 0 ? 0 : PARTICIPATION_COINS + Math.round((stars / 3) * COINS_PER_STAR[level]);
