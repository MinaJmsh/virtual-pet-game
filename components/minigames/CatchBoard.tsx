import { playSfx } from "@/audio/sound";
import { CozyText } from "@/components/cozy/CozyText";
import { Illustration } from "@/components/cozy/Illustration";
import { DISH_ICONS, INGREDIENT_ICONS } from "@/data/foodIcons";
import { randInt } from "@/game/minigames/logic";
import { spacing } from "@/theme/tokens";
import React, { useMemo, useRef } from "react";
import { PanResponder, StyleSheet, View } from "react-native";
import { CatBody, MiniPose } from "./CatArt";
import { BoardProps } from "./GameShell";
import { useArea, useLoop } from "./hooks";

const HEARTS = [5, 4, 3];
const CAT_W = [160, 140, 124]; // on-screen width of the pet
const ITEM = 44;
const SNACKS = [
  DISH_ICONS.dumpling,
  DISH_ICONS.piggy_bun,
  DISH_ICONS.salmon_rice_ball,
  DISH_ICONS.strawberry_tanghulu,
  INGREDIENT_ICONS.fish,
];

interface Drop {
  id: number;
  x: number; // centre, 0..1
  y: number; // dp from the top
  speed: number;
  kind: number; // index into snacks, -1 = chili
}

export function CatchBoard({ level, setStats, end }: BoardProps) {
  const [area, onLayout] = useArea();
  const s = useRef({
    elapsed: 0,
    hearts: HEARTS[level],
    score: 0,
    combo: 0,
    cat: 0.5,
    grab: 0.5,
    drops: [] as Drop[],
    next: 0.6,
    id: 0,
    shown: "",
    over: false,
    bump: 0,
    mood: "idle" as MiniPose,
    moodT: 0,
    pops: [] as {
      id: number;
      x: number;
      age: number;
      text: string;
      bad: boolean;
    }[],
  }).current;
  const width = useRef(1);
  width.current = area.w || 1;

  const drag = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          s.grab = s.cat;
        },
        onPanResponderMove: (_, g) => {
          s.cat = Math.min(
            0.92,
            Math.max(0.08, s.grab + (g.dx / width.current) * 1.25),
          );
        },
      }).panHandlers,
    [s],
  );

  const cw = CAT_W[level];
  const ch = (cw * 480) / 640;
  const catTop = area.h - ch - 6;
  const mouthY = catTop + ch * 0.42; // snacks are caught at the pet's face
  const reach = cw * 0.24 + ITEM * 0.25;

  useLoop((dt) => {
    if (s.over) return;
    s.elapsed += dt;
    const rush = 1 + Math.min(1.6, s.elapsed / 70); // keeps getting faster
    s.next -= dt;
    if (s.next <= 0) {
      s.next = [0.85, 0.7, 0.58][level] / Math.sqrt(rush);
      const chili = Math.random() < [0.14, 0.2, 0.26][level];
      s.drops.push({
        id: ++s.id,
        x: 0.08 + Math.random() * 0.84,
        y: 20,
        speed:
          ([120, 150, 180][level] + Math.random() * 40) * (0.75 + rush * 0.3),
        kind: chili ? -1 : randInt(SNACKS.length),
      });
    }
    s.bump = Math.max(0, s.bump - dt);
    s.moodT = Math.max(0, s.moodT - dt);
    if (s.moodT === 0) s.mood = "idle";
    s.pops.forEach((p) => (p.age += dt));
    s.pops = s.pops.filter((p) => p.age < 0.7);
    const pop = (d: Drop, text: string, bad: boolean) => {
      playSfx(bad ? "bad" : "pop");
      s.pops.push({ id: d.id, x: d.x, age: 0, bad, text });
    };
    s.drops = s.drops.filter((d) => {
      const before = d.y;
      d.y += d.speed * dt;
      if (
        before < mouthY &&
        d.y >= mouthY &&
        Math.abs(d.x - s.cat) * area.w < reach
      ) {
        if (d.kind === -1) {
          s.hearts -= 1;
          s.combo = 0;
          s.mood = "hungry";
          s.moodT = 0.6;
          pop(d, "Spicy!", true);
        } else {
          s.combo += 1;
          const gain = 10 * Math.min(5, s.combo);
          s.score += gain;
          s.mood = "happy";
          s.moodT = 0.6;
          pop(
            d,
            s.combo > 1 ? `+${gain} x${Math.min(5, s.combo)}` : `+${gain}`,
            false,
          );
        }
        s.bump = 0.2;
        return false;
      }
      if (d.y >= area.h - 16) {
        if (d.kind !== -1) {
          s.hearts -= 1;
          s.combo = 0;
          s.mood = "hungry";
          s.moodT = 0.6;
          pop(d, "Missed!", true);
        }
        return false;
      }
      return true;
    });
    if (s.hearts <= 0) {
      s.over = true;
      end(s.score);
    }
    const label = `${s.score}|${s.hearts}`;
    if (label !== s.shown) {
      s.shown = label;
      setStats([
        { icon: "fa:star@gold", value: s.score },
        { icon: "fa:heart@rose", value: Math.max(0, s.hearts) },
      ]);
    }
  }, area.h > 0);

  return (
    <View style={styles.field} onLayout={onLayout} {...drag}>
      {s.combo > 1 && (
        <View style={styles.combo} pointerEvents="none">
          <CozyText variant="title">Combo x{Math.min(5, s.combo)}</CozyText>
        </View>
      )}
      {s.drops.map((d) => (
        <View
          key={d.id}
          pointerEvents="none"
          style={{
            position: "absolute",
            left: d.x * area.w - ITEM / 2,
            top: d.y - ITEM / 2,
            transform: [{ rotate: `${Math.sin(d.y / 28 + d.id) * 18}deg` }],
          }}
        >
          <Illustration
            icon={d.kind === -1 ? INGREDIENT_ICONS.chili : SNACKS[d.kind]}
            size={ITEM}
          />
        </View>
      ))}
      {area.h > 0 && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: s.cat * area.w - cw / 2,
            top: catTop,
            transform: [
              { translateY: ch * 0.5 },
              { scaleX: 1 + s.bump * 0.6 },
              { scaleY: 1 - s.bump * 0.6 },
              { translateY: -ch * 0.5 },
            ],
          }}
        >
          <CatBody pose={s.mood} width={cw} />
        </View>
      )}
      {s.pops.map((p) => (
        <View
          key={p.id}
          pointerEvents="none"
          style={{
            position: "absolute",
            left: p.x * area.w - 40,
            width: 80,
            alignItems: "center",
            top: mouthY - 40 - p.age * 60,
            opacity: 1 - p.age / 0.7,
          }}
        >
          <CozyText variant="title" color={p.bad ? "accentRed" : "textPrimary"}>
            {p.text}
          </CozyText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, backgroundColor: "transparent" },
  combo: { alignSelf: "center", marginTop: spacing.md },
});
