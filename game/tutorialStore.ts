// Remembers which tutorials the player has already seen.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

const KEY = "tutorials-seen-v1";
let seen: string[] | null = null; // null = still loading
let loading = false;
const listeners = new Set<() => void>();

function update(next: string[]) {
  seen = next;
  listeners.forEach((l) => l());
  AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
}

function subscribe(l: () => void) {
  listeners.add(l);
  if (!loading) {
    loading = true;
    AsyncStorage.getItem(KEY)
      .then((json) => (json ? JSON.parse(json) : []))
      .catch(() => [])
      .then((list) => {
        seen = list;
        listeners.forEach((fn) => fn());
      });
  }
  return () => {
    listeners.delete(l);
  };
}
const snapshot = () => seen;

export const useSeenTutorials = () => useSyncExternalStore(subscribe, snapshot, snapshot);
export const markTutorialSeen = (id: string) => update([...(seen ?? []), id]);
