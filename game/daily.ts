// Daily gift and daily wishes. Change the numbers here to rebalance.
import { ActionResult, Daily, GameState } from "./types";

/** Coins for day 1, 2 ... 7 of a streak; then it starts again at day 1. */
export const GIFT_COINS = [20, 25, 30, 35, 40, 50, 100];
export const WISH_COINS = 15;
export const WISH_XP = 5;

export type WishEvent = "feed" | "bath" | "pet" | "cook" | "sleep" | "play";

export const WISHES: Record<WishEvent, { text: string; goal: number; icon: string }> = {
  play: { text: "Play 2 games", goal: 2, icon: "fa:gamepad" },
  feed: { text: "Feed me a dish", goal: 1, icon: "fa:utensils" },
  cook: { text: "Cook something", goal: 1, icon: "fa:fire-burner" },
  bath: { text: "Give me a bath", goal: 1, icon: "fa:bath" },
  pet: { text: "Pet me 10 times", goal: 10, icon: "fa:hand-pointer" },
  sleep: { text: "Tuck me in", goal: 1, icon: "fa:moon" },
};

export const emptyDaily = (): Daily => ({ giftDay: "", streak: 0, day: "", progress: {}, claimed: [] });

/** The player's local date, like "2026-12-26". */
export function dayKey(date: Date) {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

function yesterdayKey(now: number) {
  const d = new Date(now);
  d.setDate(d.getDate() - 1);
  return dayKey(d);
}

/** Three wishes per day: always a game, plus two that change with the date. */
export function wishesFor(day: string): WishEvent[] {
  const others: WishEvent[] = ["feed", "cook", "bath", "pet", "sleep"];
  let seed = [...day].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
  const picked: WishEvent[] = ["play"];
  while (picked.length < 3) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    picked.push(others.splice((seed >>> 8) % others.length, 1)[0]);
  }
  return picked;
}

/** Today's wish progress (empty again on a new day). */
export function today(daily: Daily, now: number): Daily {
  const day = dayKey(new Date(now));
  return daily.day === day ? daily : { ...daily, day, progress: {}, claimed: [] };
}

// "<" rather than "!==": turning the phone clock back doesn't give a second gift.
export const giftReady = (daily: Daily, now: number) => daily.giftDay < dayKey(new Date(now));

/** The streak day (1, 2, 3 ...) that the next gift belongs to. */
export const nextStreak = (daily: Daily, now: number) =>
  daily.giftDay === yesterdayKey(now) ? daily.streak + 1 : 1;

export function trackWish(state: GameState, event: WishEvent, now: number): GameState {
  const daily = today(state.daily, now);
  const progress = { ...daily.progress, [event]: (daily.progress[event] ?? 0) + 1 };
  return { ...state, daily: { ...daily, progress } };
}

export function claimGift(state: GameState, now: number): ActionResult {
  if (!giftReady(state.daily, now))
    return { state, ok: false, coins: 0, message: "Come back tomorrow" };
  const streak = nextStreak(state.daily, now);
  const coins = GIFT_COINS[(streak - 1) % GIFT_COINS.length];
  return {
    state: {
      ...state,
      coins: state.coins + coins,
      daily: { ...state.daily, giftDay: dayKey(new Date(now)), streak },
    },
    ok: true,
    coins,
    message: `+${coins} coins`,
  };
}

export function claimWish(state: GameState, id: WishEvent, now: number): ActionResult {
  const daily = today(state.daily, now);
  const done = (daily.progress[id] ?? 0) >= WISHES[id].goal;
  if (!wishesFor(daily.day).includes(id) || !done || daily.claimed.includes(id))
    return { state, ok: false, coins: 0, message: "" };
  return {
    state: {
      ...state,
      coins: state.coins + WISH_COINS,
      xp: state.xp + WISH_XP,
      daily: { ...daily, claimed: [...daily.claimed, id] },
    },
    ok: true,
    coins: WISH_COINS,
    message: `+${WISH_COINS} coins · +${WISH_XP} XP`,
  };
}
