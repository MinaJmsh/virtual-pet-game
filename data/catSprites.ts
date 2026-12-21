import { ImageSourcePropType } from "react-native";

/** Every cat picture is drawn on the same canvas, with the head the same size and the feet on the same line,
 *  so switching pictures never makes the cat jump or change size. */
export const CAT_CANVAS = { w: 640, h: 480 };
export const CAT_GROUND_Y = 450; // where the paws touch the floor, in canvas px

export type CatPose = "idle" | "hungry" | "sleep" | "puppy" | "happy";

export const CAT_IMAGES = {
  idle: require("../assets/cat/CatIdle.webp"),
  idleBlink: require("../assets/cat/CatIdleBlink.webp"),
  hungry: require("../assets/cat/CatHungry.webp"),
  hungryBlink: require("../assets/cat/CatHungryBlink.webp"),
  hungryRumble: require("../assets/cat/CatHungryRumble.webp"),
  puppy: require("../assets/cat/CatPuppyEyes.webp"),
  puppySparkles: require("../assets/cat/CatPuppySparkles.webp"),
  happy: require("../assets/cat/CatHappy.webp"),
  happySparkles: require("../assets/cat/CatHappySparkles.webp"),
  sleep: require("../assets/cat/CatSleep.webp"),
} satisfies Record<string, ImageSourcePropType>;

/** Where outfits sit on each picture, in canvas px (centre of the hat / neck item / top). Tweak if an outfit looks off. */
export const CAT_ANCHORS: Record<CatPose, { hat: [number, number]; neck: [number, number]; top: [number, number] }> = {
  idle: { hat: [320, 204], neck: [320, 319], top: [320, 387] },
  hungry: { hat: [320, 200], neck: [320, 316], top: [320, 386] },
  sleep: { hat: [274, 322], neck: [314, 421], top: [414, 401] },
  puppy: { hat: [320, 178], neck: [320, 307], top: [320, 381] },
  happy: { hat: [320, 174], neck: [320, 305], top: [320, 380] },
};
