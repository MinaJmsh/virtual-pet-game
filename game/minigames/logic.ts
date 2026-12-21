// Pure rules shared by the mini games (no React).
export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
export const randInt = (n: number) => Math.floor(Math.random() * n);

export function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Snack Merge ----------
export type Dir = "up" | "down" | "left" | "right";
export const SIDE = 4;

function slideLine(line: number[]) {
  const nums = line.filter(Boolean);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] === nums[i + 1]) {
      out.push(nums[i] * 2);
      gained += nums[i] * 2;
      i++;
    } else out.push(nums[i]);
  }
  while (out.length < line.length) out.push(0);
  return { out, gained };
}

export function slide(board: number[], dir: Dir) {
  const next = [...board];
  let gained = 0;
  for (let l = 0; l < SIDE; l++) {
    const idx = Array.from({ length: SIDE }, (_, i) => {
      const k = dir === "left" || dir === "up" ? i : SIDE - 1 - i;
      return dir === "left" || dir === "right" ? l * SIDE + k : k * SIDE + l;
    });
    const res = slideLine(idx.map((i) => board[i]));
    idx.forEach((i, n) => (next[i] = res.out[n]));
    gained += res.gained;
  }
  return { board: next, gained, moved: next.some((v, i) => v !== board[i]) };
}

export interface Tile {
  id: number;
  v: number;
  pos: number; // cell index on the board
  born?: "spawn" | "merge";
  gone?: boolean; // slid into a merge: drawn until the next move, then dropped
}

export const toBoard = (tiles: Tile[]) => {
  const board = Array<number>(SIDE * SIDE).fill(0);
  tiles.forEach((t) => !t.gone && (board[t.pos] = t.v));
  return board;
};

export function spawnTile(tiles: Tile[], id: number, fourChance: number): Tile[] {
  const board = toBoard(tiles);
  const empty = board.flatMap((v, i) => (v ? [] : [i]));
  if (!empty.length) return tiles;
  return [...tiles, { id, v: Math.random() < fourChance ? 4 : 2, pos: empty[randInt(empty.length)], born: "spawn" }];
}

/** Same rules as `slide`, but says where every tile goes. New merged tiles take ids from `nextId`. */
export function slideTiles(tiles: Tile[], dir: Dir, nextId: number) {
  const live = tiles.filter((t) => !t.gone);
  const out: Tile[] = [];
  let gained = 0;
  let moved = false;
  for (let l = 0; l < SIDE; l++) {
    const cells = Array.from({ length: SIDE }, (_, i) => {
      const k = dir === "left" || dir === "up" ? i : SIDE - 1 - i;
      return dir === "left" || dir === "right" ? l * SIDE + k : k * SIDE + l;
    });
    const line = cells.flatMap((c) => live.filter((t) => t.pos === c));
    let slot = 0;
    for (let i = 0; i < line.length; i++, slot++) {
      const a = line[i];
      const b = line[i + 1];
      const pos = cells[slot];
      if (b && a.v === b.v) {
        out.push({ ...a, pos, born: undefined, gone: true }, { ...b, pos, born: undefined, gone: true });
        out.push({ id: nextId++, v: a.v * 2, pos, born: "merge" });
        gained += a.v * 2;
        moved = true;
        i++;
      } else {
        out.push({ ...a, pos, born: undefined });
        if (pos !== a.pos) moved = true;
      }
    }
  }
  return { tiles: out, gained, moved, nextId };
}

export const canMove = (board: number[]) =>
  (["up", "down", "left", "right"] as Dir[]).some((d) => slide(board, d).moved);

// ---------- Pancake Tower ----------
export interface Slab {
  x: number; // left edge, 0..1 of the area
  w: number;
}

/** Drops `top` onto `below`. Returns null on a complete miss. */
export function dropSlab(below: Slab, top: Slab, tolerance: number) {
  if (Math.abs(top.x - below.x) <= tolerance)
    return { slab: { x: below.x, w: below.w }, perfect: true };
  const left = Math.max(below.x, top.x);
  const right = Math.min(below.x + below.w, top.x + top.w);
  if (right - left <= 0.01) return null;
  return { slab: { x: left, w: right - left }, perfect: false };
}
