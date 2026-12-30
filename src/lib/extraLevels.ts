import type { LevelMeta } from "@/components/LevelBar";

/* ============================================================================
 * 9. SOMBRAS — 150 NIVELES (3 → 4 → 6 opciones de silueta)
 * ========================================================================== */

export interface ShadowItem {
  id: string;
  emoji: string;
  name: string;
  bgClass: string;
}

export interface SombrasLevelConfig extends LevelMeta {
  optionCount: number;
  goalRounds: number;
  tiltMaxDeg: number;
  starsReward: number;
  pool: ShadowItem[];
}

const SHADOW_POOLS: Array<{ emoji: string; title: string; items: ShadowItem[] }> = [
  {
    emoji: "🦁",
    title: "Animales",
    items: [
      { id: "leon", emoji: "🦁", name: "león", bgClass: "bg-amber-100" },
      { id: "elefante", emoji: "🐘", name: "elefante", bgClass: "bg-sky-100" },
      { id: "jirafa", emoji: "🦒", name: "jirafa", bgClass: "bg-yellow-100" },
      { id: "mono", emoji: "🐒", name: "mono", bgClass: "bg-orange-100" },
      { id: "panda", emoji: "🐼", name: "panda", bgClass: "bg-slate-100" },
      { id: "perro", emoji: "🐶", name: "perro", bgClass: "bg-amber-100" },
      { id: "gato", emoji: "🐱", name: "gato", bgClass: "bg-pink-100" },
      { id: "conejo", emoji: "🐰", name: "conejo", bgClass: "bg-purple-100" },
      { id: "rana", emoji: "🐸", name: "rana", bgClass: "bg-lime-100" },
    ],
  },
  {
    emoji: "🦕",
    title: "Dinos y Mar",
    items: [
      { id: "dino", emoji: "🦕", name: "dinosaurio", bgClass: "bg-emerald-100" },
      { id: "trex", emoji: "🦖", name: "tiranosaurio", bgClass: "bg-lime-100" },
      { id: "ballena", emoji: "🐳", name: "ballena", bgClass: "bg-sky-100" },
      { id: "pulpo", emoji: "🐙", name: "pulpo", bgClass: "bg-pink-100" },
      { id: "tortuga", emoji: "🐢", name: "tortuga", bgClass: "bg-emerald-100" },
      { id: "cangrejo", emoji: "🦀", name: "cangrejo", bgClass: "bg-rose-100" },
      { id: "delfin", emoji: "🐬", name: "delfín", bgClass: "bg-cyan-100" },
      { id: "pez", emoji: "🐠", name: "pez", bgClass: "bg-blue-100" },
      { id: "tiburon", emoji: "🦈", name: "tiburón", bgClass: "bg-slate-100" },
    ],
  },
  {
    emoji: "🚀",
    title: "Vehículos",
    items: [
      { id: "cohete", emoji: "🚀", name: "cohete", bgClass: "bg-indigo-100" },
      { id: "coche", emoji: "🚗", name: "coche", bgClass: "bg-red-100" },
      { id: "tren", emoji: "🚂", name: "tren", bgClass: "bg-emerald-100" },
      { id: "avion", emoji: "✈️", name: "avión", bgClass: "bg-sky-100" },
      { id: "barco", emoji: "⛵", name: "barco", bgClass: "bg-cyan-100" },
      { id: "bomberos", emoji: "🚒", name: "camión de bomberos", bgClass: "bg-orange-100" },
      { id: "tractor", emoji: "🚜", name: "tractor", bgClass: "bg-lime-100" },
      { id: "helicoptero", emoji: "🚁", name: "helicóptero", bgClass: "bg-purple-100" },
      { id: "bici", emoji: "🚲", name: "bicicleta", bgClass: "bg-amber-100" },
    ],
  },
  {
    emoji: "🍓",
    title: "Frutas y Rico",
    items: [
      { id: "fresa", emoji: "🍓", name: "fresa", bgClass: "bg-rose-100" },
      { id: "platano", emoji: "🍌", name: "plátano", bgClass: "bg-yellow-100" },
      { id: "sandia", emoji: "🍉", name: "sandía", bgClass: "bg-emerald-100" },
      { id: "pina", emoji: "🍍", name: "piña", bgClass: "bg-amber-100" },
      { id: "pizza", emoji: "🍕", name: "pizza", bgClass: "bg-orange-100" },
      { id: "helado", emoji: "🍦", name: "helado", bgClass: "bg-pink-100" },
      { id: "tarta", emoji: "🎂", name: "tarta", bgClass: "bg-purple-100" },
      { id: "donut", emoji: "🍩", name: "donut", bgClass: "bg-rose-100" },
      { id: "uvas", emoji: "🍇", name: "uvas", bgClass: "bg-violet-100" },
    ],
  },
  {
    emoji: "🌟",
    title: "Fantasía",
    items: [
      { id: "unicornio", emoji: "🦄", name: "unicornio", bgClass: "bg-pink-100" },
      { id: "dragon", emoji: "🐉", name: "dragón", bgClass: "bg-emerald-100" },
      { id: "robot", emoji: "🤖", name: "robot", bgClass: "bg-sky-100" },
      { id: "castillo", emoji: "🏰", name: "castillo", bgClass: "bg-purple-100" },
      { id: "corona", emoji: "👑", name: "corona", bgClass: "bg-amber-100" },
      { id: "guitarra", emoji: "🎸", name: "guitarra", bgClass: "bg-orange-100" },
      { id: "globo", emoji: "🎈", name: "globo", bgClass: "bg-rose-100" },
      { id: "mariposa", emoji: "🦋", name: "mariposa", bgClass: "bg-cyan-100" },
      { id: "estrella", emoji: "⭐", name: "estrella", bgClass: "bg-yellow-100" },
    ],
  },
];

