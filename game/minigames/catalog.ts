// The mini games and all their balancing numbers.
export type GameId = "catch" | "stack" | "merge" | "trail" | "memory" | "fruit";
export type Level = 0 | 1 | 2;
export const LEVEL_NAMES = ["Easy", "Normal", "Hard"] as const;
export const COINS_PER_STAR = [18, 30, 45]; // by level: what 3 stars add
export const PARTICIPATION_COINS = 5;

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
    id: "fruit",
    name: "Kitty Jar",
    icon: "fa:paw@rose",
    blurb: "Drop kitty balls and merge twins into bigger ones.",
    howTo:
      "Slide to aim and lift your finger to drop. Two of the same cat merge into a bigger one. Don't let the jar fill past the dotted line.",
    unit: "points",
    goals: [
      [600, 1300, 2400],
      [500, 1100, 2000],
      [350, 800, 1400],
    ],
  },
  {
    id: "catch",
    name: "Snack Rush",
    icon: "fa:basket-shopping@gold",
    blurb: "Feed your cat. Every missed snack costs a heart.",
    howTo:
      "Slide to move your cat under the falling snacks. Catching snacks in a row builds a combo. Missing a snack costs a heart, and so does catching a chili. The game ends when the hearts run out.",
    unit: "points",
    goals: [
      [300, 900, 1800],
      [400, 1100, 2200],
      [500, 1300, 2600],
    ],
  },
  {
    id: "stack",
    name: "Pancake Tower",
    icon: "fa:layer-group@gold",
    blurb: "Stack them straight. How high can you go?",
    howTo:
      "Tap to drop each pancake. Anything hanging over the edge is cut off. Three perfect drops in a row make it wider again.",
    unit: "floors",
    goals: [
      [8, 16, 26],
      [10, 20, 32],
      [10, 20, 32],
    ],
  },
  {
    id: "merge",
    name: "Snack Merge",
    icon: "fa:table-cells-large@gold",
    blurb: "Combine matching snacks. Play until the board is full.",
    howTo:
      "Swipe to slide every tile. Two matching tiles merge into a better snack. The game goes on until the board is full and nothing can move. You get one undo.",
    unit: "points",
    goals: [
      [600, 1600, 3200],
      [800, 2000, 4000],
      [1000, 2500, 5000],
    ],
  },
  // {
  //   id: "trail", name: "Yarn Trail", icon: "fa:route@rose",
  //   blurb: "Wriggle around and eat fish without tangling.",
  //   howTo: "Swipe anywhere, up, down, left or right, to steer the worm. Each fish makes it longer and faster. Do not hit the walls, the rocks or your own tail.",
  //   unit: "fish",
  //   goals: [[6, 14, 24], [6, 14, 22], [5, 12, 20]],
  // },
  {
    id: "memory",
    name: "Memory Feast",
    icon: "fa:clone@gold",
    blurb: "Match every dish before the time runs out.",
    howTo:
      "Look at the dishes before they flip over, then find every pair before the time bar runs out. Matches in a row and spare seconds score extra.",
    unit: "points",
    goals: [
      [600, 1000, 1500],
      [800, 1300, 1900],
      [1000, 1600, 2300],
    ],
  },
];

export const getGame = (id: GameId) => GAMES.find((g) => g.id === id)!;
export const starsFor = (info: GameInfo, level: Level, score: number) =>
  info.goals[level].filter((goal) => score >= goal).length;
export const coinsFor = (stars: number, level: Level, score: number) =>
  score <= 0
    ? 0
    : PARTICIPATION_COINS + Math.round((stars / 3) * COINS_PER_STAR[level]);
