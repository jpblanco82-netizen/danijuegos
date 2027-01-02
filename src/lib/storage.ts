export type GameId =
  | "memory"
  | "burbujas"
  | "pizarra"
  | "xilofono"
  | "intruso"
  | "contar"
  | "nieve"
  | "tobogan"
  | "aventura"
  | "colorear"
  | "sombras"
  | "series"
  | "puzzle"
  | "letras"
  | "laberinto"
  | "ordenar"
  | "sumas"
  | "clasificar"
  | "topos"
  | "eco"
  | "formas"
  | "buscar"
  | "safari"
  | "fotomaton"
  | "unicornio";

export const TOTAL_LEVELS_PER_GAME = 1000;

export const GAME_TOTAL_LEVELS: Record<GameId, number> = {
  memory: 1000,
  burbujas: 1000,
  pizarra: 1000,
  xilofono: 1000,
  intruso: 1000,
  contar: 1000,
  nieve: 1000,
  tobogan: 1000,
  aventura: 1000,
  colorear: 1000,
  sombras: 1000,
  series: 1000,
  puzzle: 1000,
  letras: 1000,
  laberinto: 1000,
  ordenar: 1000,
  sumas: 1000,
  clasificar: 1000,
  topos: 1000,
  eco: 1000,
  formas: 1000,
  buscar: 1000,
  safari: 50,
  fotomaton: 50,
  unicornio: 50,
};

export function getTotalLevelsForGame(gameId: GameId): number {
  return GAME_TOTAL_LEVELS[gameId] ?? TOTAL_LEVELS_PER_GAME;
}

export const ALL_GAME_IDS: GameId[] = [
  "memory",
  "burbujas",
  "pizarra",
  "xilofono",
  "intruso",
  "contar",
  "nieve",
  "tobogan",
  "aventura",
  "colorear",
  "sombras",
  "series",
  "puzzle",
  "letras",
  "laberinto",
  "ordenar",
  "sumas",
  "clasificar",
  "topos",
  "eco",
  "formas",
  "buscar",
  "safari",
  "fotomaton",
  "unicornio",
];

export type ProgressCategory =
  | "memoryWins"
  | "bubblesPopped"
  | "drawingsCelebrated"
  | "songsCompleted"
  | "intrusosFound"
  | "countingWins"
  | "snowmenBuilt"
  | "toboganWins"
  | "aventuraWins"
  | "drawingsColored"
  | "shadowsMatched"
  | "seriesSolved"
  | "puzzlesSolved"
  | "lettersSolved"
  | "mazesSolved"
  | "orderingSolved"
  | "sumsSolved"
  | "sortingSolved"
  | "molesCaught"
  | "echoSolved"
  | "shapesSolved"
  | "hiddenFound"
  | "safariPhotos"
  | "fotomatonPhotos"
  | "unicornioCared";

export type CompletedLevelsMap = Record<GameId, number[]>;

export interface GameProgress {
  stars: number;
  memoryWins: number;
  bubblesPopped: number;
  drawingsCelebrated: number;
  songsCompleted: number;
  intrusosFound: number;
  countingWins: number;
  snowmenBuilt: number;
  toboganWins: number;
  aventuraWins: number;
  drawingsColored: number;
  shadowsMatched: number;
  seriesSolved: number;
  puzzlesSolved: number;
  lettersSolved: number;
  mazesSolved: number;
  orderingSolved: number;
  sumsSolved: number;
  sortingSolved: number;
  molesCaught: number;
  echoSolved: number;
  shapesSolved: number;
  hiddenFound: number;
  safariPhotos: number;
  fotomatonPhotos: number;
  unicornioCared: number;
  completedLevels: CompletedLevelsMap;
  seenStickerIds: string[];
  muted: boolean;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  hiddenGames: GameId[];
  lockedGames: GameId[];
}

const STORAGE_KEY = "dani_juegos_progress_v1";
const PROGRESS_EVENT = "dani-juegos-progress-updated";

function createEmptyLevels(): CompletedLevelsMap {
  return {
    memory: [],
    burbujas: [],
    pizarra: [],
    xilofono: [],
    intruso: [],
    contar: [],
    nieve: [],
    tobogan: [],
    aventura: [],
    colorear: [],
    sombras: [],
    series: [],
    puzzle: [],
    letras: [],
    laberinto: [],
    ordenar: [],
    sumas: [],
    clasificar: [],
    topos: [],
    eco: [],
    formas: [],
    buscar: [],
    safari: [],
    fotomaton: [],
    unicornio: [],
  };
}