export const SOMBRAS_LEVELS: SombrasLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const isMilestone = level % 10 === 0;
  const group = SHADOW_POOLS[idx % SHADOW_POOLS.length];

  const optionCount =
    tier === 1
      ? level <= 15 ? 3 : 4
      : tier === 2
        ? level <= 75 ? 4 : 5
        : 6;

  const goalRounds =
    tier === 1
      ? level <= 10 ? 3 : level <= 35 ? 4 : 5
      : tier === 2 ? 5 : 6;

  const tiltMaxDeg = tier === 1 ? 0 : tier === 2 ? 12 : 24;
  const starsReward = tier === 1 ? (level <= 20 ? 2 : 3) : tier === 2 ? 4 : 5;

  const pool = isMilestone
    ? SHADOW_POOLS.flatMap((g) => g.items.slice(0, 3))
    : group.items;

  return {
    level,
    emoji: isMilestone ? "👑" : group.emoji,
    title: isMilestone ? `Sombras Mix ${level / 10}` : group.title,
    objective: `Acierta ${goalRounds} sombras`,
    optionCount,
    goalRounds,
    tiltMaxDeg,
    starsReward,
    pool,
  };
});

/* ============================================================================
 * 10. SERIES LÓGICAS — 150 NIVELES (ABAB → AAB → ABC → HUECO INTERMEDIO)
 * ========================================================================== */

export type SeriesPatternKind = "ABAB" | "AABB" | "AAB" | "ABC" | "ABAC" | "MIDDLE_AB" | "MIDDLE_ABC";

export interface SeriesToken {
  emoji: string;
  name: string;
  bgClass: string;
}

export interface SeriesLevelConfig extends LevelMeta {
  patternKind: SeriesPatternKind;
  choiceCount: number;
  goalRounds: number;
  starsReward: number;
  tokens: SeriesToken[];
}

