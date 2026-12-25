import { playSfx } from "@/audio/sound";
import { CozyText } from "@/components/cozy/CozyText";
import { SketchBorder } from "@/components/cozy/SketchBorder";
import { dropSlab, Slab } from "@/game/minigames/logic";
import { colors, radii, spacing } from "@/theme/tokens";
import React, { useRef } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Pop } from "./anim";
import { BoardProps } from "./GameShell";
import { useArea, useLoop } from "./hooks";

const H = 30;
const TONES = ["#F6CF8E", "#F2BE86", "#FFCDBF", "#F8E0A8"];

export function StackBoard({ level, setStats, end }: BoardProps) {
  const [area, onLayout] = useArea();
  const start = [0.56, 0.48, 0.4][level];
  const s = useRef({
    stack: [{ x: (1 - start) / 2, w: start }] as Slab[],
    moving: { x: 0, w: start } as Slab,
    dir: 1,
    streak: 0,
    note: "Tap to drop",
    over: false,
    started: false,
    cam: 0,
    land: 0,
    falls: [] as {
      x: number;
      w: number;
      y: number;
      vy: number;
      side: number;
      tone: string;
      key: number;
    }[],
  }).current;
  const floors = s.stack.length - 1;

  useLoop((dt) => {
    if (!s.started) {
      s.started = true;
      setStats([{ icon: "fa:layer-group@gold", value: 0 }]);
    }
    s.land = Math.max(0, s.land - dt);
    const rows = Math.max(1, Math.floor((area.h - 150) / H));
    s.cam +=
      (Math.max(0, s.stack.length - rows) * H - s.cam) * Math.min(1, dt * 10);
    s.falls.forEach((f) => {
      f.vy -= 1500 * dt;
      f.y += f.vy * dt;
      f.x += f.side * 0.12 * dt;
    });
    s.falls = s.falls.filter((f) => f.y > -80);
    if (s.over) return;
    const speed = Math.min(
      1.25,
      [0.38, 0.52, 0.68][level] + floors * [0.012, 0.016, 0.02][level],
    );
    const m = s.moving;
    m.x += s.dir * speed * dt;
    if (m.x + m.w >= 1) {
      m.x = 1 - m.w;
      s.dir = -1;
    }
    if (m.x <= 0) {
      m.x = 0;
      s.dir = 1;
    }
  });

  const drop = () => {
    if (s.over) return;
    const res = dropSlab(
      s.stack[s.stack.length - 1],
      s.moving,
      [0.022, 0.016, 0.011][level],
    );
    const m = s.moving;
    const y = 30 + s.stack.length * H + 4 - s.cam;
    const tone = TONES[s.stack.length % TONES.length];
    const offcut = (x: number, w: number, side: number) =>
      s.falls.push({
        x,
        w,
        y,
        vy: 0,
        side,
        tone,
        key: s.falls.length + s.stack.length * 10,
      });
    playSfx(!res ? "bad" : res.perfect ? "perfect" : "drop");
    if (!res) {
      s.over = true;
      offcut(m.x, m.w, s.dir);
      s.moving = { x: -2, w: 0 };
      setTimeout(() => end(floors), 650);
      return;
    }
    s.streak = res.perfect ? s.streak + 1 : 0;
    s.note = res.perfect ? `Perfect! x${s.streak}` : "Trimmed!";
    if (s.streak && s.streak % 3 === 0) {
      const w = Math.min(start, res.slab.w + 0.05);
      res.slab = {
        x: Math.max(0, Math.min(1 - w, res.slab.x - (w - res.slab.w) / 2)),
        w,
      };
      s.note = "Wider again!";
    }
    if (!res.perfect) {
      const left = m.x < res.slab.x;
      offcut(
        left ? m.x : res.slab.x + res.slab.w,
        m.w - res.slab.w,
        left ? -1 : 1,
      );
    }
    s.land = 0.18;
    s.stack.push(res.slab);
    s.moving = { x: s.dir > 0 ? 1 - res.slab.w : 0, w: res.slab.w };
    s.dir = -s.dir;
    setStats([{ icon: "fa:layer-group@gold", value: s.stack.length - 1 }]);
  };

  const first = Math.max(0, Math.floor(s.cam / H) - 1);
  const block = (slab: Slab, i: number, bottom: number, squash = 0) => (
    <View
      key={i}
      style={[
        styles.slab,
        {
          left: slab.x * area.w,
          width: slab.w * area.w,
          bottom,
          backgroundColor: TONES[i % TONES.length],
          transform: [
            { scaleX: 1 + squash * 0.08 },
            { scaleY: 1 - squash * 0.25 },
          ],
        },
      ]}
    >
      <SketchBorder radius={radii.button} />
    </View>
  );
  const squash = Math.sin((s.land / 0.18) * Math.PI);

  return (
    <Pressable
      style={styles.field}
      onLayout={onLayout}
      onPressIn={drop}
      accessibilityLabel="Drop pancake"
    >
      <View style={styles.note}>
        <Pop trigger={s.stack.length} from={0.8}>
          <CozyText variant="title">{s.note}</CozyText>
        </Pop>
        <SketchBorder radius={radii.pill} />
      </View>
      {s.stack
        .slice(first)
        .map((slab, i) =>
          block(
            slab,
            first + i,
            30 + (first + i) * H - s.cam,
            first + i === s.stack.length - 1 ? squash : 0,
          ),
        )}
      {s.moving.w > 0 &&
        block(s.moving, s.stack.length, 30 + s.stack.length * H + 4 - s.cam)}
      {s.falls.map((f) => (
        <View
          key={`f${f.key}`}
          style={[
            styles.slab,
            {
              left: f.x * area.w,
              width: f.w * area.w,
              bottom: f.y,
              backgroundColor: f.tone,
              opacity: 0.85,
              transform: [
                { rotate: `${f.side * Math.min(60, -f.vy / 12)}deg` },
              ],
            },
          ]}
        >
          <SketchBorder radius={radii.button} />
        </View>
      ))}
      <View style={[styles.table, { bottom: -s.cam }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, backgroundColor: "transparent" },
  note: {
    alignSelf: "center",
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.creamWhite,
  },
  slab: { position: "absolute", height: H - 3, borderRadius: radii.button },
  table: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 28,
    backgroundColor: colors.coral,
  },
});