const DEFAULT_PROGRESS: GameProgress = {
  stars: 0,
  memoryWins: 0,
  bubblesPopped: 0,
  drawingsCelebrated: 0,
  songsCompleted: 0,
  intrusosFound: 0,
  countingWins: 0,
  snowmenBuilt: 0,
  toboganWins: 0,
  aventuraWins: 0,
  drawingsColored: 0,
  shadowsMatched: 0,
  seriesSolved: 0,
  puzzlesSolved: 0,
  lettersSolved: 0,
  mazesSolved: 0,
  orderingSolved: 0,
  sumsSolved: 0,
  sortingSolved: 0,
  molesCaught: 0,
  echoSolved: 0,
  shapesSolved: 0,
  hiddenFound: 0,
  safariPhotos: 0,
  fotomatonPhotos: 0,
  unicornioCared: 0,
  completedLevels: createEmptyLevels(),
  seenStickerIds: [],
  muted: false,
  voiceEnabled: true,
  sfxEnabled: true,
  hiddenGames: [],
  lockedGames: [],
};

function sanitizeLevels(input: unknown): CompletedLevelsMap {
  const result = createEmptyLevels();
  if (!input || typeof input !== "object") return result;
  const record = input as Partial<Record<GameId, unknown>>;

  ALL_GAME_IDS.forEach((key) => {
    const rawArr = record[key];
    const maxLevels = getTotalLevelsForGame(key);
    if (Array.isArray(rawArr)) {
      const unique = new Set<number>();
      for (const item of rawArr) {
        if (
          typeof item === "number" &&
          Number.isInteger(item) &&
          item >= 1 &&
          item <= maxLevels
        ) {
          unique.add(item);
        }
      }
      result[key] = Array.from(unique).sort((a, b) => a - b);
    }
  });

  return result;
}

function sanitizeHiddenGames(input: unknown): GameId[] {
  if (!Array.isArray(input)) return [];
  const valid = input.filter(
    (item): item is GameId =>
      typeof item === "string" && (ALL_GAME_IDS as string[]).includes(item)
  );
  const unique = Array.from(new Set(valid));
  if (unique.length >= ALL_GAME_IDS.length) {
    return unique.slice(0, ALL_GAME_IDS.length - 1);
  }
  return unique;
}

function sanitizeLockedGames(input: unknown): GameId[] {
  if (!Array.isArray(input)) return [];
  const valid = input.filter(
    (item): item is GameId =>
      typeof item === "string" && (ALL_GAME_IDS as string[]).includes(item)
  );
  return Array.from(new Set(valid));
}

