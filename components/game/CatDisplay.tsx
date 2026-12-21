import { Illustration } from "@/components/cozy/Illustration";
import { PressableScale } from "@/components/cozy/PressableScale";
import { SketchBorder } from "@/components/cozy/SketchBorder";
import {
  CAT_ANCHORS,
  CAT_CANVAS,
  CAT_GROUND_Y,
  CAT_IMAGES,
  CatPose,
} from "@/data/catSprites";
import { getItem } from "@/data/items";
import { getBasePose } from "@/game/mood";
import { GameState } from "@/game/types";
import { colors } from "@/theme/tokens";
import React, { useEffect, useState } from "react";
import { Image, ImageSourcePropType, StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

/** A short moment on top of the normal picture: "puppy" after petting, "happy" after a finished wash. Give each one a new id. */
export type CatReaction = { kind: "puppy" | "happy"; id: number } | null;

const REACTION_MS = { puppy: 3500, happy: 4500 };

interface Box {
  w: number;
  h: number;
}

/** One picture on the shared canvas, at an exact pixel size. It fades in and out (or switches instantly, for blinks). */
function Layer({
  src,
  visible,
  instant,
  w,
  h,
}: Box & {
  src: ImageSourcePropType;
  visible: boolean;
  instant?: boolean;
}) {
  const o = useSharedValue(visible ? 1 : 0);
  useEffect(() => {
    const to = visible ? 1 : 0;
    o.value = instant ? to : withTiming(to, { duration: 180 });
  }, [visible, instant, o]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { position: "absolute", left: 0, top: 0, width: w, height: h },
        style,
      ]}
    >
      <Image
        source={src}
        resizeMode="contain"
        style={{ width: w, height: h }}
      />
    </Animated.View>
  );
}

/** Sparkles that fade in and gently twinkle while visible. */
function Sparkles({
  src,
  visible,
  still,
  w,
  h,
}: Box & { src: ImageSourcePropType; visible: boolean; still: boolean }) {
  const pulse = useSharedValue(0);
  useEffect(() => {
    cancelAnimation(pulse);
    pulse.value = 0;
    if (visible && !still)
      pulse.value = withRepeat(
        withTiming(1, { duration: 700, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      );
    return () => cancelAnimation(pulse);
  }, [visible, still, pulse]);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + pulse.value * 0.04 }],
    opacity: 0.8 + pulse.value * 0.2,
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { position: "absolute", left: 0, top: 0, width: w, height: h },
        style,
      ]}
    >
      <Layer src={src} visible={visible} w={w} h={h} />
    </Animated.View>
  );
}

/** The "GU~" tummy rumble: shakes a little while the cat is hungry. */
function Rumble({
  visible,
  still,
  w,
  h,
}: Box & { visible: boolean; still: boolean }) {
  const shake = useSharedValue(0);
  useEffect(() => {
    cancelAnimation(shake);
    shake.value = 0;
    if (visible && !still)
      shake.value = withRepeat(
        withSequence(
          withTiming(-1, { duration: 90 }),
          withTiming(1, { duration: 90 }),
          withTiming(-1, { duration: 90 }),
          withTiming(0, { duration: 90 }),
          withTiming(0, { duration: 1100 }),
        ),
        -1,
      );
    return () => cancelAnimation(shake);
  }, [visible, still, shake]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value * 2.5 }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { position: "absolute", left: 0, top: 0, width: w, height: h },
        style,
      ]}
    >
      <Layer src={CAT_IMAGES.hungryRumble} visible={visible} w={w} h={h} />
    </Animated.View>
  );
}

interface Props {
  state: GameState;
  onPress: () => void;
  reaction?: CatReaction;
  width?: number; // on-screen width of the whole canvas, in dp
}

/**
 * The cat. Pictures: idle (blinks), hungry (blinks, tummy rumbles), sleep, plus puppy eyes and happy for a few seconds.
 * It always breathes. Movement is only breathing, blinking and a little hop when happy: the cat never walks around.
 */
