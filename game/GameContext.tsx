import { claimGift, claimWish, trackWish, WishEvent } from "./daily";
import { playSfx, SfxName } from "@/audio/sound";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState } from "react-native";
import * as actions from "./careActions";
import { TICK_MS } from "./config";
import { applyElapsed } from "./needs";
import { loadGame, saveGame } from "./storage";
import { ActionResult, GameState, RoomId, SkinId } from "./types";

interface GameApi {
  state: GameState;
  cook: (recipeId: string) => ActionResult;
  feedMeal: (recipeId: string) => ActionResult;
  bathe: () => ActionResult;
  pet: () => ActionResult;
  toggleSleep: () => ActionResult;
  buy: (itemId: string) => ActionResult;
  buyIngredient: (id: string) => ActionResult;
  buySkin: (id: SkinId) => ActionResult;
  wearSkin: (id: SkinId) => ActionResult;
  togglePlace: (itemId: string, room: RoomId) => ActionResult;
  claimReward: (coins: number, fish?: number) => ActionResult;
  selectRoom: (room: RoomId) => void;
  claimGift: () => ActionResult;
  claimWish: (id: WishEvent) => ActionResult;
  placeFurniture: (
    itemId: string,
    room: RoomId,
    col: number,
    row: number,
  ) => ActionResult;
  removeFurniture: (itemId: string, room: RoomId) => ActionResult;
}

const GameContext = createContext<GameApi | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GameState | null>(null);
  const ref = useRef<GameState | null>(null);

  const commit = useCallback((next: GameState) => {
    ref.current = next;
    setState(next);
    saveGame(next);
  }, []);

  const tick = useCallback(() => {
    if (ref.current) commit(applyElapsed(ref.current, Date.now()));
  }, [commit]);

  // Load once, then catch up on offline time.
  useEffect(() => {
    loadGame().then((saved) => commit(applyElapsed(saved, Date.now())));
  }, [commit]);

  // Keep time moving while the app is open and when it returns to the foreground.
  useEffect(() => {
    const id = setInterval(tick, TICK_MS);
    const sub = AppState.addEventListener("change", (status) => {
      if (status === "active") tick();
      else if (ref.current) saveGame(ref.current);
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [tick]);

  const run = useCallback(
    (
      fn: (s: GameState, now: number) => ActionResult,
      sound?: SfxName,
      wish?: WishEvent, // counts towards a daily wish when the action works
    ): ActionResult => {
      const now = Date.now();
      const base = applyElapsed(ref.current as GameState, now);
      const result = fn(base, now);
      commit(result.ok && wish ? trackWish(result.state, wish, now) : result.state);
      if (result.ok) {
        if (sound) playSfx(sound);
      } else if (result.message) playSfx("error");
      return result;
    },
    [commit],
  );

  const api = useMemo<GameApi | null>(() => {
    if (!state) return null;
    return {
      state,
      cook: (id) => run((s) => actions.cook(s, id), "cook", "cook"),
      feedMeal: (id) => run((s) => actions.feedMeal(s, id), "eat", "feed"),
      bathe: () => run((s) => actions.bathe(s), "sparkle", "bath"),
      pet: () => {
        const r = run((s, now) => actions.pet(s, now), "purr", "pet");
        if (r.ok) playSfx("meow");
        return r;
      },
      toggleSleep: () => {
        const r = run((s, now) => {
          const res = actions.toggleSleep(s, now);
          const tucked = res.ok && res.state.cat.sleepingUntil !== null;
          return tucked ? { ...res, state: trackWish(res.state, "sleep", now) } : res;
        });
        if (r.ok) playSfx(r.state.cat.sleepingUntil === null ? "wake" : "sleep");
        return r;
      },
      buy: (id) => run((s) => actions.buy(s, id), "coin"),
      buyIngredient: (id) => run((s) => actions.buyIngredient(s, id), "coin"),
      buySkin: (id) => run((s) => actions.buySkin(s, id), "coin"),
      wearSkin: (id) => run((s) => actions.useSkin(s, id), "sparkle"),
      togglePlace: (id, room) => run((s) => actions.togglePlace(s, id, room), "place"),
      placeFurniture: (id, room, col, row) =>
        run((s) => actions.placeFurniture(s, id, room, col, row), "place"),
      removeFurniture: (id, room) =>
        run((s) => actions.removeFurniture(s, id, room), "pop"),
      claimReward: (coins, fish) =>
        run((s) => actions.claimReward(s, coins, fish), undefined, coins > 0 ? "play" : undefined),
      claimGift: () => run((s, now) => claimGift(s, now), "coin"),
      claimWish: (id) => run((s, now) => claimWish(s, id, now), "coin"),
      selectRoom: (room) => {
        playSfx("whoosh");
        commit({
          ...applyElapsed(ref.current as GameState, Date.now()),
          selectedRoom: room,
        });
      },
    };
  }, [state, run, commit]);

  if (!api) return null; // still loading the save
  return <GameContext.Provider value={api}>{children}</GameContext.Provider>;
}

export function useGame(): GameApi {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used inside <GameProvider>");
  return ctx;
}
