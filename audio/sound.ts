// All music and sound effects go through this file.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { useSyncExternalStore } from "react";
import { AppState } from "react-native";

const SFX = {
  tap: require("@/assets/sounds/tap.wav"),
  flip: require("@/assets/sounds/flip.wav"),
  whoosh: require("@/assets/sounds/whoosh.wav"),
  open: require("@/assets/sounds/open.wav"),
  coin: require("@/assets/sounds/coin.wav"),
  eat: require("@/assets/sounds/eat.wav"),
  cook: require("@/assets/sounds/cook.wav"),
  meow: require("@/assets/sounds/meow.wav"),
  purr: require("@/assets/sounds/purr.wav"),
  bubble: require("@/assets/sounds/bubble.wav"),
  water: require("@/assets/sounds/water.wav"),
  dryer: require("@/assets/sounds/dryer.wav"),
  sparkle: require("@/assets/sounds/sparkle.wav"),
  sleep: require("@/assets/sounds/sleep.wav"),
  wake: require("@/assets/sounds/wake.wav"),
  place: require("@/assets/sounds/place.wav"),
  error: require("@/assets/sounds/error.wav"),
  start: require("@/assets/sounds/start.wav"),
  pop: require("@/assets/sounds/pop.wav"),
  bad: require("@/assets/sounds/bad.wav"),
  merge: require("@/assets/sounds/merge.wav"),
  match: require("@/assets/sounds/match.wav"),
  drop: require("@/assets/sounds/drop.wav"),
  perfect: require("@/assets/sounds/perfect.wav"),
  win: require("@/assets/sounds/win.wav"),
  lose: require("@/assets/sounds/lose.wav"),
};

const MUSIC = {
  home: require("@/assets/sounds/music_home.wav"),
  play: require("@/assets/sounds/music_play.wav"),
  sleep: require("@/assets/sounds/music_sleep.wav"),
};

export type SfxName = keyof typeof SFX;
export type TrackName = keyof typeof MUSIC;

export interface SoundSettings {
  musicOn: boolean;
  sfxOn: boolean;
  musicVolume: number; // 1..5
  sfxVolume: number; // 1..5
}

const KEY = "sound-settings-v1";
let settings: SoundSettings = { musicOn: true, sfxOn: true, musicVolume: 3, sfxVolume: 4 };
const listeners = new Set<() => void>();
const sfxPlayers: Partial<Record<SfxName, AudioPlayer>> = {};
const musicPlayers: Partial<Record<TrackName, AudioPlayer>> = {};
const lastPlayed: Partial<Record<SfxName, number>> = {};
let track: TrackName = "home";
let ready = false;
let active = true;

/** Plays the current track (and only that one), or pauses it, to match the settings. */
function syncMusic() {
  if (!ready) return;
  (Object.keys(musicPlayers) as TrackName[]).forEach((n) => {
    if (n !== track) musicPlayers[n]?.pause();
  });
  let player = musicPlayers[track];
  if (!player) {
    player = createAudioPlayer(MUSIC[track]);
    player.loop = true;
    musicPlayers[track] = player;
  }
  player.volume = (settings.musicVolume / 5) * 0.7; // music stays under the effects
  if (settings.musicOn && active) player.play();
  else player.pause();
}

/** Call once when the app starts. */
export async function initSound() {
  if (ready) return;
  try {
    const saved = await AsyncStorage.getItem(KEY);
    if (saved) settings = { ...settings, ...JSON.parse(saved) };
    await setAudioModeAsync({
      playsInSilentMode: false,
      shouldPlayInBackground: false,
      interruptionMode: "mixWithOthers",
    });
  } catch {
    // Keep the defaults: sound must never stop the game from starting.
  }
  if (ready) return;
  ready = true;
  (Object.keys(SFX) as SfxName[]).forEach((n) => {
    sfxPlayers[n] = createAudioPlayer(SFX[n]);
  });
  AppState.addEventListener("change", (status) => {
    active = status === "active";
    syncMusic();
  });
  listeners.forEach((l) => l());
  syncMusic();
}

/** `gap`: ignore repeats closer together than this many milliseconds. */
export function playSfx(name: SfxName, gap = 40) {
  const player = sfxPlayers[name];
  if (!player) return;
  // Web browsers block music until the first touch, so try again here.
  if (settings.musicOn && active && !musicPlayers[track]?.playing) syncMusic();
  if (!settings.sfxOn) return;
  const now = Date.now();
  if (now - (lastPlayed[name] ?? 0) < gap) return;
  lastPlayed[name] = now;
  player.volume = settings.sfxVolume / 5;
  player.seekTo(0);
  player.play();
}

export function setTrack(next: TrackName) {
  if (next === track && musicPlayers[next]) return;
  track = next;
  musicPlayers[next]?.seekTo(0);
  syncMusic();
}

export function updateSoundSettings(patch: Partial<SoundSettings>) {
  settings = { ...settings, ...patch };
  listeners.forEach((l) => l());
  syncMusic();
  AsyncStorage.setItem(KEY, JSON.stringify(settings)).catch(() => {});
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const snapshot = () => settings;

export const useSoundSettings = () => useSyncExternalStore(subscribe, snapshot, snapshot);
