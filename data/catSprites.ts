import { SkinId } from "@/game/types";
import { ImageSourcePropType } from "react-native";

/** Every cat picture is drawn on the same canvas, with the head the same size and the feet on the same line,
 *  so switching pictures never makes the cat jump or change size. */
export const CAT_CANVAS = { w: 640, h: 480 };
export const CAT_GROUND_Y = 450; // where the paws touch the floor, in canvas px

export type CatPose = "idle" | "hungry" | "sleep" | "puppy" | "happy";

// Effects drawn on top of any skin.
export const CAT_FX = {
  hungryRumble: require("../assets/cat/CatHungryRumble.webp"),
  puppySparkles: require("../assets/cat/CatPuppySparkles.webp"),
  happySparkles: require("../assets/cat/CatHappySparkles.webp"),
};

export type CatImages = Record<"idle" | "idleBlink" | "hungry" | "hungryBlink" | "puppy" | "happy" | "sleep" | "thumb", ImageSourcePropType>;

export const CAT_IMAGES: Record<SkinId, CatImages> = {
  orange: {
    idle: require("../assets/cat/orange/CatIdle.webp"),
    idleBlink: require("../assets/cat/orange/CatIdleBlink.webp"),
    hungry: require("../assets/cat/orange/CatHungry.webp"),
    hungryBlink: require("../assets/cat/orange/CatHungryBlink.webp"),
    puppy: require("../assets/cat/orange/CatPuppyEyes.webp"),
    happy: require("../assets/cat/orange/CatHappy.webp"),
    sleep: require("../assets/cat/orange/CatSleep.webp"),
    thumb: require("../assets/cat/orange/CatThumb.webp"),
  },
  gray: {
    idle: require("../assets/cat/gray/CatIdle.webp"),
    idleBlink: require("../assets/cat/gray/CatIdleBlink.webp"),
    hungry: require("../assets/cat/gray/CatHungry.webp"),
    hungryBlink: require("../assets/cat/gray/CatHungryBlink.webp"),
    puppy: require("../assets/cat/gray/CatPuppyEyes.webp"),
    happy: require("../assets/cat/gray/CatHappy.webp"),
    sleep: require("../assets/cat/gray/CatSleep.webp"),
    thumb: require("../assets/cat/gray/CatThumb.webp"),
  },
  calico: {
    idle: require("../assets/cat/calico/CatIdle.webp"),
    idleBlink: require("../assets/cat/calico/CatIdleBlink.webp"),
    hungry: require("../assets/cat/calico/CatHungry.webp"),
    hungryBlink: require("../assets/cat/calico/CatHungryBlink.webp"),
    puppy: require("../assets/cat/calico/CatPuppyEyes.webp"),
    happy: require("../assets/cat/calico/CatHappy.webp"),
    sleep: require("../assets/cat/calico/CatSleep.webp"),
    thumb: require("../assets/cat/calico/CatThumb.webp"),
  },
  tabby: {
    idle: require("../assets/cat/tabby/CatIdle.webp"),
    idleBlink: require("../assets/cat/tabby/CatIdleBlink.webp"),
    hungry: require("../assets/cat/tabby/CatHungry.webp"),
    hungryBlink: require("../assets/cat/tabby/CatHungryBlink.webp"),
    puppy: require("../assets/cat/tabby/CatPuppyEyes.webp"),
    happy: require("../assets/cat/tabby/CatHappy.webp"),
    sleep: require("../assets/cat/tabby/CatSleep.webp"),
    thumb: require("../assets/cat/tabby/CatThumb.webp"),
  },
  cocoa: {
    idle: require("../assets/cat/cocoa/CatIdle.webp"),
    idleBlink: require("../assets/cat/cocoa/CatIdleBlink.webp"),
    hungry: require("../assets/cat/cocoa/CatHungry.webp"),
    hungryBlink: require("../assets/cat/cocoa/CatHungryBlink.webp"),
    puppy: require("../assets/cat/cocoa/CatPuppyEyes.webp"),
    happy: require("../assets/cat/cocoa/CatHappy.webp"),
    sleep: require("../assets/cat/cocoa/CatSleep.webp"),
    thumb: require("../assets/cat/cocoa/CatThumb.webp"),
  },
  smoky: {
    idle: require("../assets/cat/smoky/CatIdle.webp"),
    idleBlink: require("../assets/cat/smoky/CatIdleBlink.webp"),
    hungry: require("../assets/cat/smoky/CatHungry.webp"),
    hungryBlink: require("../assets/cat/smoky/CatHungryBlink.webp"),
    puppy: require("../assets/cat/smoky/CatPuppyEyes.webp"),
    happy: require("../assets/cat/smoky/CatHappy.webp"),
    sleep: require("../assets/cat/smoky/CatSleep.webp"),
    thumb: require("../assets/cat/smoky/CatThumb.webp"),
  },
  spotty: {
    idle: require("../assets/cat/spotty/CatIdle.webp"),
    idleBlink: require("../assets/cat/spotty/CatIdleBlink.webp"),
    hungry: require("../assets/cat/spotty/CatHungry.webp"),
    hungryBlink: require("../assets/cat/spotty/CatHungryBlink.webp"),
    puppy: require("../assets/cat/spotty/CatPuppyEyes.webp"),
    happy: require("../assets/cat/spotty/CatHappy.webp"),
    sleep: require("../assets/cat/spotty/CatSleep.webp"),
    thumb: require("../assets/cat/spotty/CatThumb.webp"),
  },
  butter: {
    idle: require("../assets/cat/butter/CatIdle.webp"),
    idleBlink: require("../assets/cat/butter/CatIdleBlink.webp"),
    hungry: require("../assets/cat/butter/CatHungry.webp"),
    hungryBlink: require("../assets/cat/butter/CatHungryBlink.webp"),
    puppy: require("../assets/cat/butter/CatPuppyEyes.webp"),
    happy: require("../assets/cat/butter/CatHappy.webp"),
    sleep: require("../assets/cat/butter/CatSleep.webp"),
    thumb: require("../assets/cat/butter/CatThumb.webp"),
  },
  siamese: {
    idle: require("../assets/cat/siamese/CatIdle.webp"),
    idleBlink: require("../assets/cat/siamese/CatIdleBlink.webp"),
    hungry: require("../assets/cat/siamese/CatHungry.webp"),
    hungryBlink: require("../assets/cat/siamese/CatHungryBlink.webp"),
    puppy: require("../assets/cat/siamese/CatPuppyEyes.webp"),
    happy: require("../assets/cat/siamese/CatHappy.webp"),
    sleep: require("../assets/cat/siamese/CatSleep.webp"),
    thumb: require("../assets/cat/siamese/CatThumb.webp"),
  },
  moon: {
    idle: require("../assets/cat/moon/CatIdle.webp"),
    idleBlink: require("../assets/cat/moon/CatIdleBlink.webp"),
    hungry: require("../assets/cat/moon/CatHungry.webp"),
    hungryBlink: require("../assets/cat/moon/CatHungryBlink.webp"),
    puppy: require("../assets/cat/moon/CatPuppyEyes.webp"),
    happy: require("../assets/cat/moon/CatHappy.webp"),
    sleep: require("../assets/cat/moon/CatSleep.webp"),
    thumb: require("../assets/cat/moon/CatThumb.webp"),
  },
  cinnamon: {
    idle: require("../assets/cat/cinnamon/CatIdle.webp"),
    idleBlink: require("../assets/cat/cinnamon/CatIdleBlink.webp"),
    hungry: require("../assets/cat/cinnamon/CatHungry.webp"),
    hungryBlink: require("../assets/cat/cinnamon/CatHungryBlink.webp"),
    puppy: require("../assets/cat/cinnamon/CatPuppyEyes.webp"),
    happy: require("../assets/cat/cinnamon/CatHappy.webp"),
    sleep: require("../assets/cat/cinnamon/CatSleep.webp"),
    thumb: require("../assets/cat/cinnamon/CatThumb.webp"),
  },
  cloud: {
    idle: require("../assets/cat/cloud/CatIdle.webp"),
    idleBlink: require("../assets/cat/cloud/CatIdleBlink.webp"),
    hungry: require("../assets/cat/cloud/CatHungry.webp"),
    hungryBlink: require("../assets/cat/cloud/CatHungryBlink.webp"),
    puppy: require("../assets/cat/cloud/CatPuppyEyes.webp"),
    happy: require("../assets/cat/cloud/CatHappy.webp"),
    sleep: require("../assets/cat/cloud/CatSleep.webp"),
    thumb: require("../assets/cat/cloud/CatThumb.webp"),
  },
};

