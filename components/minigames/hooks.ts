import { useEffect, useMemo, useRef, useState } from "react";
import { PanResponder } from "react-native";
import { Dir } from "@/game/minigames/logic";

/** Calls `step(seconds)` every frame and re-renders. Long pauses are clamped so nothing teleports. */
export function useLoop(step: (dt: number) => void, active = true) {
  const [, setFrame] = useState(0);
  const fn = useRef(step);
  fn.current = step;
  useEffect(() => {
    if (!active) return;
    let id = 0;
    let last: number | null = null;
    const tick = (t: number) => {
      const dt = last === null ? 0 : Math.min(0.05, (t - last) / 1000);
      last = t;
      fn.current(dt);
      setFrame((f) => f + 1);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [active]);
}

/** Swipe detection: fires once per swipe, as soon as the finger has travelled far enough. */
export function useSwipe(onSwipe: (dir: Dir) => void) {
  const cb = useRef(onSwipe);
  cb.current = onSwipe;
  const done = useRef(false);
  return useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          done.current = false;
        },
        onPanResponderMove: (_, g) => {
          if (done.current || Math.max(Math.abs(g.dx), Math.abs(g.dy)) < 22) return;
          done.current = true;
          cb.current(
            Math.abs(g.dx) > Math.abs(g.dy)
              ? g.dx > 0 ? "right" : "left"
              : g.dy > 0 ? "down" : "up",
          );
        },
      }).panHandlers,
    [],
  );
}

export function useArea() {
  const [area, setArea] = useState({ w: 0, h: 0 });
  const onLayout = (e: { nativeEvent: { layout: { width: number; height: number } } }) =>
    setArea({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
  return [area, onLayout] as const;
}
