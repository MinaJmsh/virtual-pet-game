// All tuning numbers live here so balancing never touches logic code.
export const SAVE_VERSION = 2;
export const SAVE_KEY = "virtual-cat-save";

export const START_NEED = 75;
export const START_COINS = 1000000;
export const MAX_OFFLINE_HOURS = 12;

// Points lost per hour. Full -> empty takes roughly: hunger ~17h, energy ~20h, hygiene/happiness ~25h.
export const DECAY_PER_HOUR = {
  hunger: 6,
  energy: 5,
  hygiene: 4,
  happiness: 4,
} as const;
export const SLEEP_RECOVERY_PER_HOUR = 4800;

export const BATH_GAIN = 30;
export const PET_GAIN = 3;
export const PET_COOLDOWN_MS = 500; // petting can't be spammed to fill happiness
export const NOT_HUNGRY_ABOVE = 90; // a meal is refused above this hunger level

// Coins are only paid when the need was actually low, so spamming can't farm coins.
export const CARE_COIN_REWARD = 10;
export const REWARD_NEED_THRESHOLD = 80;

export const TICK_MS = 15_000;

// Bath: how much rubbing (in px of finger travel over the cat) fills one step.
export const BATH_STEP_GOAL = 380;
export const BATH_TAP_VALUE = 30; // dropping a tool on the cat also counts a little
