import { CozyText } from "@/components/cozy/CozyText";
import { Illustration } from "@/components/cozy/Illustration";
import { PressableScale } from "@/components/cozy/PressableScale";
import { SketchBorder } from "@/components/cozy/SketchBorder";
import { DISH_ICONS } from "@/data/foodIcons";
import { shuffle } from "@/game/minigames/logic";
import { colors, radii, spacing } from "@/theme/tokens";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { FlipCard } from "./anim";
import { BoardProps } from "./GameShell";
import { useArea } from "./hooks";

const PAIRS = [6, 8, 10];
const MOVES = [13, 18, 23];
const PEEK_MS = [3000, 2600, 2200];
const COLS = 4;
const DISHES = ["dumpling", "piggy_bun", "salmon_rice_ball", "strawberry_tanghulu", "curry_rice", "spaghetti", "sunny_side_up", "french_fries", "fried_chicken", "sweet_corn_pizza", "oden", "omelet", "steamed_bun", "hot_pot"];

export function MemoryBoard({ level, setStats, end }: BoardProps) {
  const [area, onLayout] = useArea();
  const pairs = PAIRS[level];
  const cards = useMemo(() => {
    const faces = shuffle(DISHES).slice(0, pairs);
    return shuffle([...faces, ...faces]);
  }, [pairs]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(MOVES[level]);
  const [peek, setPeek] = useState(true);
  const [wrong, setWrong] = useState<number[]>([]);
  const bonus = useRef({ streak: 0, score: 0 });
  const lock = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  useEffect(() => {
    later(() => setPeek(false), PEEK_MS[level]);
    const list = timers.current;
    return () => list.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setStats([
      { icon: "fa:star@gold", value: bonus.current.score },
      { icon: "fa:shoe-prints@coral", value: moves },
    ]);
    const won = matched.length === cards.length;
    if (won || moves === 0) {
      lock.current = true;
      later(() => end(bonus.current.score + (won ? moves * 50 : 0)), 700);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matched, moves]);

  const flip = (i: number) => {
    if (peek || lock.current || open.includes(i) || matched.includes(i)) return;
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;
    lock.current = true;
    const hit = cards[next[0]] === cards[next[1]];
    if (!hit) setWrong(next);
    later(() => {
      const b = bonus.current;
      b.streak = hit ? b.streak + 1 : 0;
      if (hit) {
        b.score += 100 + (b.streak - 1) * 50;
        setMatched((m) => [...m, ...next]);
      }
      setMoves((m) => m - 1);
      setOpen([]);
      setWrong([]);
      lock.current = false;
    }, hit ? 450 : 1000);
  };

  const rows = cards.length / COLS;
  const w = Math.max(0, Math.min((area.w - 24) / COLS, ((area.h - 60) / rows) * 0.92));

  return (
    <View style={styles.field} onLayout={onLayout}>
      <CozyText variant="title">{peek ? "Remember them..." : "Find the pairs!"}</CozyText>
      <View style={[styles.grid, { width: w * COLS }]}>
        {cards.map((face, i) => {
          const done = matched.includes(i);
          const up = peek || done || open.includes(i);
          return (
            <View key={i} style={{ width: w, height: w / 0.92, padding: spacing.xs }}>
              <PressableScale onPress={() => flip(i)} accessibilityRole="button" accessibilityLabel={up ? face.replace(/_/g, " ") : "Hidden card"} style={styles.slot}>
                <FlipCard
                  up={up}
                  done={done}
                  wrong={wrong.includes(i)}
                  front={
                    <View style={[styles.card, done ? styles.done : styles.up]}>
                      <Illustration icon={DISH_ICONS[face]} size={w * 0.66} />
                      <SketchBorder radius={radii.button} color={done ? colors.outlineSoft : colors.outline} />
                    </View>
                  }
                  back={
                    <View style={[styles.card, styles.down]}>
                      <Illustration icon="fa:paw" size={w * 0.45} color={colors.creamWhite} />
                      <SketchBorder radius={radii.button} />
                    </View>
                  }
                />
              </PressableScale>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.md, backgroundColor: colors.bgApp },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  slot: { flex: 1 },
  card: { flex: 1, borderRadius: radii.button, alignItems: "center", justifyContent: "center" },
  down: { backgroundColor: colors.coral },
  up: { backgroundColor: colors.creamWhite },
  done: { backgroundColor: colors.cardFill },
});