export function getProgress(): GameProgress {
  if (typeof window === "undefined") {
    return DEFAULT_PROGRESS;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    return {
      stars:
        typeof parsed.stars === "number" && Number.isFinite(parsed.stars)
          ? Math.max(0, Math.floor(parsed.stars))
          : 0,
      memoryWins: typeof parsed.memoryWins === "number" ? Math.max(0, Math.floor(parsed.memoryWins)) : 0,
      bubblesPopped: typeof parsed.bubblesPopped === "number" ? Math.max(0, Math.floor(parsed.bubblesPopped)) : 0,
      drawingsCelebrated: typeof parsed.drawingsCelebrated === "number" ? Math.max(0, Math.floor(parsed.drawingsCelebrated)) : 0,
      songsCompleted: typeof parsed.songsCompleted === "number" ? Math.max(0, Math.floor(parsed.songsCompleted)) : 0,
      intrusosFound: typeof parsed.intrusosFound === "number" ? Math.max(0, Math.floor(parsed.intrusosFound)) : 0,
      countingWins: typeof parsed.countingWins === "number" ? Math.max(0, Math.floor(parsed.countingWins)) : 0,
      snowmenBuilt: typeof parsed.snowmenBuilt === "number" ? Math.max(0, Math.floor(parsed.snowmenBuilt)) : 0,
      toboganWins: typeof parsed.toboganWins === "number" ? Math.max(0, Math.floor(parsed.toboganWins)) : 0,
      aventuraWins: typeof parsed.aventuraWins === "number" ? Math.max(0, Math.floor(parsed.aventuraWins)) : 0,
      drawingsColored: typeof parsed.drawingsColored === "number" ? Math.max(0, Math.floor(parsed.drawingsColored)) : 0,
      shadowsMatched: typeof parsed.shadowsMatched === "number" ? Math.max(0, Math.floor(parsed.shadowsMatched)) : 0,
      seriesSolved: typeof parsed.seriesSolved === "number" ? Math.max(0, Math.floor(parsed.seriesSolved)) : 0,
      puzzlesSolved: typeof parsed.puzzlesSolved === "number" ? Math.max(0, Math.floor(parsed.puzzlesSolved)) : 0,
      lettersSolved: typeof parsed.lettersSolved === "number" ? Math.max(0, Math.floor(parsed.lettersSolved)) : 0,
      mazesSolved: typeof parsed.mazesSolved === "number" ? Math.max(0, Math.floor(parsed.mazesSolved)) : 0,
      orderingSolved: typeof parsed.orderingSolved === "number" ? Math.max(0, Math.floor(parsed.orderingSolved)) : 0,
      sumsSolved: typeof parsed.sumsSolved === "number" ? Math.max(0, Math.floor(parsed.sumsSolved)) : 0,
      sortingSolved: typeof parsed.sortingSolved === "number" ? Math.max(0, Math.floor(parsed.sortingSolved)) : 0,
      molesCaught: typeof parsed.molesCaught === "number" ? Math.max(0, Math.floor(parsed.molesCaught)) : 0,
      echoSolved: typeof parsed.echoSolved === "number" ? Math.max(0, Math.floor(parsed.echoSolved)) : 0,
      shapesSolved: typeof parsed.shapesSolved === "number" ? Math.max(0, Math.floor(parsed.shapesSolved)) : 0,
      hiddenFound: typeof parsed.hiddenFound === "number" ? Math.max(0, Math.floor(parsed.hiddenFound)) : 0,
      safariPhotos: typeof parsed.safariPhotos === "number" ? Math.max(0, Math.floor(parsed.safariPhotos)) : 0,
      fotomatonPhotos: typeof parsed.fotomatonPhotos === "number" ? Math.max(0, Math.floor(parsed.fotomatonPhotos)) : 0,
      unicornioCared: typeof parsed.unicornioCared === "number" ? Math.max(0, Math.floor(parsed.unicornioCared)) : 0,
      completedLevels: sanitizeLevels(parsed.completedLevels),
      seenStickerIds: Array.isArray(parsed.seenStickerIds)
        ? Array.from(
            new Set(
              parsed.seenStickerIds.filter(
                (id): id is string => typeof id === "string"
              )
            )
          )
        : [],
      muted: typeof parsed.muted === "boolean" ? parsed.muted : false,
      voiceEnabled: typeof parsed.voiceEnabled === "boolean" ? parsed.voiceEnabled : true,
      sfxEnabled: typeof parsed.sfxEnabled === "boolean" ? parsed.sfxEnabled : true,
      hiddenGames: sanitizeHiddenGames(parsed.hiddenGames),
      lockedGames: sanitizeLockedGames(parsed.lockedGames),
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function saveProgress(next: GameProgress): GameProgress {
  if (typeof window === "undefined") return next;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private mode failures gracefully
  }

  window.dispatchEvent(new CustomEvent<GameProgress>(PROGRESS_EVENT, { detail: next }));
  return next;
}

export function addStars(amount: number, category?: ProgressCategory): GameProgress {
  const current = getProgress();
  const next: GameProgress = {
    ...current,
    stars: current.stars + Math.max(0, Math.floor(amount)),
    ...(category ? { [category]: current[category] + 1 } : {}),
  };
  return saveProgress(next);
}

export function completeLevel(
  gameId: GameId,
  level: number,
  starsReward: number,
  category?: ProgressCategory
): GameProgress {
  const current = getProgress();
  const prevLevels = current.completedLevels[gameId] ?? [];
  const nextLevels = prevLevels.includes(level)
    ? prevLevels
    : [...prevLevels, level].sort((a, b) => a - b);

  const next: GameProgress = {
    ...current,
    stars: current.stars + Math.max(0, Math.floor(starsReward)),
    ...(category ? { [category]: current[category] + 1 } : {}),
    completedLevels: {
      ...current.completedLevels,
      [gameId]: nextLevels,
    },
  };
  return saveProgress(next);
}

export function isLevelUnlocked(
  level: number,
  completedLevels: number[]
): boolean {
  if (level <= 1) return true;
  return completedLevels.includes(level - 1) || completedLevels.includes(level);
}

export function getSuggestedLevel(
  gameId: GameId,
  totalLevels = getTotalLevelsForGame(gameId)
): number {
  const completed = getProgress().completedLevels[gameId] ?? [];
  for (let lvl = 1; lvl <= totalLevels; lvl++) {
    if (!completed.includes(lvl)) return lvl;
  }
  return 1;
}

export function setMuted(muted: boolean): GameProgress {
  const current = getProgress();
  return saveProgress({ ...current, muted });
}

export function setAudioSettings(patch: {
  muted?: boolean;
  voiceEnabled?: boolean;
  sfxEnabled?: boolean;
}): GameProgress {
  const current = getProgress();
  return saveProgress({
    ...current,
    ...(patch.muted !== undefined ? { muted: patch.muted } : {}),
    ...(patch.voiceEnabled !== undefined ? { voiceEnabled: patch.voiceEnabled } : {}),
    ...(patch.sfxEnabled !== undefined ? { sfxEnabled: patch.sfxEnabled } : {}),
  });
}

export function toggleGameVisibility(gameId: GameId): GameProgress {
  const current = getProgress();
  const isHidden = current.hiddenGames.includes(gameId);
  if (isHidden) {
    return saveProgress({
      ...current,
      hiddenGames: current.hiddenGames.filter((id) => id !== gameId),
    });
  }
  if (current.hiddenGames.length >= ALL_GAME_IDS.length - 1) {
    return current;
  }
  return saveProgress({
    ...current,
    hiddenGames: [...current.hiddenGames, gameId],
  });
}

export function toggleGameLock(gameId: GameId): GameProgress {
  const current = getProgress();
  const isLocked = current.lockedGames.includes(gameId);
  return saveProgress({
    ...current,
    lockedGames: isLocked
      ? current.lockedGames.filter((id) => id !== gameId)
      : [...current.lockedGames, gameId],
  });
}

export function setAllGamesLocked(locked: boolean): GameProgress {
  const current = getProgress();
  return saveProgress({
    ...current,
    lockedGames: locked ? [...ALL_GAME_IDS] : [],
  });
}

export function setGamesLocked(
  gameIds: GameId[],
  locked: boolean
): GameProgress {
  const current = getProgress();
  const targetSet = new Set(gameIds);
  const nextLocked = locked
    ? Array.from(new Set([...current.lockedGames, ...gameIds]))
    : current.lockedGames.filter((id) => !targetSet.has(id));
  return saveProgress({
    ...current,
    lockedGames: nextLocked,
  });
}

export function resetGameProgress(gameId: GameId): GameProgress {
  const current = getProgress();
  return saveProgress({
    ...current,
    completedLevels: {
      ...current.completedLevels,
      [gameId]: [],
    },
  });
}

export function markStickersSeen(ids: string[]): GameProgress {
  const current = getProgress();
  const merged = Array.from(new Set([...current.seenStickerIds, ...ids]));
  if (merged.length === current.seenStickerIds.length) return current;
  return saveProgress({
    ...current,
    seenStickerIds: merged,
  });
}

export function resetStarsOnly(): GameProgress {
  const current = getProgress();
  return saveProgress({
    ...current,
    stars: 0,
    seenStickerIds: [],
  });
}

export function resetAllProgress(): GameProgress {
  const current = getProgress();
  return saveProgress({
    ...DEFAULT_PROGRESS,
    completedLevels: createEmptyLevels(),
    seenStickerIds: [],
    muted: current.muted,
    voiceEnabled: current.voiceEnabled,
    sfxEnabled: current.sfxEnabled,
    hiddenGames: current.hiddenGames,
    lockedGames: current.lockedGames,
  });
}

export function subscribeProgress(callback: (progress: GameProgress) => void): () => void {
  if (typeof window === "undefined") return () => {};

  const handleCustom = (event: Event) => {
    const customEvent = event as CustomEvent<GameProgress>;
    callback(customEvent.detail ?? getProgress());
  };

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      callback(getProgress());
    }
  };

  window.addEventListener(PROGRESS_EVENT, handleCustom);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(PROGRESS_EVENT, handleCustom);
    window.removeEventListener("storage", handleStorage);
  };
}