const SERIES_THEMES: Array<{ emoji: string; title: string; tokens: SeriesToken[] }> = [
  {
    emoji: "🍓",
    title: "Frutas",
    tokens: [
      { emoji: "🍎", name: "manzana", bgClass: "bg-rose-100" },
      { emoji: "🍌", name: "plátano", bgClass: "bg-yellow-100" },
      { emoji: "🍇", name: "uvas", bgClass: "bg-purple-100" },
      { emoji: "🍉", name: "sandía", bgClass: "bg-emerald-100" },
    ],
  },
  {
    emoji: "🐶",
    title: "Mascotas",
    tokens: [
      { emoji: "🐶", name: "perro", bgClass: "bg-amber-100" },
      { emoji: "🐱", name: "gato", bgClass: "bg-pink-100" },
      { emoji: "🐰", name: "conejo", bgClass: "bg-purple-100" },
      { emoji: "🐥", name: "pollito", bgClass: "bg-yellow-100" },
    ],
  },
  {
    emoji: "🚗",
    title: "Coches",
    tokens: [
      { emoji: "🚗", name: "coche", bgClass: "bg-red-100" },
      { emoji: "🚌", name: "autobús", bgClass: "bg-yellow-100" },
      { emoji: "🚀", name: "cohete", bgClass: "bg-indigo-100" },
      { emoji: "⛵", name: "barco", bgClass: "bg-sky-100" },
    ],
  },
  {
    emoji: "🦕",
    title: "Dinos",
    tokens: [
      { emoji: "🦕", name: "dinosaurio", bgClass: "bg-emerald-100" },
      { emoji: "🦖", name: "tiranosaurio", bgClass: "bg-lime-100" },
      { emoji: "🥚", name: "huevo", bgClass: "bg-amber-100" },
      { emoji: "🌋", name: "volcán", bgClass: "bg-orange-100" },
    ],
  },
  {
    emoji: "🌊",
    title: "Océano",
    tokens: [
      { emoji: "🐠", name: "pez", bgClass: "bg-cyan-100" },
      { emoji: "🐙", name: "pulpo", bgClass: "bg-pink-100" },
      { emoji: "🐢", name: "tortuga", bgClass: "bg-emerald-100" },
      { emoji: "🐳", name: "ballena", bgClass: "bg-sky-100" },
    ],
  },
  {
    emoji: "⭐",
    title: "Cielo",
    tokens: [
      { emoji: "☀️", name: "sol", bgClass: "bg-yellow-100" },
      { emoji: "🌙", name: "luna", bgClass: "bg-indigo-100" },
      { emoji: "⭐", name: "estrella", bgClass: "bg-amber-100" },
      { emoji: "🌈", name: "arcoíris", bgClass: "bg-sky-100" },
    ],
  },
];

const TIER1_PATTERNS: SeriesPatternKind[] = ["ABAB", "ABAB", "AABB", "ABAB", "AAB"];
const TIER2_PATTERNS: SeriesPatternKind[] = ["AAB", "ABC", "AABB", "MIDDLE_AB", "ABC"];
const TIER3_PATTERNS: SeriesPatternKind[] = ["ABC", "ABAC", "MIDDLE_ABC", "MIDDLE_AB", "ABAC"];

export const SERIES_LEVELS: SeriesLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const isMilestone = level % 10 === 0;
  const theme = SERIES_THEMES[idx % SERIES_THEMES.length];

  const patternKind =
    tier === 1
      ? level <= 15
        ? "ABAB"
        : TIER1_PATTERNS[idx % TIER1_PATTERNS.length]
      : tier === 2
        ? TIER2_PATTERNS[idx % TIER2_PATTERNS.length]
        : TIER3_PATTERNS[idx % TIER3_PATTERNS.length];

  const choiceCount = tier === 1 ? (level <= 12 ? 2 : 3) : tier === 2 ? 3 : 4;
  const goalRounds = tier === 1 ? (level <= 15 ? 3 : 4) : tier === 2 ? 5 : 6;
  const starsReward = tier === 1 ? (level <= 20 ? 2 : 3) : tier === 2 ? 4 : 5;

  return {
    level,
    emoji: isMilestone ? "👑" : theme.emoji,
    title: isMilestone ? `Tren Maestro ${level / 10}` : theme.title,
    objective: `Completa ${goalRounds} series`,
    patternKind,
    choiceCount,
    goalRounds,
    starsReward,
    tokens: theme.tokens,
  };
});

/* ============================================================================
 * 11. PUZZLES — 150 NIVELES (2x2 → 3x2 → 3x3 CON 12 ESCENAS SVG A TODO COLOR)
 * ========================================================================== */

export type PuzzleSceneId =
  | "granja"
  | "espacio"
  | "dinos"
  | "oceano"
  | "castillo"
  | "tren"
  | "selva"
  | "playa"
  | "ciudad"
  | "invierno"
  | "circo"
  | "arcoiris";

export interface PuzzleLevelConfig extends LevelMeta {
  sceneId: PuzzleSceneId;
  cols: number;
  rows: number;
  ghostOpacity: number;
  starsReward: number;
}

