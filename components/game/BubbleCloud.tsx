import { Illustration } from "@/components/cozy/Illustration";
import { CAT_CANVAS } from "@/data/catSprites";
import { BUBBLE_IMAGE, DROP_IMAGE } from "@/data/bathIcons";
import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";

// The area of the cat's body on the shared cat canvas, in canvas px. Tweak if the cloud looks off.
const BODY = { x: 320, y: 315, rx: 115, ry: 120 };
const COUNT = 8;

interface Spot {
  x: number;
  y: number;
  size: number; // canvas px
}

/** Random spots inside the body oval, kept apart so they don't pile up on each other. */
function randomSpots(): Spot[] {
  const spots: Spot[] = [];
  let gap = 80;
  while (spots.length < COUNT) {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.sqrt(Math.random()); // even spread over the oval
    const x = BODY.x + Math.cos(angle) * dist * BODY.rx;
    const y = BODY.y + Math.sin(angle) * dist * BODY.ry;
    if (spots.every((s) => Math.hypot(s.x - x, s.y - y) >= gap))
      spots.push({ x, y, size: 60 + Math.random() * 35 });
    else gap *= 0.98; // getting crowded: allow them a bit closer
  }
  return spots;
}

/** Shows the first `count` bubbles (or water drops) at random places on the cat. */
export function BubbleCloud({
  kind,
  count,
  width,
}: {
  kind: "bubbles" | "drops";
  count: number;
  width: number; // on-screen width of the cat picture
}) {
  // New places for each wash, and again when the bubbles turn into drops.
  const spots = useMemo(randomSpots, [kind]);
  const k = width / CAT_CANVAS.w;
  const icon = kind === "bubbles" ? BUBBLE_IMAGE : DROP_IMAGE;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {spots.slice(0, count).map(({ x, y, size }, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: (x - size / 2) * k,
            top: (y - size / 2) * k,
          }}
        >
          <Illustration icon={icon} size={size * k} />
        </View>
      ))}
    </View>
  );
}
