// All "how to play" texts live here, so you can reword them without touching any screen.
import { IconSource } from "@/components/cozy/Illustration";

export interface TutorialPage {
  title: string;
  text: string;
  icon?: IconSource; // without an icon the page shows your cat
}

export const TUTORIALS = {
  welcome: [
    { title: "Welcome home!", text: "This is Mochi, your new kitten. Let's learn how to take care of each other." },
    { icon: "fa:heart@accentRed", title: "Keep Mochi happy", text: "The four bars show hunger, energy, hygiene and happiness. They drop slowly over time." },
    { icon: "fa:hand-pointer", title: "Say hello", text: "Tap Mochi to pet. Use the arrows to walk between the kitchen, playroom, bathroom and bedroom." },
    { icon: "fa:coins", title: "Coins and levels", text: "Play games and care for Mochi to earn coins and XP. New levels unlock more in the shop." },
    { icon: "fa:bag-shopping", title: "Make it yours", text: "Spend coins in the shop on food, furniture and new fur colours. Have fun!" },
  ],
  kitchen: [
    { icon: "fa:utensils", title: "Kitchen", text: "Press Cook and pick a recipe. Cooking uses your ingredients." },
    { icon: "fa:hand-pointer", title: "Dinner time", text: "Drag a cooked dish from the shelf onto Mochi to feed." },
  ],
  playroom: [
    { icon: "fa:gamepad", title: "Playroom", text: "Open the games from the bar below to win coins." },
  ],
  bathroom: [
    { icon: "fa:bath", title: "Bath time", text: "Drag the shampoo onto Mochi and rub until the bar is full." },
    { icon: "fa:shower", title: "Rinse and dry", text: "Next use the shower, then the dryer. All clean!" },
  ],
  bedroom: [
    { icon: "fa:moon", title: "Bedroom", text: "Put Mochi to sleep to get energy back. Wake up any time, or just leave the room." },
  ],
  decorate: [
    { icon: "fa:couch", title: "Decorate", text: "Tap furniture you own to place it, then drag it wherever you like." },
    { icon: "fa:bag-shopping", title: "Want more?", text: "New furniture is waiting in the shop." },
  ],
  fruit: [
    { icon: "fa:hand-pointer", title: "Aim and drop", text: "Slide to aim, then lift your finger to drop the ball." },
    { icon: "fa:paw@accentRed", title: "Merge twins", text: "Two balls with the same cat become a bigger one. Keep the jar below the dotted line." },
  ],
  catch: [
    { icon: "fa:hand-pointer", title: "Slide to move", text: "Slide your finger to move Mochi under the falling snacks." },
    { icon: "fa:heart@accentRed", title: "Watch your hearts", text: "Dodge the chili and don't miss snacks. Catches in a row build a combo." },
  ],
  stack: [
    { icon: "fa:hand-pointer", title: "Tap to drop", text: "Tap to drop each pancake. Whatever hangs over the edge is cut off." },
    { icon: "fa:star@gold", title: "Be perfect", text: "Three perfect drops in a row make your pancake wider again." },
  ],
  merge: [
    { icon: "fa:hand-pointer", title: "Swipe", text: "Swipe to slide every tile. Two matching snacks merge into a better one." },
    { icon: "fa:rotate-left", title: "One undo", text: "The game ends when nothing can move. You may undo once." },
  ],
  memory: [
    { icon: "fa:clone", title: "Remember", text: "Look closely at the dishes before the cards flip over." },
    { icon: "fa:stopwatch", title: "Find the pairs", text: "Match every pair before time runs out. Spare seconds score extra." },
  ],
} satisfies Record<string, TutorialPage[]>;

export type TutorialId = keyof typeof TUTORIALS;
