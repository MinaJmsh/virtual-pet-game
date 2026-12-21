import { CozyText } from "@/components/cozy/CozyText";
import { Illustration } from "@/components/cozy/Illustration";
import { SketchBorder } from "@/components/cozy/SketchBorder";
import { DISH_ICONS, INGREDIENT_ICONS } from "@/data/foodIcons";
import { randInt, shuffle } from "@/game/minigames/logic";
import { colors, radii, spacing } from "@/theme/tokens";
import React, { useMemo, useRef } from "react";
import { PanResponder, StyleSheet, View } from "react-native";
import { Pop } from "./anim";
import { BoardProps } from "./GameShell";
import { useArea, useLoop } from "./hooks";

const ROUND_S = 60;
const BASKET_W = [100, 86, 74];
const ITEM = 44;
const SNACKS = [DISH_ICONS.dumpling, DISH_ICONS.piggy_bun, DISH_ICONS.salmon_rice_ball, DISH_ICONS.strawberry_tanghulu, INGREDIENT_ICONS.fish];

interface Drop {
  id: number;
  x: number; // centre, 0..1
  y: number; // dp from the top
  speed: number;
  kind: number; // index into snacks, -1 = chili
}

export function CatchBoard({ level, setStats, end }: BoardProps) {
  const [area, onLayout] = useArea();
  const snacks = useMemo(() => shuffle(SNACKS).slice(0, 3 + Math.min(level, 1)), [level]);
  const s = useRef({
    time: ROUND_S, hearts: 3, score: 0, combo: 0, basket: 0.5, grab: 0.5,
    drops: [] as Drop[], next: 0.5, id: 0, order: 0, orderLeft: 9, shown: "", over: false,
    bump: 0, pops: [] as { id: number; x: number; age: number; text: string; bad: boolean }[],
  }).current;
  const width = useRef(1);
  width.current = area.w || 1;

  const drag = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => { s.grab = s.basket; },
        onPanResponderMove: (_, g) => {
          s.basket = Math.min(0.92, Math.max(0.08, s.grab + (g.dx / width.current) * 1.25));
        },
      }).panHandlers,
    [s],
  );

  const catchY = area.h - 84;

  useLoop((dt) => {
    if (s.over) return;
    s.time -= dt;
    s.orderLeft -= dt;
    if (s.orderLeft <= 0) {
      s.order = (s.order + 1 + randInt(snacks.length - 1)) % snacks.length;
      s.orderLeft = 9 - level * 1.5;
    }
    const rush = 1 + (ROUND_S - s.time) / ROUND_S; // twice as hectic by the end
    s.next -= dt;
    if (s.next <= 0) {
      s.next = [0.75, 0.62, 0.52][level] / Math.sqrt(rush);
      const chili = Math.random() < [0.16, 0.22, 0.3][level];
      s.drops.push({
        id: ++s.id, x: 0.08 + Math.random() * 0.84, y: 40,
        speed: ([150, 185, 220][level] + Math.random() * 50) * (0.7 + rush * 0.35),
        kind: chili ? -1 : Math.random() < 0.4 ? s.order : randInt(snacks.length),
      });
    }
    s.bump = Math.max(0, s.bump - dt);
    s.pops.forEach((p) => (p.age += dt));
    s.pops = s.pops.filter((p) => p.age < 0.7);
    s.drops = s.drops.filter((d) => {
      const before = d.y;
      d.y += d.speed * dt;
      const caught = before < catchY && d.y >= catchY &&
        Math.abs(d.x - s.basket) * area.w < BASKET_W[level] / 2 + ITEM * 0.2;
      if (caught) {
        const scoreBefore = s.score;
        if (d.kind === -1) { s.hearts -= 1; s.combo = 0; }
        else if (d.kind === s.order) { s.combo += 1; s.score += 10 * Math.min(5, s.combo); }
        else { s.combo = 0; s.score += 2; }
        s.bump = 0.2;
        s.pops.push({ id: d.id, x: d.x, age: 0, bad: d.kind === -1, text: d.kind === -1 ? "Ouch!" : `+${s.score - scoreBefore}` });
        return false;
      }
      return d.y < area.h;
    });
    if (s.time <= 0 || s.hearts <= 0) {
      s.over = true;
      end(s.score);
    }
    const label = `${Math.ceil(s.time)}|${s.score}|${s.hearts}`;
    if (label !== s.shown) {
      s.shown = label;
      setStats([
        { icon: "fa:stopwatch", value: `${Math.max(0, Math.ceil(s.time))}s` },
        { icon: "fa:star@gold", value: s.score },
        { icon: "fa:heart@rose", value: s.hearts },
      ]);
    }
  }, area.h > 0);

  return (
    <View style={styles.field} onLayout={onLayout} {...drag}>
      <View style={styles.order} pointerEvents="none">
        <CozyText variant="title">Order:</CozyText>
        <Pop trigger={s.order} from={0.2}>
          <Illustration icon={snacks[s.order]} size={38} />
        </Pop>
        <CozyText variant="numberLarge">{s.combo > 1 ? `Combo x${Math.min(5, s.combo)}` : `${Math.ceil(s.orderLeft)}s`}</CozyText>
        <SketchBorder radius={radii.card} />
      </View>
      {s.drops.map((d) => (
        <View key={d.id} pointerEvents="none" style={{ position: "absolute", left: d.x * area.w - ITEM / 2, top: d.y - ITEM / 2, transform: [{ rotate: `${Math.sin(d.y / 28 + d.id) * 18}deg` }] }}>
          <Illustration icon={d.kind === -1 ? INGREDIENT_ICONS.chili : snacks[d.kind]} size={ITEM} />
        </View>
      ))}
      {s.pops.map((p) => (
        <View key={p.id} pointerEvents="none" style={{ position: "absolute", left: p.x * area.w - 30, width: 60, alignItems: "center", top: catchY - 30 - p.age * 60, opacity: 1 - p.age / 0.7 }}>
          <CozyText variant="title" color={p.bad ? "accentRed" : "textPrimary"}>{p.text}</CozyText>
        </View>
      ))}
      <View pointerEvents="none" style={[styles.basket, { width: BASKET_W[level], left: s.basket * area.w - BASKET_W[level] / 2, top: catchY, transform: [{ scaleX: 1 + s.bump }, { scaleY: 1 - s.bump }] }]}>
        {[1, 2, 3].map((i) => <View key={i} style={styles.weave} />)}
        <SketchBorder radius={18} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, backgroundColor: colors.pinkLight },
  order: { alignSelf: "center", marginTop: spacing.md, flexDirection: "row", alignItems: "center", gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.xs, borderRadius: radii.card, backgroundColor: colors.creamWhite, zIndex: 2 },
  basket: { position: "absolute", height: 36, borderRadius: 18, borderTopLeftRadius: 6, borderTopRightRadius: 6, backgroundColor: "#E9C08F", flexDirection: "row", justifyContent: "space-evenly" },
  weave: { width: 4, marginVertical: 6, borderRadius: 2, backgroundColor: "#CF9F6E" },
});
