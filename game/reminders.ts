// Gentle on-device reminders. Nothing is sent from a server.
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { useSyncExternalStore } from "react";
import { Platform } from "react-native";
import { DECAY_PER_HOUR } from "./config";
import { GameState } from "./types";

const KEY = "reminders-on-v1";
const HUNGRY_AT = 30;

// Expo Go on Android can't use notifications, and web doesn't have them.
export const remindersSupported =
  Platform.OS !== "web" && !(Platform.OS === "android" && Constants.executionEnvironment === "storeClient");

// Loaded only when supported, so importing this file never crashes Expo Go.
const lib = (): typeof import("expo-notifications") => require("expo-notifications");

let on: boolean | null = null; // null = never chosen
const listeners = new Set<() => void>();
const loaded = AsyncStorage.getItem(KEY)
  .then((v) => {
    on = v === null ? null : v === "1";
    listeners.forEach((l) => l());
  })
  .catch(() => {});

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const snapshot = () => on;
export const useRemindersOn = () => useSyncExternalStore(subscribe, snapshot, snapshot) === true;

function save(value: boolean) {
  on = value;
  listeners.forEach((l) => l());
  AsyncStorage.setItem(KEY, value ? "1" : "0").catch(() => {});
}

export async function setReminders(value: boolean) {
  if (!remindersSupported) return;
  try {
    if (!value) {
      save(false);
      await lib().cancelAllScheduledNotificationsAsync();
      return;
    }
    const N = lib();
    if (Platform.OS === "android")
      await N.setNotificationChannelAsync("cat", { name: "Cat reminders", importance: N.AndroidImportance.DEFAULT });
    const { granted } = await N.requestPermissionsAsync();
    save(granted);
  } catch {
    save(false);
  }
}

/** Asks once, and only if the player has never chosen. */
export async function offerReminders() {
  await loaded;
  if (on === null) await setReminders(true);
}

/** Nobody wants to be woken up: move night-time reminders to 9 in the morning. */
function polite(time: number) {
  const d = new Date(time);
  if (d.getHours() >= 22) d.setDate(d.getDate() + 1);
  if (d.getHours() >= 22 || d.getHours() < 9) d.setHours(9, 0, 0, 0);
  return d;
}

export async function clearReminders() {
  if (!remindersSupported) return;
  try {
    await lib().cancelAllScheduledNotificationsAsync();
  } catch {
    // reminders are a bonus, never an error
  }
}

/** Called when the player leaves the app. */
export async function scheduleReminders(state: GameState) {
  await loaded;
  if (!remindersSupported || !on) return;
  try {
    const N = lib();
    await N.cancelAllScheduledNotificationsAsync();
    const name = state.cat.name;
    const hour = 3_600_000;
    const hungryIn = Math.max(2, (state.cat.needs.hunger - HUNGRY_AT) / DECAY_PER_HOUR.hunger);
    const list: [number, string, string][] = [
      [hungryIn, `${name} is hungry…`, "A little snack would make my day 🐾"],
      [24, "A gift is waiting 🎁", `Come say hi to ${name} and keep your streak.`],
      [72, `${name} misses you`, "Come back for a cuddle."],
    ];
    for (const [hours, title, body] of list) {
      await N.scheduleNotificationAsync({
        content: { title, body },
        trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: polite(Date.now() + hours * hour), channelId: "cat" },
      });
    }
  } catch {
    // reminders are a bonus, never an error
  }
}
