import { useGame } from "@/game/GameContext";
import { usePathname } from "expo-router";
import { useEffect } from "react";
import { initSound, setTrack } from "./sound";

const GAME_ROUTES = ["/catch", "/fishing", "/fruit", "/memory", "/merge", "/stack", "/trail"];

/** Picks the background music: mini games, sleeping cat, or everything else. */
export function MusicDirector() {
  const path = usePathname();
  const asleep = useGame().state.cat.sleepingUntil !== null;

  useEffect(() => {
    initSound();
  }, []);
  useEffect(() => {
    setTrack(GAME_ROUTES.includes(path) ? "play" : asleep ? "sleep" : "home");
  }, [path, asleep]);

  return null;
}
