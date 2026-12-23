import { CAT_CANVAS, CAT_IMAGES } from "@/data/catSprites";
import { useGame } from "@/game/GameContext";
import React from "react";
import { Image, View } from "react-native";

export type MiniPose = "idle" | "happy" | "hungry";
const HAT = { idle: [320, 204], happy: [320, 174] };

/** The whole pet, at a given width. */
export function CatBody({ pose, width }: { pose: MiniPose; width: number }) {
  const images = CAT_IMAGES[useGame().state.skin];
  if (width <= 0) return null;
  return <Image source={images[pose]} resizeMode="contain" style={{ width, height: (width * CAT_CANVAS.h) / CAT_CANVAS.w }} />;
}

// The head is cut out of the same picture. Box size and offsets (canvas px, from the hat anchor): tweak if the crop looks off.
const HEAD = { w: 250, h: 235, dx: -125, dy: -85 };

/** Just the pet's head, cut from the full picture. `size` = width on screen. */
export function CatHead({ pose, size }: { pose: MiniPose; size: number }) {
  const images = CAT_IMAGES[useGame().state.skin];
  if (size <= 0) return null;
  const k = size / HEAD.w;
  const [ax, ay] = HAT[pose === "happy" ? "happy" : "idle"];
  return (
    <View style={{ width: size, height: HEAD.h * k, overflow: "hidden" }}>
      <Image
        source={images[pose]}
        resizeMode="stretch"
        style={{ position: "absolute", width: CAT_CANVAS.w * k, height: CAT_CANVAS.h * k, left: -(ax + HEAD.dx) * k, top: -(ay + HEAD.dy) * k }}
      />
    </View>
  );
}
