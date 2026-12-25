import { playSfx } from "@/audio/sound";
import { CozyText } from "@/components/cozy/CozyText";
import { Illustration } from "@/components/cozy/Illustration";
import { PressableScale } from "@/components/cozy/PressableScale";
import { ProgressBar } from "@/components/cozy/ProgressBar";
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
const TIME_S = [60, 70, 75];
const PEEK_MS = [3000, 2600, 2200];
const COLS = 4;
const DISHES = [
  "dumpling",
  "piggy_bun",
  "salmon_rice_ball",
  "strawberry_tanghulu",
  "curry_rice",
  "spaghetti",
  "sunny_side_up",
  "french_fries",
  "fried_chicken",
  "sweet_corn_pizza",
  "oden",
  "omelet",
  "steamed_bun",
  "hot_pot",
];

export function MemoryBoard({ level, setStats, end }: BoardProps) {
  const [area, onLayout] = useArea();
  const pairs = PAIRS[level];
  const total = TIME_S[level] * 1000;
  const cards = useMemo(() => {
    const faces = shuffle(DISHES).slice(0, pairs);
    return shuffle([...faces, ...faces]);
  }, [pairs]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number[]>([]);
  const [peek, setPeek] = useState(true);
  const [left, setLeft] = useState(total);
  const [score, setScore] = useState(0);
  // Taps arrive faster than React re-renders, so the picks live in refs and are checked at once.
  const picks = useRef<number[]>([]);
  const done = useRef<number[]>([]);
  const busy = useRef(false);
  const over = useRef(false);
  const streak = useRef(0);
  const points = useRef(0);
  const timeLeft = useRef(total);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) =>
    timers.current.push(setTimeout(fn, ms));

  useEffect(() => {
    later(() => setPeek(false), PEEK_MS[level]);
    const list = timers.current;
    return () => list.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finish = (won: boolean) => {
    if (over.current) return;
    over.current = true;
    busy.current = true;
    const bonus = won ? Math.ceil(timeLeft.current / 1000) * 10 : 0;
    later(() => end(points.current + bonus), won ? 600 : 400);
  };

  useEffect(() => {
    if (peek) return;
    const id = setInterval(() => {
      if (over.current) return;
      timeLeft.current = Math.max(0, timeLeft.current - 100);
      setLeft(timeLeft.current);
      if (timeLeft.current <= 0) finish(false);
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peek]);

  const secs = Math.ceil(left / 1000);
  useEffect(() => {
    setStats([
      { icon: "fa:stopwatch", value: `${secs}s` },
      { icon: "fa:star@gold", value: score },
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secs, score]);

  const flip = (i: number) => {
    if (
      peek ||
      busy.current ||
      over.current ||
      picks.current.includes(i) ||
      done.current.includes(i)
    )
      return;
    playSfx("flip");
    picks.current = [...picks.current, i];
    setOpen(picks.current);
    if (picks.current.length < 2) return;
    busy.current = true; // no third card can be chosen while these two are being judged
    const pair = picks.current;
    const hit = cards[pair[0]] === cards[pair[1]];
    if (!hit) setWrong(pair);
    later(
      () => {
        playSfx(hit ? "match" : "error");
        streak.current = hit ? streak.current + 1 : 0;
        if (hit) {
          points.current += 100 + (streak.current - 1) * 50;
          done.current = [...done.current, ...pair];
          setScore(points.current);
          setMatched(done.current);
          if (done.current.length === cards.length) finish(true);
        }
        picks.current = [];
        setOpen([]);
        setWrong([]);
        if (!over.current) busy.current = false;
      },
      hit ? 450 : 900,
    );
  };

  const rows = cards.length / COLS;
  const w = Math.max(
    0,
    Math.min((area.w - 24) / COLS, ((area.h - 100) / rows) * 0.92),
  );

  return (
    <View style={styles.field} onLayout={onLayout}>
      <CozyText variant="title">
        {peek ? "Remember them..." : "Find the pairs!"}
      </CozyText>
      <View style={{ width: w * COLS }}>
        <ProgressBar value={left / total} />
      </View>
      <View style={[styles.grid, { width: w * COLS }]}>
        {cards.map((face, i) => {
          const isDone = matched.includes(i);
          const up = peek || isDone || open.includes(i);
          return (
            <View
              key={i}
              style={{ width: w, height: w / 0.92, padding: spacing.xs }}
            >
              <PressableScale
                onPress={() => flip(i)}
                sound={null}
                accessibilityRole="button"
                accessibilityLabel={
                  up ? face.replace(/_/g, " ") : "Hidden card"
                }
                style={styles.slot}
              >
                <FlipCard
                  up={up}
                  done={isDone}
                  wrong={wrong.includes(i)}
                  front={
                    <View
                      style={[styles.card, isDone ? styles.done : styles.up]}
                    >
                      <Illustration icon={DISH_ICONS[face]} size={w * 0.66} />
                      <SketchBorder
                        radius={radii.button}
                        color={isDone ? colors.outlineSoft : colors.outline}
                      />
                    </View>
                  }
                  back={
                    <View style={[styles.card, styles.down]}>
                      <Illustration
                        icon="fa:paw"
                        size={w * 0.45}
                        color={colors.creamWhite}
                      />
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
  field: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    backgroundColor: "transparent",
  },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  slot: { flex: 1 },
  card: {
    flex: 1,
    borderRadius: radii.button,
    alignItems: "center",
    justifyContent: "center",
  },
  down: { backgroundColor: colors.coral },
  up: { backgroundColor: colors.creamWhite },
  done: { backgroundColor: colors.cardFill },
});
