import { IconSource } from "@/components/cozy/Illustration";
import { DRYER_ICON, SHAMPOO_ICON, SHOWER_ICON } from "@/data/uiIcons";

export interface BathStep {
  key: string;
  title: string;
  hint: string;
  tool: IconSource; // icon (see components/cozy/Illustration.tsx)
  cloud: "bubbles" | "drops"; // what is shown around the cat
  cloudGrows: boolean; // true: cloud grows with progress, false: it fades away
}

export const BATH_STEPS: BathStep[] = [
  { key: "shampoo", title: "Shampoo", hint: "Drag the shampoo to your cat and rub!", tool: SHAMPOO_ICON, cloud: "bubbles", cloudGrows: true },
  { key: "shower", title: "Shower", hint: "Drag the shower over your cat to rinse", tool: SHOWER_ICON, cloud: "bubbles", cloudGrows: false },
  { key: "dryer", title: "Dryer", hint: "Rub with the dryer to dry your cat", tool: DRYER_ICON, cloud: "drops", cloudGrows: false },
];
