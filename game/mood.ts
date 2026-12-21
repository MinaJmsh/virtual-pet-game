import { CatPose } from "@/data/catSprites";
import { CatState } from "./types";

// Hunger at or below this shows the hungry picture.
export const HUNGRY_BELOW = 35;

/** The picture the cat shows when nothing special is happening. (Petting and washing add short "puppy eyes" / "happy" moments on top.) */
export function getBasePose(cat: CatState): CatPose {
  if (cat.sleepingUntil !== null) return "sleep";
  if (cat.needs.hunger <= HUNGRY_BELOW) return "hungry";
  return "idle";
}
