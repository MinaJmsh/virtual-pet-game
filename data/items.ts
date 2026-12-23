import { IconSource } from "@/components/cozy/Illustration";
import { ItemCategory, RoomId } from "@/game/types";
import { BATHROOM_FURNITURE } from "./bathroomFurniture";
import { BEDROOM_FURNITURE } from "./bedroomFurniture";
import { KITCHEN_FURNITURE } from "./kitchenFurniture";
import { PLAYROOM_FURNITURE } from "./playroomFurniture";

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  icon: IconSource;
  category: ItemCategory;
  price: number;
  room?: RoomId; // furniture/decor belongs to one room
}

/** Turns a room's free-placement furniture list into shop items. */
const furnitureItems = (
  list: {
    id: string;
    name: string;
    description: string;
    icon: IconSource;
    price: number;
  }[],
  room: RoomId,
): ShopItem[] =>
  list.map((f) => ({
    id: f.id,
    name: f.name,
    description: f.description,
    icon: f.icon,
    category: "furniture",
    price: f.price,
    room,
  }));

export const SHOP_ITEMS: ShopItem[] = [

  // furniture: every room uses free placement on a grid
  ...furnitureItems(KITCHEN_FURNITURE, "kitchen"),
  ...furnitureItems(PLAYROOM_FURNITURE, "playroom"),
  ...furnitureItems(BATHROOM_FURNITURE, "bathroom"),
  ...furnitureItems(BEDROOM_FURNITURE, "bedroom"),
];

export const getItem = (id: string | null | undefined) =>
  SHOP_ITEMS.find((i) => i.id === id);
