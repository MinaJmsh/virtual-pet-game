// Kitty Jar rules and physics. All distances are in "jar widths" (the jar is 1 wide).
import { SkinId } from "@/game/types";

export interface Kind {
  skin: SkinId; // which cat is inside the ball
  r: number;
  color: string;
  points: number; // scored when this ball is made
}

export const KINDS: Kind[] = [
  { skin: "orange", r: 0.05, color: "#FFD3A8", points: 0 },
  { skin: "gray", r: 0.064, color: "#CBD6EE", points: 2 },
  { skin: "calico", r: 0.079, color: "#FFC4CB", points: 4 },
  { skin: "butter", r: 0.096, color: "#FFEDAA", points: 7 },
  { skin: "siamese", r: 0.114, color: "#BFE3E8", points: 11 },
  { skin: "tabby", r: 0.135, color: "#D9CBF0", points: 16 },
  { skin: "cocoa", r: 0.158, color: "#F5C3AE", points: 22 },
  { skin: "moon", r: 0.187, color: "#CDE8B5", points: 29 },
  { skin: "cinnamon", r: 0.22, color: "#FFB3C1", points: 37 },
];
export const LAST_BONUS = 60; // two watermelons pop

export interface Fruit {
  id: number;
  kind: number;
  x: number;
  y: number; // from the top of the jar, downwards
  px: number; // previous position, which gives the speed
  py: number;
  age: number;
  // only for looks
  hit: number; // 0..1, how squashed by the last bump
  tilt: number; // radians, wobbles as the ball rolls
  merged: boolean; // born from a merge, so it pops in
}

export interface Merge {
  x: number;
  y: number;
  kind: number;
  points: number;
}

const GRAVITY = 3.2;
const STEP = 1 / 240; // fixed time step: same smooth motion on every phone
const MAX_STEP = 0.012; // speed limit per step, so balls never jump through each other
const BOUNCE_WALL = 0.38;
const BOUNCE_BALL = 0.22;
const MIN_BOUNCE = 0.0013; // slower bumps don't bounce, so piles can rest

export const newFruit = (id: number, kind: number, x: number, y: number, merged = false): Fruit => ({
  id, kind, x, y, px: x, py: y, age: 0, hit: 0, tilt: 0, merged,
});

/** Runs one fixed step. Returns the new list and the merges that happened. */
function tick(list: Fruit[], height: number, nextId: () => number, merges: Merge[]) {
  let balls = list;
  const limit = (v: number) => Math.max(-MAX_STEP, Math.min(MAX_STEP, v));
  const bump = (f: Fruit, speed: number) => {
    f.hit = Math.max(f.hit, Math.min(1, speed * 130));
  };

  for (const f of balls) {
    const vx = limit((f.x - f.px) * 0.998);
    const vy = limit((f.y - f.py) * 0.998);
    f.px = f.x;
    f.py = f.y;
    f.x += vx;
    f.y += vy + GRAVITY * STEP * STEP;
    f.age += STEP;
    f.hit *= 0.975;
    f.tilt = Math.max(-0.5, Math.min(0.5, (f.tilt + (vx / KINDS[f.kind].r) * 0.5) * 0.992));
  }

  const gone = new Set<number>();
  const born: Fruit[] = [];
  for (let i = 0; i < balls.length; i++) {
    const a = balls[i];
    for (let j = i + 1; j < balls.length; j++) {
      const b = balls[j];
      if (gone.has(a.id)) break;
      if (gone.has(b.id)) continue;
      const ra = KINDS[a.kind].r;
      const rb = KINDS[b.kind].r;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d >= ra + rb) continue;
      if (a.kind === b.kind) {
        gone.add(a.id);
        gone.add(b.id);
        const x = (a.x + b.x) / 2;
        const y = (a.y + b.y) / 2;
        const kind = a.kind + 1;
        if (kind < KINDS.length) {
          const next = newFruit(nextId(), kind, x, y, true);
          next.py += 0.003; // a little hop
          born.push(next);
          merges.push({ x, y, kind, points: KINDS[kind].points });
        } else {
          merges.push({ x, y, kind: a.kind, points: LAST_BONUS });
        }
        continue;
      }
      const nx = d > 0 ? dx / d : 1;
      const ny = d > 0 ? dy / d : 0;
      const share = (rb * rb) / (ra * ra + rb * rb); // small balls get pushed more
      // how fast they are closing in (negative = towards each other)
      const vn = (b.x - b.px - (a.x - a.px)) * nx + (b.y - b.py - (a.y - a.py)) * ny;
      const overlap = (ra + rb - d) * 0.6;
      a.x -= nx * overlap * share;
      a.y -= ny * overlap * share;
      b.x += nx * overlap * (1 - share);
      b.y += ny * overlap * (1 - share);
      // move the previous positions too, so pushing apart doesn't add jitter
      a.px -= nx * overlap * share * 0.8;
      a.py -= ny * overlap * share * 0.8;
      b.px += nx * overlap * (1 - share) * 0.8;
      b.py += ny * overlap * (1 - share) * 0.8;
      if (vn < 0) {
        const bounce = vn < -MIN_BOUNCE ? BOUNCE_BALL : 0;
        const push = -(1 + bounce) * vn;
        a.px += nx * push * share;
        a.py += ny * push * share;
        b.px -= nx * push * (1 - share);
        b.py -= ny * push * (1 - share);
        if (bounce) {
          bump(a, -vn);
          bump(b, -vn);
        }
      }
    }
  }
  if (gone.size) balls = [...balls.filter((f) => !gone.has(f.id)), ...born];

  for (const f of balls) {
    const r = KINDS[f.kind].r;
    if (f.x < r || f.x > 1 - r) {
      const vx = f.x - f.px;
      f.x = Math.max(r, Math.min(1 - r, f.x));
      const bounce = Math.abs(vx) > MIN_BOUNCE ? BOUNCE_WALL : 0;
      f.px = f.x + vx * bounce;
    }
    if (f.y > height - r) {
      const vy = f.y - f.py;
      f.y = height - r;
      const bounce = vy > MIN_BOUNCE ? BOUNCE_WALL : 0;
      f.py = f.y + vy * bounce;
      f.px += (f.x - f.px) * 0.03; // floor friction
      if (bounce) bump(f, vy);
    }
  }
  return balls;
}

/** Moves everything forward. `clock` keeps the left-over time between frames. */
export function stepFruit(list: Fruit[], dt: number, height: number, nextId: () => number, clock: { left: number }) {
  let fruit = list;
  const merges: Merge[] = [];
  clock.left += dt;
  while (clock.left >= STEP) {
    clock.left -= STEP;
    fruit = tick(fruit, height, nextId, merges);
  }
  return { fruit, merges };
}
