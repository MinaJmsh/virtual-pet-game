import { Illustration } from "@/components/cozy/Illustration";
import { PressableScale } from "@/components/cozy/PressableScale";
import { SketchBorder } from "@/components/cozy/SketchBorder";
import { FISH_ICON } from "@/data/currencyIcons";
import { Dir, randInt } from "@/game/minigames/logic";
import { colors, radii, spacing } from "@/theme/tokens";
import React, { useRef } from "react";
import { StyleSheet, View } from "react-native";
import { Pop } from "./anim";
import { BoardProps } from "./GameShell";
import { useArea, useLoop, useSwipe } from "./hooks";

const COLS = 11;
const ROWS = 13;
const STEP_S = [0.27, 0.21, 0.17];
const VEC: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
type P = [number, number];
const same = (a: P, b: P) => a[0] === b[0] && a[1] === b[1];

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
    body: [[4, 6], [3, 6], [2, 6]] as P[], dir: "right" as Dir, turns: [] as Dir[],
    fish: [7, 6] as P, score: 0, wait: 1, dur: 1, prev: [[4, 6], [3, 6], [2, 6]] as P[], over: false, started: false,
  }).current;

  const turn = (d: Dir) => {
    const last = s.turns[s.turns.length - 1] ?? s.dir;
    const reverse = VEC[d][0] + VEC[last][0] === 0 && VEC[d][1] + VEC[last][1] === 0;
    if (!reverse && d !== last && s.turns.length < 2) s.turns.push(d);
  };
  const swipe = useSwipe(turn);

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
      end(s.score, Math.floor(s.score / 5));
      return;
    }
    s.prev = s.body;
    s.body = [head, ...solid];
    if (eats) {
      s.score += 1;
      s.fish = freeSpot([...s.body, ...rocks]);
      setStats([{ icon: FISH_ICON, value: s.score }]);
    }
  });

  const c = Math.max(0, Math.floor(Math.min((area.w - 24) / COLS, (area.h - 16) / ROWS)));
  const at = (p: P, pad = 0) => ({ position: "absolute" as const, left: p[0] * c + pad, top: p[1] * c + pad, width: c - pad * 2, height: c - pad * 2 });
  // how far the yarn has travelled from its last cell to the next one
  const t = s.over ? 1 : Math.min(1, Math.max(0, 1 - s.wait / s.dur));
  const glide = (p: P, i: number): P => {
    const from = s.prev[i] ?? s.prev[s.prev.length - 1];
    return [from[0] + (p[0] - from[0]) * t, from[1] + (p[1] - from[1]) * t];
  };
  const arrow = (d: Dir) => (
    <PressableScale key={d} onPressIn={() => turn(d)} accessibilityRole="button" accessibilityLabel={d} style={styles.key}>
      <Illustration icon={`fa:chevron-${d}`} size={22} />
      <SketchBorder radius={radii.button} />
    </PressableScale>
  );

  return (
    <View style={styles.field}>
      <View style={styles.boardArea} onLayout={onLayout} {...swipe}>
        <View style={[styles.board, { width: c * COLS, height: c * ROWS }]}>
          {rocks.map((r, i) => (
            <View key={i} style={[at(r, 2), styles.rock]}><SketchBorder radius={8} /></View>
          ))}
          {c > 0 && s.body.map((p, i) => (
            <View key={i} style={[at(glide(p, i), i ? 3 : 1), styles.yarn, i === 0 && styles.head, { zIndex: s.body.length - i }]}>
              {i === 0 ? <Illustration icon="fa:cat" size={c * 0.75} /> : null}
              <SketchBorder radius={c / 2} width={1.6} />
            </View>
          ))}
          <View style={at(s.fish)}>
            <Pop trigger={s.score} from={0}><Illustration icon={FISH_ICON} size={c} /></Pop>
          </View>
          <SketchBorder radius={radii.small} />
        </View>
      </View>
      <View style={styles.pad}>{(["left", "up", "down", "right"] as Dir[]).map(arrow)}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, backgroundColor: colors.bgApp },
  boardArea: { flex: 1, alignItems: "center", justifyContent: "center" },
  board: { backgroundColor: colors.floorB, borderRadius: radii.small },
  rock: { borderRadius: 8, backgroundColor: colors.outlineSoft },
  yarn: { borderRadius: 999, backgroundColor: colors.coral, alignItems: "center", justifyContent: "center" },
  head: { backgroundColor: colors.creamWhite },
  pad: { flexDirection: "row", justifyContent: "center", gap: spacing.lg, paddingVertical: spacing.md },
  key: { width: 62, height: 50, borderRadius: radii.button, backgroundColor: colors.coral, alignItems: "center", justifyContent: "center" },
});