export interface Skin {
  id: SkinId;
  name: string;
  description: string;
  price: number;
}

export const SKINS: Skin[] = [
  { id: "orange", name: "Orange Tabby", description: "The classic stripy kitty.", price: 0 },
  { id: "gray", name: "Gray Cat", description: "A soft, smoky gray coat.", price: 150 },
  { id: "calico", name: "Calico", description: "Orange and cocoa patches on white.", price: 200 },
  { id: "tabby", name: "Silver Tabby", description: "Gray stripes with a white tummy.", price: 200 },
  { id: "cocoa", name: "Cocoa Cat", description: "Warm brown with golden eyes.", price: 250 },
  { id: "smoky", name: "Smoky Spots", description: "Gray fur with marmalade spots.", price: 220 },
  { id: "spotty", name: "Biscuit Spots", description: "White with a biscuit eye patch.", price: 220 },
  { id: "butter", name: "Butter Cream", description: "Soft cream on top, white below.", price: 220 },
  { id: "siamese", name: "Siamese", description: "Cream coat, dark points, blue eyes.", price: 280 },
  { id: "moon", name: "Moon Gray", description: "Misty gray with moon-yellow eyes.", price: 250 },
  { id: "cinnamon", name: "Cinnamon Tabby", description: "Bold stripes and brown socks.", price: 250 },
  { id: "cloud", name: "Cloud Patch", description: "White with little gray clouds.", price: 220 },
];
