import { playSfx } from "@/audio/sound";
import { CozyText } from "@/components/cozy/CozyText";
import { Illustration } from "@/components/cozy/Illustration";
import { SketchBorder, SketchLine } from "@/components/cozy/SketchBorder";
import { FISH_ICON } from "@/data/currencyIcons";
import { clamp01 } from "@/game/minigames/logic";
import { colors, radii, spacing } from "@/theme/tokens";
import React, { useRef } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { BoardProps } from "./GameShell";
import { useArea, useLoop } from "./hooks";

const ROUND_S = 75;
const BAR = [0.34, 0.27, 0.22]; // height of the pink catch bar
const DRAIN = [0.14, 0.2, 0.26]; // meter lost per second outside the bar
const KINDS = [
  { name: "Little fish", points: 1, speed: 0.3, weight: 6 },
  { name: "Speedy fish", points: 2, speed: 0.5, weight: 3 },
  { name: "Golden fish", points: 3, speed: 0.75, weight: 1 },
];

function pickKind() {
  let roll = Math.random() * 10;
  return KINDS.find((k) => (roll -= k.weight) <= 0) ?? KINDS[0];
}
const wait = () => 1 + Math.random() * 2.2;

export function FishingBoard({ level, setStats, end }: BoardProps) {
  const [area, onLayout] = useArea();
  const holding = useRef(false);
  const s = useRef({
    time: ROUND_S, phase: "wait" as "wait" | "bite" | "reel", timer: wait(),
    kind: KINDS[0], fish: 0.3, target: 0.6, turn: 0,
    bar: 0, vel: 0, meter: 0.35, score: 0, caught: 0,
    note: "Wait for a bite...", shown: "", over: false,
  }).current;

  const lose = (note: string, caught = false) => {
    playSfx(caught ? "match" : "bad");
    s.phase = "wait";
    s.timer = wait();
    s.note = note;
  };

  useLoop((dt) => {
    if (s.over) return;
    s.time -= dt;
    if (s.time <= 0) {
      s.over = true;
      end(s.score, s.caught);
      return;
    }
    if (s.phase === "wait") {
      s.timer -= dt;
      if (s.timer <= 0) {
        s.phase = "bite";
        s.timer = [1.1, 0.85, 0.65][level];
        s.note = "Bite! Tap now!";
        playSfx("bubble");
      }
    } else if (s.phase === "bite") {
      s.timer -= dt;
      if (s.timer <= 0) lose("Too slow, it got away");
    } else {
      const bar = BAR[level];
      s.turn -= dt;
      if (s.turn <= 0) {
        s.target = Math.random();
        s.turn = 0.4 + Math.random() * (1.4 - level * 0.25);
      }
      const move = s.kind.speed * (1 + level * 0.18) * dt;
      s.fish += Math.max(-move, Math.min(move, s.target - s.fish));
      s.vel += (holding.current ? 2.4 : -2.0) * dt;
      s.vel *= 1 - 1.8 * dt;
      s.bar += s.vel * dt;
      if (s.bar < 0) { s.bar = 0; s.vel = -s.vel * 0.35; }
      if (s.bar > 1 - bar) { s.bar = 1 - bar; s.vel = 0; }
      const inside = s.fish >= s.bar - 0.02 && s.fish <= s.bar + bar + 0.02;
      s.meter = clamp01(s.meter + (inside ? 0.3 : -DRAIN[level]) * dt);
      if (s.meter >= 1) {
        s.score += s.kind.points;
        s.caught += 1;
        lose(`Caught a ${s.kind.name.toLowerCase()}! +${s.kind.points}`, true);
      } else if (s.meter <= 0) lose("It slipped off the hook");
    }
    const label = `${Math.ceil(s.time)}|${s.score}|${s.caught}`;
    if (label !== s.shown) {
      s.shown = label;
      setStats([
        { icon: "fa:stopwatch", value: `${Math.ceil(s.time)}s` },
        { icon: "fa:star@gold", value: s.score },
        { icon: FISH_ICON, value: s.caught },
      ]);
    }
  });

  const press = () => {
    holding.current = true;
    if (s.phase !== "reel") playSfx("water");
    if (s.phase === "bite") {
      s.phase = "reel";
      s.kind = pickKind();
      s.fish = 0.25; s.target = 0.6; s.turn = 0.6; s.bar = 0; s.vel = 0; s.meter = 0.35;
      s.note = `${s.kind.name} on the line! Hold to lift`;
    } else if (s.phase === "wait") s.timer = Math.max(s.timer, 1.2); // splashing scares them
  };

  const trackH = Math.max(0, area.h - 150);
  const bar = BAR[level];
  const bob = Math.sin(s.time * 4) * 4;

  return (
    <Pressable style={styles.water} onLayout={onLayout} onPressIn={press} onPressOut={() => (holding.current = false)} accessibilityLabel="Fishing: tap to hook, hold to reel">
      {[0.14, 0.34, 0.54, 0.74, 0.92].map((t) => (
        <SketchLine key={t} color={colors.waterWave} style={{ position: "absolute", left: 30, right: 90, top: area.h * t }} />
      ))}
      <View style={styles.note}>
        <CozyText variant="title">{s.note}</CozyText>
        <SketchBorder radius={radii.pill} />
      </View>

      {s.phase !== "reel" ? (
        <View style={[styles.bobber, { top: area.h * 0.45 + (s.phase === "bite" ? bob * 3 : bob) }]}>
          {s.phase === "bite" ? <Illustration icon="fa:exclamation@accentRed" size={46} /> : null}
          <View style={styles.float}><SketchBorder radius={16} /></View>
        </View>
      ) : (
        <>
          <View style={[styles.track, { height: trackH }]}>
            <View style={[styles.catchBar, { height: bar * trackH, bottom: s.bar * trackH }]}>
              <SketchBorder radius={radii.small} />
            </View>
            <View style={[styles.fish, { bottom: s.fish * (trackH - 34) }]}>
              <Illustration icon={FISH_ICON} size={34} />
            </View>
            <SketchBorder radius={radii.cell} />
          </View>
          <View style={[styles.meter, { height: trackH }]}>
            <View style={{ height: s.meter * trackH, backgroundColor: s.meter < 0.2 ? colors.accentRed : colors.coral, borderRadius: 8 }} />
            <SketchBorder radius={8} />
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  water: { flex: 1, backgroundColor: colors.water },
  note: { alignSelf: "center", marginTop: spacing.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radii.pill, backgroundColor: colors.creamWhite },
  bobber: { position: "absolute", alignSelf: "center", alignItems: "center", gap: spacing.md },
  float: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.accentRed },
  track: { position: "absolute", left: "50%", marginLeft: -44, top: 90, width: 64, borderRadius: radii.cell, backgroundColor: colors.creamWhite },
  catchBar: { position: "absolute", left: 5, right: 5, borderRadius: radii.small, backgroundColor: colors.coral },
  fish: { position: "absolute", left: 15 },
  meter: { position: "absolute", left: "50%", marginLeft: 38, top: 90, width: 16, borderRadius: 8, backgroundColor: colors.creamWhite, justifyContent: "flex-end" },
});