const PUZZLE_SCENES: Array<{ id: PuzzleSceneId; emoji: string; title: string }> = [
  { id: "granja", emoji: "🐮", title: "Granja Feliz" },
  { id: "espacio", emoji: "🚀", title: "Viaje Espacial" },
  { id: "dinos", emoji: "🦕", title: "Valle Dino" },
  { id: "oceano", emoji: "🐳", title: "Fondo del Mar" },
  { id: "castillo", emoji: "🏰", title: "Castillo Mágico" },
  { id: "tren", emoji: "🚂", title: "Tren Alegre" },
  { id: "selva", emoji: "🦁", title: "Selva Viva" },
  { id: "playa", emoji: "⛵", title: "Día de Playa" },
  { id: "ciudad", emoji: "🚒", title: "Parque Ciudad" },
  { id: "invierno", emoji: "⛄", title: "Parque Nieve" },
  { id: "circo", emoji: "🎪", title: "Gran Circo" },
  { id: "arcoiris", emoji: "🌈", title: "Pradera Mágica" },
];

export const PUZZLE_LEVELS: PuzzleLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const isMilestone = level % 10 === 0;
  const scene = PUZZLE_SCENES[idx % PUZZLE_SCENES.length];

  const cols = tier === 1 ? 2 : 3;
  const rows = tier === 1 ? 2 : tier === 2 ? 2 : 3;
  const pieceCount = cols * rows;
  const ghostOpacity = tier === 1 ? 0.34 : tier === 2 ? 0.24 : 0.14;
  const starsReward = tier === 1 ? (level <= 20 ? 2 : 3) : tier === 2 ? 4 : 5;

  return {
    level,
    emoji: isMilestone ? "👑" : scene.emoji,
    title: isMilestone ? `Súper Puzzle ${level / 10}` : scene.title,
    objective: `Arma el puzzle (${pieceCount} piezas)`,
    sceneId: scene.id,
    cols,
    rows,
    ghostOpacity,
    starsReward,
  };
});

/* ============================================================================
 * 12. LETRAS Y PALABRAS — 150 NIVELES (VOCALES → ABECEDARIO → PRIMERAS PALABRAS)
 * ========================================================================== */

export interface LetterWordItem {
  letter: string;
  word: string;
  emoji: string;
  bgClass: string;
}

export interface LetrasLevelConfig extends LevelMeta {
  mode: "initial" | "spell";
  optionCount: number;
  goalRounds: number;
  starsReward: number;
  items: LetterWordItem[];
}

export const ALL_SPANISH_LETTERS = [
  "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M",
  "N", "Ñ", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z",
];

const VOWEL_WORDS: LetterWordItem[] = [
  { letter: "A", word: "ABEJA", emoji: "🐝", bgClass: "bg-yellow-100" },
  { letter: "A", word: "AVIÓN", emoji: "✈️", bgClass: "bg-sky-100" },
  { letter: "A", word: "ÁRBOL", emoji: "🌳", bgClass: "bg-emerald-100" },
  { letter: "E", word: "ELEFANTE", emoji: "🐘", bgClass: "bg-sky-100" },
  { letter: "E", word: "ESTRELLA", emoji: "⭐", bgClass: "bg-amber-100" },
  { letter: "I", word: "ISLA", emoji: "🏝️", bgClass: "bg-cyan-100" },
  { letter: "I", word: "IGLÚ", emoji: "🧊", bgClass: "bg-sky-100" },
  { letter: "O", word: "OSO", emoji: "🐻", bgClass: "bg-amber-100" },
  { letter: "O", word: "OVEJA", emoji: "🐑", bgClass: "bg-slate-100" },
  { letter: "U", word: "UVAS", emoji: "🍇", bgClass: "bg-purple-100" },
  { letter: "U", word: "UNICORNIO", emoji: "🦄", bgClass: "bg-pink-100" },
];

