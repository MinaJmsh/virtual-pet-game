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

/** Swipe detection. Default: one swipe per touch. `continuous`: keeps firing as the finger changes direction without lifting. */
export function useSwipe(onSwipe: (dir: Dir) => void, opts?: { continuous?: boolean }) {
  const cb = useRef(onSwipe);
  cb.current = onSwipe;
  const cont = useRef(!!opts?.continuous);
  const done = useRef(false);
  const base = useRef({ x: 0, y: 0 });
  return useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          done.current = false;
          base.current = { x: 0, y: 0 };
        },
        onPanResponderMove: (_, g) => {
          const dx = g.dx - base.current.x;
          const dy = g.dy - base.current.y;
          if (done.current || Math.max(Math.abs(dx), Math.abs(dy)) < (cont.current ? 14 : 22)) return;
          if (cont.current) base.current = { x: g.dx, y: g.dy };
          else done.current = true;
          cb.current(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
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
