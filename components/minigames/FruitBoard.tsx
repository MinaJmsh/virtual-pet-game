import { playSfx } from "@/audio/sound";
import { CozyText } from "@/components/cozy/CozyText";
import { Illustration } from "@/components/cozy/Illustration";
import { SketchBorder } from "@/components/cozy/SketchBorder";
import { Fruit, KINDS, newFruit, stepFruit } from "@/game/minigames/fruit";
import { CAT_CANVAS, CAT_IMAGES } from "@/data/catSprites";
import { randInt } from "@/game/minigames/logic";
import { colors, radii, spacing } from "@/theme/tokens";
import React, { memo, useEffect, useRef } from "react";
import { Image, PanResponder, StyleSheet, View } from "react-native";
import { BoardProps } from "./GameShell";
import { useArea, useLoop } from "./hooks";

const SPAWN = [3, 4, 5]; // how many of the smallest fruits can be handed to you
const LINE = 0.2; // the "too full" line, from the top of the jar
const DROP_Y = 0.09;
const WAIT_S = 0.5; // between drops
const DANGER_S = 2; // how long fruit may stay above the line

// Where the head sits in the cat picture (same crop as CatArt's CatHead).
const HEAD = { x: 195, y: 119, w: 250, h: 235 };

/** A pastel ball with a calm cat face inside. memo: the pictures aren't redrawn every frame. */
const CatBall = memo(function CatBall({ kind, size }: { kind: number; size: number }) {
  const k = (size * 0.84) / HEAD.w;
  return (
    <View style={[styles.ball, { width: size, height: size, borderRadius: size / 2, backgroundColor: KINDS[kind].color }]}>
      <View style={{ width: HEAD.w * k, height: HEAD.h * k, overflow: "hidden" }}>
        <Image
          source={CAT_IMAGES[KINDS[kind].skin].idle}
          resizeMode="stretch"
          fadeDuration={0}
          style={{ position: "absolute", width: CAT_CANVAS.w * k, height: CAT_CANVAS.h * k, left: -HEAD.x * k, top: -HEAD.y * k }}
        />
      </View>
      <View style={[styles.shine, { left: size * 0.14, top: size * 0.1, width: size * 0.22, height: size * 0.11, borderRadius: size }]} />
    </View>
  );
});

/** 0 → 1 with a springy overshoot. */
const springIn = (t: number) => (t >= 1 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(11 * t));

interface Burst {
  id: number;
  x: number;
  y: number;
  r: number;
  color: string;
  points: number;
  age: number;
}
const BURST_S = 0.6;

/** Ring, flying paws and floating score where two balls merged. */
function BurstView({ b, width }: { b: Burst; width: number }) {
  const t = b.age / BURST_S;
  const ease = 1 - (1 - t) * (1 - t);
  const ring = b.r * width * (1 + ease * 0.9) * 2;
  const cx = b.x * width;
  const cy = b.y * width;
  return (
    <>
      <View style={{ position: "absolute", left: cx - ring / 2, top: cy - ring / 2, width: ring, height: ring, borderRadius: ring / 2, borderWidth: 4 * (1 - t), borderColor: b.color, opacity: 1 - t }} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (i / 6) * Math.PI * 2 + b.id;
        const far = b.r * width * (0.8 + ease * 1.2);
        return (
          <View key={i} style={{ position: "absolute", left: cx + Math.cos(angle) * far - 6, top: cy + Math.sin(angle) * far - 6, opacity: 1 - t }}>
            <Illustration icon="fa:paw" solid size={12} color={colors.coralPressed} />
          </View>
        );
      })}
      <View style={{ position: "absolute", left: cx - 40, width: 80, alignItems: "center", top: cy - 12 - ease * 36, opacity: 1 - t * t }}>
        <CozyText variant="numberLarge">+{b.points}</CozyText>
      </View>
    </>
  );
}