const EASY_CONSONANT_WORDS: LetterWordItem[] = [
  { letter: "D", word: "DANI", emoji: "🌟", bgClass: "bg-yellow-100" },
  { letter: "D", word: "DINO", emoji: "🦕", bgClass: "bg-emerald-100" },
  { letter: "M", word: "MONO", emoji: "🐵", bgClass: "bg-orange-100" },
  { letter: "M", word: "MANZANA", emoji: "🍎", bgClass: "bg-rose-100" },
  { letter: "P", word: "PERRO", emoji: "🐶", bgClass: "bg-amber-100" },
  { letter: "P", word: "PATO", emoji: "🦆", bgClass: "bg-yellow-100" },
  { letter: "S", word: "SOL", emoji: "☀️", bgClass: "bg-yellow-100" },
  { letter: "S", word: "SANDÍA", emoji: "🍉", bgClass: "bg-emerald-100" },
  { letter: "L", word: "LEÓN", emoji: "🦁", bgClass: "bg-amber-100" },
  { letter: "L", word: "LUNA", emoji: "🌙", bgClass: "bg-indigo-100" },
  { letter: "T", word: "TREN", emoji: "🚂", bgClass: "bg-sky-100" },
  { letter: "T", word: "TORTUGA", emoji: "🐢", bgClass: "bg-lime-100" },
];

const FULL_ALPHABET_WORDS: LetterWordItem[] = [
  ...VOWEL_WORDS,
  ...EASY_CONSONANT_WORDS,
  { letter: "B", word: "BALLENA", emoji: "🐳", bgClass: "bg-sky-100" },
  { letter: "C", word: "COCHE", emoji: "🚗", bgClass: "bg-red-100" },
  { letter: "C", word: "CASA", emoji: "🏠", bgClass: "bg-amber-100" },
  { letter: "F", word: "FRESA", emoji: "🍓", bgClass: "bg-rose-100" },
  { letter: "G", word: "GATO", emoji: "🐱", bgClass: "bg-pink-100" },
  { letter: "H", word: "HELADO", emoji: "🍦", bgClass: "bg-pink-100" },
  { letter: "J", word: "JIRAFA", emoji: "🦒", bgClass: "bg-amber-100" },
  { letter: "K", word: "KOALA", emoji: "🐨", bgClass: "bg-slate-100" },
  { letter: "N", word: "NUBE", emoji: "☁️", bgClass: "bg-sky-100" },
  { letter: "Ñ", word: "ÑANDÚ", emoji: "🐦", bgClass: "bg-lime-100" },
  { letter: "Q", word: "QUESO", emoji: "🧀", bgClass: "bg-yellow-100" },
  { letter: "R", word: "ROBOT", emoji: "🤖", bgClass: "bg-sky-100" },
  { letter: "R", word: "RANA", emoji: "🐸", bgClass: "bg-lime-100" },
  { letter: "V", word: "VACA", emoji: "🐮", bgClass: "bg-slate-100" },
  { letter: "Z", word: "ZORRO", emoji: "🦊", bgClass: "bg-orange-100" },
];

const SPELL_WORDS: LetterWordItem[] = [
  { letter: "D", word: "DANI", emoji: "🌟", bgClass: "bg-yellow-100" },
  { letter: "S", word: "SOL", emoji: "☀️", bgClass: "bg-amber-100" },
  { letter: "O", word: "OSO", emoji: "🐻", bgClass: "bg-orange-100" },
  { letter: "P", word: "PEZ", emoji: "🐠", bgClass: "bg-cyan-100" },
  { letter: "P", word: "PAN", emoji: "🥖", bgClass: "bg-amber-100" },
  { letter: "U", word: "UVA", emoji: "🍇", bgClass: "bg-purple-100" },
  { letter: "L", word: "LUNA", emoji: "🌙", bgClass: "bg-indigo-100" },
  { letter: "G", word: "GATO", emoji: "🐱", bgClass: "bg-pink-100" },
  { letter: "P", word: "PATO", emoji: "🦆", bgClass: "bg-yellow-100" },
  { letter: "C", word: "CASA", emoji: "🏠", bgClass: "bg-rose-100" },
  { letter: "M", word: "MONO", emoji: "🐵", bgClass: "bg-orange-100" },
  { letter: "R", word: "RANA", emoji: "🐸", bgClass: "bg-lime-100" },
  { letter: "V", word: "VACA", emoji: "🐮", bgClass: "bg-slate-100" },
  { letter: "T", word: "TREN", emoji: "🚂", bgClass: "bg-sky-100" },
  { letter: "F", word: "FLOR", emoji: "🌸", bgClass: "bg-pink-100" },
  { letter: "D", word: "DINO", emoji: "🦕", bgClass: "bg-emerald-100" },
];

