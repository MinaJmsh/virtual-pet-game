import { CAT_ANCHORS, CAT_CANVAS, CAT_IMAGES } from "@/data/catSprites";
import React from "react";
import { Image, View } from "react-native";

export type MiniPose = "idle" | "happy" | "hungry";
const SRC = { idle: CAT_IMAGES.idle, happy: CAT_IMAGES.happy, hungry: CAT_IMAGES.hungry };

/** The whole pet, at a given width. */
export function CatBody({ pose, width }: { pose: MiniPose; width: number }) {
  if (width <= 0) return null;
  return <Image source={SRC[pose]} resizeMode="contain" style={{ width, height: (width * CAT_CANVAS.h) / CAT_CANVAS.w }} />;
}

// The head is cut out of the same picture. Box size and offsets (canvas px, from the hat anchor): tweak if the crop looks off.
const HEAD = { w: 250, h: 235, dx: -125, dy: -85 };

/** Just the pet's head, cut from the full picture. `size` = width on screen. */
export function CatHead({ pose, size }: { pose: MiniPose; size: number }) {
  if (size <= 0) return null;
  const k = size / HEAD.w;
  const [ax, ay] = CAT_ANCHORS[pose === "happy" ? "happy" : "idle"].hat;
  return (
    <View style={{ width: size, height: HEAD.h * k, overflow: "hidden" }}>
      <Image
        source={SRC[pose]}
        resizeMode="stretch"
        style={{ position: "absolute", width: CAT_CANVAS.w * k, height: CAT_CANVAS.h * k, left: -(ax + HEAD.dx) * k, top: -(ay + HEAD.dy) * k }}
      />
    </View>
  );
}