export function FruitBoard({ level, setStats, end }: BoardProps) {
  const [area, onLayout] = useArea();
  const s = useRef({
    fruit: [] as Fruit[],
    hand: randInt(2),
    next: randInt(2),
    aim: 0.5,
    shownAim: 0.5, // glides towards the finger
    time: 0,
    clock: { left: 0 },
    bursts: [] as Burst[],
    start: 0.5,
    wait: 0,
    danger: 0,
    score: 0,
    shown: -1,
    id: 0,
    over: false,
  }).current;
  const endTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (endTimer.current) clearTimeout(endTimer.current); }, []);

  const width = Math.max(0, Math.min(area.w - 32, 360, (area.h - 90) / 1.15));
  const height = Math.max(0, Math.min(area.h - 90, width * 1.45));
  const size = useRef({ width, height });
  size.current = { width, height };

  const clampAim = (x: number) => {
    const r = KINDS[s.hand].r;
    return Math.max(r, Math.min(1 - r, x));
  };
  const drop = () => {
    if (s.over || s.wait > 0) return;
    const f = newFruit(++s.id, s.hand, clampAim(s.aim), DROP_Y);
    f.px += (Math.random() - 0.5) * 0.0004; // so stacks don't balance perfectly
    s.fruit.push(f);
    s.hand = s.next;
    s.next = randInt(SPAWN[level]);
    s.wait = WAIT_S;
    playSfx("drop");
  };
  const dropRef = useRef(drop);
  dropRef.current = drop;

  // Touch and slide to aim, lift the finger to drop.
  const touch = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        s.start = e.nativeEvent.locationX / (size.current.width || 1);
        s.aim = s.start;
      },
      onPanResponderMove: (_, g) => {
        s.aim = Math.max(0, Math.min(1, s.start + g.dx / (size.current.width || 1)));
      },
      onPanResponderRelease: () => dropRef.current(),
    }),
  ).current;

  useLoop((dt) => {
    if (width <= 0) return;
    s.time += dt;
    s.shownAim += (s.aim - s.shownAim) * Math.min(1, dt * 22);
    s.bursts.forEach((b) => (b.age += dt));
    s.bursts = s.bursts.filter((b) => b.age < BURST_S);
    if (s.over) return;
    s.wait = Math.max(0, s.wait - dt);
    const res = stepFruit(s.fruit, dt, height / width, () => ++s.id, s.clock);
    s.fruit = res.fruit;
    for (const m of res.merges) {
      s.score += m.points;
      s.bursts.push({ id: ++s.id, x: m.x, y: m.y, r: KINDS[m.kind].r, color: KINDS[m.kind].color, points: m.points, age: 0 });
    }
    if (res.merges.length) playSfx("merge", 80);

    const tooHigh = s.fruit.some((f) => f.age > 1.2 && f.y - KINDS[f.kind].r < LINE);
    s.danger = tooHigh ? s.danger + dt : 0;
    if (s.danger >= DANGER_S) {
      s.over = true;
      playSfx("bad");
      endTimer.current = setTimeout(() => end(s.score), 900);
    }
    if (s.score !== s.shown) {
      s.shown = s.score;
      setStats([{ icon: "fa:star@gold", value: s.score }]);
    }
  }, width > 0);

  const hand = KINDS[s.hand];
  const handX = clampAim(s.shownAim);
  const ready = springIn(Math.max(0, 1 - s.wait / WAIT_S)); // the next ball pops into the hand
  const bob = Math.sin(s.time * 4) * 3;
  const flashing = s.danger > 0 && Math.floor(s.danger * 6) % 2 === 0;

  return (
    <View style={styles.field} onLayout={onLayout}>
      <View style={styles.next}>
        <CozyText variant="titleSmall">Next</CozyText>
        <CatBall kind={s.next} size={34} />
        <SketchBorder radius={radii.pill} />
      </View>

      {width > 0 ? (
        <View style={[styles.jar, { width, height }]} {...touch.panHandlers}>
          {/* pointerEvents="none" keeps the touch position measured from the jar itself */}
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <View style={[styles.line, { top: LINE * width, borderColor: s.danger > 0 ? colors.accentRed : colors.outlineSoft, borderWidth: flashing ? 2 : 1 }]} />
            {!s.over ? (
              <>
                <View style={[styles.guide, { left: handX * width, top: DROP_Y * width, height: height - DROP_Y * width }]} />
                <View
                  style={{
                    position: "absolute",
                    left: (handX - hand.r) * width,
                    top: (DROP_Y - hand.r) * width + bob,
                    transform: [{ scale: ready }],
                  }}
                >
                  <CatBall kind={s.hand} size={hand.r * 2 * width} />
                </View>
              </>
            ) : null}
            {s.fruit.map((f) => {
              const r = KINDS[f.kind].r;
              // squash on a bump (wobbling back), and pop in after a merge
              const squash = f.hit * 0.16 * Math.cos((1 - f.hit) * 9);
              const pop = f.merged ? 0.6 + 0.4 * springIn(f.age * 2.2) : 1;
              return (
                <View
                  key={f.id}
                  style={{
                    position: "absolute",
                    left: (f.x - r) * width,
                    top: (f.y - r) * width,
                    transform: [
                      { translateY: squash * r * width },
                      { scaleX: pop * (1 + squash) },
                      { scaleY: pop * (1 - squash) },
                      { rotate: `${f.tilt}rad` },
                    ],
                  }}
                >
                  <CatBall kind={f.kind} size={r * 2 * width} />
                </View>
              );
            })}
            {s.bursts.map((b) => (
              <BurstView key={b.id} b={b} width={width} />
            ))}
          </View>
          <SketchBorder radius={radii.cell} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.md },
  next: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.creamWhite,
  },
  jar: { borderRadius: radii.cell, backgroundColor: colors.creamWhite },
  line: { position: "absolute", left: 6, right: 6, borderStyle: "dashed" },
  guide: { position: "absolute", width: 1, backgroundColor: colors.scrollTrack },
  ball: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 2,
    borderColor: colors.outline,
  },
  shine: { position: "absolute", backgroundColor: "rgba(255,255,255,0.6)", transform: [{ rotate: "-30deg" }] },
});