export const LETRAS_LEVELS: LetrasLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const isMilestone = level % 10 === 0;

  const mode: "initial" | "spell" =
    tier === 3 && level % 2 === 0 ? "spell" : "initial";

  const items =
    mode === "spell"
      ? SPELL_WORDS
      : tier === 1
        ? level <= 18
          ? VOWEL_WORDS
          : [...VOWEL_WORDS, ...EASY_CONSONANT_WORDS]
        : FULL_ALPHABET_WORDS;

  const optionCount =
    mode === "spell"
      ? 6
      : tier === 1
        ? level <= 15 ? 3 : 4
        : tier === 2 ? 4 : 6;

  const goalRounds =
    mode === "spell"
      ? 3
      : tier === 1
        ? level <= 15 ? 3 : 4
        : tier === 2 ? 5 : 6;

  const starsReward = tier === 1 ? (level <= 20 ? 2 : 3) : tier === 2 ? 4 : 5;
  const title =
    isMilestone
      ? `Maestro ABC ${level / 10}`
      : mode === "spell"
        ? "Forma Palabras"
        : tier === 1 && level <= 18
          ? "Vocales"
          : tier === 1
            ? "Primeras Letras"
            : "Abecedario";

  return {
    level,
    emoji: isMilestone ? "👑" : mode === "spell" ? "✨" : items[idx % items.length].emoji,
    title,
    objective:
      mode === "spell"
        ? `Escribe ${goalRounds} palabras`
        : `Acierta ${goalRounds} letras`,
    mode,
    optionCount,
    goalRounds,
    starsReward,
    items,
  };
});

/* ============================================================================
 * 13. LABERINTO — 150 NIVELES (5x5 → 7x5 → 9x7 SIEMPRE RESOLUBLES)
 * ========================================================================== */

export interface MazeTheme {
  heroEmoji: string;
  goalEmoji: string;
  heroName: string;
  goalName: string;
  wallClass: string;
  pathClass: string;
  bgClass: string;
}

export interface LaberintoLevelConfig extends LevelMeta {
  cols: number;
  rows: number;
  seed: number;
  bonusStars: number;
  starsReward: number;
  theme: MazeTheme;
}

const MAZE_THEMES: MazeTheme[] = [
  { heroEmoji: "🐰", goalEmoji: "🥕", heroName: "conejito", goalName: "la zanahoria", wallClass: "bg-emerald-500 border-emerald-700", pathClass: "bg-amber-50", bgClass: "from-lime-100 via-emerald-100 to-yellow-100" },
  { heroEmoji: "🐶", goalEmoji: "🦴", heroName: "perrito", goalName: "su hueso", wallClass: "bg-amber-500 border-amber-700", pathClass: "bg-yellow-50", bgClass: "from-amber-100 via-orange-100 to-yellow-100" },
  { heroEmoji: "🐵", goalEmoji: "🍌", heroName: "monito", goalName: "el plátano", wallClass: "bg-green-600 border-green-800", pathClass: "bg-lime-50", bgClass: "from-emerald-100 via-lime-100 to-amber-100" },
  { heroEmoji: "🐝", goalEmoji: "🌻", heroName: "abejita", goalName: "la flor", wallClass: "bg-pink-400 border-pink-600", pathClass: "bg-amber-50", bgClass: "from-pink-100 via-yellow-100 to-lime-100" },
  { heroEmoji: "🚀", goalEmoji: "🌙", heroName: "cohete", goalName: "la luna", wallClass: "bg-indigo-600 border-indigo-800", pathClass: "bg-slate-800", bgClass: "from-indigo-200 via-purple-100 to-sky-100" },
  { heroEmoji: "🦕", goalEmoji: "🥚", heroName: "dinosaurio", goalName: "su huevo", wallClass: "bg-teal-600 border-teal-800", pathClass: "bg-emerald-50", bgClass: "from-teal-100 via-emerald-100 to-amber-100" },
  { heroEmoji: "🐧", goalEmoji: "🐟", heroName: "pingüino", goalName: "el pez", wallClass: "bg-sky-500 border-sky-700", pathClass: "bg-sky-50", bgClass: "from-cyan-100 via-sky-100 to-indigo-100" },
  { heroEmoji: "🚗", goalEmoji: "🏠", heroName: "coche", goalName: "su casa", wallClass: "bg-slate-500 border-slate-700", pathClass: "bg-slate-100", bgClass: "from-sky-100 via-slate-100 to-amber-100" },
];

