import { playSfx } from "@/audio/sound";
import { Illustration } from "@/components/cozy/Illustration";
import { SketchBorder } from "@/components/cozy/SketchBorder";
import { FISH_ICON } from "@/data/currencyIcons";
import { Dir, randInt } from "@/game/minigames/logic";
import { colors, radii } from "@/theme/tokens";
import React, { useRef } from "react";
import { StyleSheet, View } from "react-native";
import { Pop } from "./anim";
import { CatHead } from "./CatArt";
import { BoardProps } from "./GameShell";
import { useArea, useLoop, useSwipe } from "./hooks";

const COLS = 11;
const ROWS = 13;
const STEP_S = [0.27, 0.21, 0.17];
const VEC: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
type P = [number, number];
const same = (a: P, b: P) => a[0] === b[0] && a[1] === b[1];
const START: P[] = [[4, 6], [3, 6], [2, 6], [1, 6]];

// Rocks stay clear of the starting row.
const ROCKS: P[][] = [
  [],
  [[2, 2], [8, 2], [2, 10], [8, 10]],
  [[2, 2], [3, 2], [7, 2], [8, 2], [5, 4], [2, 10], [3, 10], [7, 10], [8, 10], [5, 9]],
];

function freeSpot(taken: P[]): P {
  let p: P;
  do p = [randInt(COLS), randInt(ROWS)];
  while (taken.some((t) => same(t, p)));
  return p;
}

export function TrailBoard({ level, setStats, end }: BoardProps) {
  const [area, onLayout] = useArea();
  const rocks = ROCKS[level];
  const s = useRef({
    body: START, prev: START, dir: "right" as Dir, turns: [] as Dir[],
    fish: [7, 6] as P, score: 0, wait: 1, dur: 1, joyUntil: 0, over: false, started: false,
  }).current;

  const turn = (d: Dir) => {
    const last = s.turns[s.turns.length - 1] ?? s.dir;
    const reverse = VEC[d][0] + VEC[last][0] === 0 && VEC[d][1] + VEC[last][1] === 0;
    if (!reverse && d !== last && s.turns.length < 2) s.turns.push(d);
  };
  const swipe = useSwipe(turn, { continuous: true });

  useLoop((dt) => {
    if (!s.started) {
      s.started = true;
      setStats([{ icon: FISH_ICON, value: 0 }]);
    }
    if (s.over) return;
    s.wait -= dt;
    if (s.wait > 0) return;
    s.wait = Math.max(0.09, STEP_S[level] - s.score * 0.004);
    s.dur = s.wait;
    s.dir = s.turns.shift() ?? s.dir;
    const head: P = [s.body[0][0] + VEC[s.dir][0], s.body[0][1] + VEC[s.dir][1]];
    const eats = same(head, s.fish);
    const solid = eats ? s.body : s.body.slice(0, -1); // the tail moves out of the way
    const out = head[0] < 0 || head[0] >= COLS || head[1] < 0 || head[1] >= ROWS;
    if (out || solid.some((p) => same(p, head)) || rocks.some((r) => same(r, head))) {
      s.over = true;
      playSfx("bad");
      end(s.score, Math.floor(s.score / 5));
      return;
    }
    s.prev = s.body;
    s.body = [head, ...solid];
    if (eats) {
      s.score += 1;
      playSfx("pop");
      s.joyUntil = Date.now() + 700;
      s.fish = freeSpot([...s.body, ...rocks]);
      setStats([{ icon: FISH_ICON, value: s.score }]);
    }
  });

  const c = Math.max(0, Math.floor(Math.min((area.w - 24) / COLS, (area.h - 16) / ROWS)));
  const cell = (p: P, pad = 0) => ({ position: "absolute" as const, left: p[0] * c + pad, top: p[1] * c + pad, width: c - pad * 2, height: c - pad * 2 });
  // how far the worm has travelled from its last cell to the next one
  const t = s.over ? 1 : Math.min(1, Math.max(0, 1 - s.wait / s.dur));
  const glide = (p: P, i: number): P => {
    const from = s.prev[i] ?? s.prev[s.prev.length - 1];
    return [from[0] + (p[0] - from[0]) * t, from[1] + (p[1] - from[1]) * t];
  };

  // The body is a chain of overlapping blobs that thin out towards the tail; midpoints keep corners smooth.
  const pts = s.body.map(glide);
  const blobs: { x: number; y: number; d: number; k: number }[] = [];
  pts.forEach((p, i) => {
    const d = (j: number) => c * Math.max(0.5, 1.02 - (0.5 * j) / pts.length);
    blobs.push({ x: p[0], y: p[1], d: d(i), k: i });
    const n = pts[i + 1];
    if (n) blobs.push({ x: (p[0] + n[0]) / 2, y: (p[1] + n[1]) / 2, d: d(i + 0.5), k: i + 0.5 });
  });
  const place = (b: { x: number; y: number; d: number }, grow: number) => ({
    position: "absolute" as const,
    left: (b.x + 0.5) * c - (b.d + grow) / 2,
    top: (b.y + 0.5) * c - (b.d + grow) / 2,
    width: b.d + grow,
    height: b.d + grow,
    borderRadius: 999,
  });
  const headAt = pts[0] ?? START[0];
  const happy = Date.now() < s.joyUntil;
  const headSize = c * 1.7;

  return (
    <View style={styles.field} onLayout={onLayout} {...swipe}>
      <View style={[styles.board, { width: c * COLS, height: c * ROWS }]} pointerEvents="none">
        {rocks.map((r, i) => (
          <View key={i} style={[cell(r, 2), styles.rock]}><SketchBorder radius={8} /></View>
        ))}
        <View style={cell(s.fish)}>
          <Pop trigger={s.score} from={0}><Illustration icon={FISH_ICON} size={c} /></Pop>
        </View>
        {c > 0 && (
          <>
            {/* outline pass first, then the fill, so the whole worm gets one outline */}
            {blobs.map((b) => <View key={`o${b.k}`} style={[place(b, 5), { backgroundColor: colors.outline, zIndex: 1 }]} />)}
            {blobs.map((b) => (
              <View key={`f${b.k}`} style={[place(b, 0), { backgroundColor: Math.floor(b.k) % 2 ? "#FFA99B" : colors.coral, zIndex: 2 }]} />
            ))}
            <View style={{ position: "absolute", left: (headAt[0] + 0.5) * c - headSize / 2, top: (headAt[1] + 0.5) * c - headSize * 0.52, zIndex: 3 }}>
              <CatHead pose={happy ? "happy" : "idle"} size={headSize} />
            </View>
          </>
        )}
        <SketchBorder radius={radii.small} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, backgroundColor: colors.bgApp, alignItems: "center", justifyContent: "center" },
  board: { backgroundColor: colors.floorB, borderRadius: radii.small },
  rock: { borderRadius: 8, backgroundColor: colors.outlineSoft },
});
