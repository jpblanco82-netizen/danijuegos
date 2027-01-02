export type UnicornAccessoryId =
  | "none"
  | "crown"
  | "wings"
  | "glasses"
  | "bow"
  | "flower"
  | "scarf";

export type UnicornRoomId =
  | "meadow"
  | "clouds"
  | "forest"
  | "castle"
  | "starry";

export interface UnicornState {
  hunger: number; // 0..100
  clean: number; // 0..100
  fun: number; // 0..100
  energy: number; // 0..100
  accessory: UnicornAccessoryId;
  room: UnicornRoomId;
  hugs: number;
  updatedAt: number;
}

const UNICORN_KEY = "dani_juegos_unicorn_v1";

export const DEFAULT_UNICORN_STATE: UnicornState = {
  hunger: 72,
  clean: 78,
  fun: 75,
  energy: 82,
  accessory: "none",
  room: "meadow",
  hugs: 0,
  updatedAt: 0,
};

function clampStat(val: unknown, fallback: number): number {
  if (typeof val !== "number" || !Number.isFinite(val)) return fallback;
  return Math.min(100, Math.max(20, Math.round(val)));
}

export function loadUnicornState(): UnicornState {
  if (typeof window === "undefined") return DEFAULT_UNICORN_STATE;
  try {
    const raw = window.localStorage.getItem(UNICORN_KEY);
    if (!raw) return { ...DEFAULT_UNICORN_STATE, updatedAt: Date.now() };
    const parsed = JSON.parse(raw) as Partial<UnicornState>;
    // Caída muy suave con el tiempo si vuelve horas después (nunca baja de 35% para no asustar)
    const elapsedMinutes =
      typeof parsed.updatedAt === "number"
        ? Math.max(0, (Date.now() - parsed.updatedAt) / 60000)
        : 0;
    const gentleDecay = Math.min(28, Math.floor(elapsedMinutes / 18));

    return {
      hunger: Math.max(35, clampStat(parsed.hunger, 72) - gentleDecay),
      clean: Math.max(35, clampStat(parsed.clean, 78) - Math.floor(gentleDecay * 0.7)),
      fun: Math.max(35, clampStat(parsed.fun, 75) - gentleDecay),
      energy: Math.max(35, clampStat(parsed.energy, 82) - Math.floor(gentleDecay * 0.6)),
      accessory: parsed.accessory ?? "none",
      room: parsed.room ?? "meadow",
      hugs: typeof parsed.hugs === "number" ? Math.max(0, Math.floor(parsed.hugs)) : 0,
      updatedAt: Date.now(),
    };
  } catch {
    return { ...DEFAULT_UNICORN_STATE, updatedAt: Date.now() };
  }
}

export function saveUnicornState(state: UnicornState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      UNICORN_KEY,
      JSON.stringify({ ...state, updatedAt: Date.now() })
    );
  } catch {
    // Ignore
  }
}
