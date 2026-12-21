// Small shared animations (React Native's own Animated, so they run on the native thread).
import React, { ReactNode, useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleProp, ViewStyle } from "react-native";

/** Pops its content in, and again every time `trigger` changes. */
export function Pop({ trigger, delay = 0, from = 0.5, style, children }: {
  trigger?: unknown;
  delay?: number;
  from?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    v.setValue(0);
    const a = Animated.spring(v, { toValue: 1, delay, friction: 5, tension: 160, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [trigger, delay, v]);
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [from, 1] });
  return <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>;
}

/** A card that turns over: it narrows to nothing, swaps sides, then widens again. Shakes on `wrong`, hops on `done`. */
export function FlipCard({ up, wrong, done, front, back }: {
  up: boolean;
  wrong: boolean;
  done: boolean;
  front: ReactNode;
  back: ReactNode;
}) {
  const [shown, setShown] = useState(up);
  const turn = useRef(new Animated.Value(1)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (up === shown) {
      Animated.timing(turn, { toValue: 1, duration: 110, useNativeDriver: true }).start();
      return;
    }
    Animated.timing(turn, { toValue: 0, duration: 110, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(
      ({ finished }) => finished && setShown(up),
    );
  }, [up, shown, turn]);

  useEffect(() => {
    if (!wrong) return;
    Animated.sequence(
      [0, 7, -7, 5, -5, 0].map((x, i) =>
        Animated.timing(shake, { toValue: x, duration: i ? 55 : 260, useNativeDriver: true }),
      ),
    ).start();
  }, [wrong, shake]);

  useEffect(() => {
    if (!done) return;
    Animated.sequence([
      Animated.timing(hop, { toValue: 1.12, duration: 140, useNativeDriver: true }),
      Animated.spring(hop, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
  }, [done, hop]);

  return (
    <Animated.View style={{ flex: 1, transform: [{ translateX: shake }, { scale: hop }, { scaleX: turn }] }}>
      {shown ? front : back}
    </Animated.View>
  );
}