export function CatDisplay({
  state,
  onPress,
  reaction = null,
  width = 230,
}: Props) {
  const reduceMotion = useReducedMotion();
  const k = width / CAT_CANVAS.w;
  const height = CAT_CANVAS.h * k;
  const box = { w: width, h: height };
  const asleep = state.cat.sleepingUntil !== null;

  // --- which picture ---
  const [override, setOverride] = useState<"puppy" | "happy" | null>(null);
  useEffect(() => {
    if (!reaction) return;
    setOverride(reaction.kind);
    const t = setTimeout(() => setOverride(null), REACTION_MS[reaction.kind]);
    return () => clearTimeout(t);
  }, [reaction]);
  const pose: CatPose = asleep ? "sleep" : (override ?? getBasePose(state.cat));

  // --- blinking (idle and hungry only) ---
  const [blinking, setBlinking] = useState(false);
  const canBlink = pose === "idle" || pose === "hungry";
  useEffect(() => {
    setBlinking(false);
    if (!canBlink) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      timer = setTimeout(
        () => {
          if (!alive) return;
          setBlinking(true);
          timer = setTimeout(() => {
            if (!alive) return;
            setBlinking(false);
            next();
          }, 140);
        },
        2500 + Math.random() * 3000,
      );
    };
    next();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [canBlink, pose]);

  // --- breathing: the picture stretches a tiny bit taller, keeping its feet on the floor ---
  const breath = useSharedValue(0);
  useEffect(() => {
    cancelAnimation(breath);
    breath.value = 0;
    if (reduceMotion) return;
    const ms = pose === "sleep" ? 3400 : pose === "hungry" ? 2000 : 2600;
    breath.value = withRepeat(
      withTiming(1, { duration: ms, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    return () => cancelAnimation(breath);
  }, [pose, reduceMotion, breath]);

  // --- little hop while happy ---
  const hop = useSharedValue(0);
  useEffect(() => {
    cancelAnimation(hop);
    hop.value = 0;
    if (pose === "happy" && !reduceMotion)
      hop.value = withRepeat(
        withSequence(
          withTiming(-9, { duration: 240, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 240, easing: Easing.in(Easing.quad) }),
          withTiming(0, { duration: 300 }),
        ),
        -1,
      );
    return () => cancelAnimation(hop);
  }, [pose, reduceMotion, hop]);

  const amp = pose === "sleep" ? 0.03 : 0.022;
  const groundFromCentre = CAT_GROUND_Y * k - height / 2;
  const groupStyle = useAnimatedStyle(() => {
    const s = 1 + breath.value * amp;
    return {
      transform: [
        { translateY: hop.value - (s - 1) * groundFromCentre },
        { scaleY: s },
        { scaleX: 1 - breath.value * amp * 0.35 },
      ],
    };
  });

  // --- outfits: placeholders (emoji or images) positioned for the current picture ---
  const anchors = CAT_ANCHORS[pose];
  const worn = [
    { icon: getItem(state.equipped.head)?.icon, at: anchors.hat, size: 0.17 },
    { icon: getItem(state.equipped.neck)?.icon, at: anchors.neck, size: 0.1 },
    { icon: getItem(state.equipped.top)?.icon, at: anchors.top, size: 0.15 },
  ];

  return (
    <View style={{ width, height }}>
      {/* the coral rug the cat sits on */}
      <View
        style={[
          styles.rug,
          {
            left: 100 * k,
            top: 428 * k,
            width: 440 * k,
            height: 46 * k,
            borderRadius: 23 * k,
          },
        ]}
      >
        <SketchBorder radius={23 * k} />
      </View>
      <PressableScale
        onPress={onPress}
        scaleTo={0.97}
        style={{ width, height }}
        accessibilityRole="button"
        accessibilityLabel={`Pet ${state.cat.name}`}
      >
        <Animated.View style={[{ width, height }, groupStyle]}>
          <Layer {...box} src={CAT_IMAGES.idle} visible={pose === "idle"} />
          <Layer
            {...box}
            src={CAT_IMAGES.idleBlink}
            visible={pose === "idle" && blinking}
            instant
          />
          <Layer {...box} src={CAT_IMAGES.hungry} visible={pose === "hungry"} />
          <Layer
            {...box}
            src={CAT_IMAGES.hungryBlink}
            visible={pose === "hungry" && blinking}
            instant
          />
          <Rumble {...box} visible={pose === "hungry"} still={reduceMotion} />
          <Layer {...box} src={CAT_IMAGES.puppy} visible={pose === "puppy"} />
          <Sparkles
            {...box}
            src={CAT_IMAGES.puppySparkles}
            visible={pose === "puppy"}
            still={reduceMotion}
          />
          <Layer {...box} src={CAT_IMAGES.happy} visible={pose === "happy"} />
          <Sparkles
            {...box}
            src={CAT_IMAGES.happySparkles}
            visible={pose === "happy"}
            still={reduceMotion}
          />
          <Layer {...box} src={CAT_IMAGES.sleep} visible={pose === "sleep"} />
          {worn.map((w, i) =>
            w.icon ? (
              <View
                key={i}
                pointerEvents="none"
                style={{
                  position: "absolute",
                  left: w.at[0] * k - (width * w.size) / 2,
                  top: w.at[1] * k - (width * w.size) / 2,
                }}
              >
                <Illustration icon={w.icon} size={width * w.size} />
              </View>
            ) : null,
          )}
        </Animated.View>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  rug: { position: "absolute", backgroundColor: colors.coral },
});
