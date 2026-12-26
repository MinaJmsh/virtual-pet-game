import { useGame } from "@/game/GameContext";
import { clearReminders, scheduleReminders } from "@/game/reminders";
import { useEffect, useRef } from "react";
import { AppState } from "react-native";

/** Plans reminders when the app is closed, and clears them while it is open. */
export function Reminders() {
  const { state } = useGame();
  const latest = useRef(state);
  latest.current = state;

  useEffect(() => {
    clearReminders();
    const sub = AppState.addEventListener("change", (status) => {
      if (status === "background") scheduleReminders(latest.current);
      else if (status === "active") clearReminders();
    });
    return () => sub.remove();
  }, []);

  return null;
}