export const LABERINTO_LEVELS: LaberintoLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const isMilestone = level % 10 === 0;
  const theme = MAZE_THEMES[idx % MAZE_THEMES.length];

  const cols = tier === 1 ? 5 : tier === 2 ? 7 : 9;
  const rows = tier === 1 ? 5 : tier === 2 ? 5 : 7;
  const bonusStars = tier === 1 ? 1 : tier === 2 ? 2 : 3;
  const starsReward = tier === 1 ? (level <= 20 ? 2 : 3) : tier === 2 ? 4 : 5;

  return {
    level,
    emoji: isMilestone ? "👑" : theme.heroEmoji,
    title: isMilestone ? `Gran Laberinto ${level / 10}` : `${theme.heroEmoji} → ${theme.goalEmoji}`,
    objective: `Lleva al ${theme.heroName} hasta ${theme.goalName}`,
    cols,
    rows,
    seed: level * 7919 + 104729,
    bonusStars,
    starsReward,
    theme,
  };
});

/* ============================================================================
 * 14. ORDENAR TAMAÑOS Y NÚMEROS — 150 NIVELES (3 → 4 → 5 ELEMENTOS)
 * ========================================================================== */

export type OrderDirection = "asc" | "desc";
export type OrderMode = "size" | "number";

export interface OrderTheme {
  emoji: string;
  plural: string;
  bgClass: string;
}

export interface OrdenarLevelConfig extends LevelMeta {
  mode: OrderMode;
  direction: OrderDirection;
  itemCount: number;
  goalRounds: number;
  maxNumber: number;
  starsReward: number;
  theme: OrderTheme;
}

const ORDER_THEMES: OrderTheme[] = [
  { emoji: "🦕", plural: "dinosaurios", bgClass: "bg-emerald-100" },
  { emoji: "🚀", plural: "cohetes", bgClass: "bg-indigo-100" },
  { emoji: "⛄", plural: "muñecos", bgClass: "bg-sky-100" },
  { emoji: "🌳", plural: "árboles", bgClass: "bg-lime-100" },
  { emoji: "🎈", plural: "globos", bgClass: "bg-rose-100" },
  { emoji: "🐠", plural: "peces", bgClass: "bg-cyan-100" },
  { emoji: "🐶", plural: "perritos", bgClass: "bg-amber-100" },
  { emoji: "🧁", plural: "magdalenas", bgClass: "bg-pink-100" },
  { emoji: "🚗", plural: "coches", bgClass: "bg-orange-100" },
  { emoji: "⭐", plural: "estrellas", bgClass: "bg-yellow-100" },
];

export const ORDENAR_LEVELS: OrdenarLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const isMilestone = level % 10 === 0;
  const theme = ORDER_THEMES[idx % ORDER_THEMES.length];

  const mode: OrderMode =
    tier === 1
      ? level >= 35 && level % 3 === 0 ? "number" : "size"
      : tier === 2
        ? level % 2 === 0 ? "number" : "size"
        : level % 2 === 1 ? "number" : "size";

  const direction: OrderDirection =
    tier === 1
      ? level <= 25 ? "asc" : level % 3 === 0 ? "desc" : "asc"
      : level % 2 === 0 ? "desc" : "asc";

  const itemCount = tier === 1 ? 3 : tier === 2 ? 4 : 5;
  const goalRounds = tier === 1 ? (level <= 15 ? 3 : 4) : tier === 2 ? 4 : 5;
  const maxNumber = tier === 1 ? 6 : tier === 2 ? 12 : 20;
  const starsReward = tier === 1 ? (level <= 20 ? 2 : 3) : tier === 2 ? 4 : 5;

  const objective =
    mode === "size"
      ? direction === "asc"
        ? "De pequeño a grande"
        : "De grande a pequeño"
      : direction === "asc"
        ? "Números de menor a mayor"
        : "Números de mayor a menor";

  return {
    level,
    emoji: isMilestone ? "👑" : theme.emoji,
    title: isMilestone
      ? `Súper Orden ${level / 10}`
      : mode === "number"
        ? direction === "asc" ? "1 → 2 → 3" : "3 → 2 → 1"
        : direction === "asc" ? "Pequeño → Grande" : "Grande → Pequeño",
    objective,
    mode,
    direction,
    itemCount,
    goalRounds,
    maxNumber,
    starsReward,
    theme,
  };
});
