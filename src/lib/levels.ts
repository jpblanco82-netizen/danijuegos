import type { LevelMeta } from "@/components/LevelBar";
import type { DinoKind } from "@/components/DinoSvg";
import type { GuideKind } from "@/components/DrawingGuideSvg";
import {
  COLORING_TEMPLATES,
  COLORING_TEMPLATE_ORDER,
  type ColoringTemplateId,
} from "@/lib/coloringTemplates";

export const NUMBER_WORDS: Record<number, string> = {
  1: "uno",
  2: "dos",
  3: "tres",
  4: "cuatro",
  5: "cinco",
  6: "seis",
  7: "siete",
  8: "ocho",
  9: "nueve",
  10: "diez",
  11: "once",
  12: "doce",
  13: "trece",
  14: "catorce",
  15: "quince",
  16: "dieciséis",
  17: "diecisiete",
  18: "dieciocho",
  19: "diecinueve",
  20: "veinte",
  21: "veintiuno",
  22: "veintidós",
  23: "veintitrés",
  24: "veinticuatro",
  25: "veinticinco",
  26: "veintiséis",
  27: "veintisiete",
  28: "veintiocho",
  29: "veintinueve",
  30: "treinta",
};

/* ============================================================================
 * 1. MEMORY — 50 NIVELES PROGRESIVOS (2 parejas → 8 parejas)
 * ========================================================================== */

export interface MemoryItem {
  id: string;
  name: string;
  emoji?: string;
  dino?: DinoKind;
  bgClass: string;
}

export interface MemoryLevelConfig extends LevelMeta {
  pairs: number;
  starsReward: number;
  cardBackGradient: string;
  gridClass: string;
  items: MemoryItem[];
}

const MEMORY_POOLS: Record<string, { emoji: string; title: string; gradient: string; items: MemoryItem[] }> = {
  granja: {
    emoji: "🐶",
    title: "Granja",
    gradient: "from-emerald-400 to-teal-500",
    items: [
      { id: "perro", name: "Perro", emoji: "🐶", bgClass: "bg-yellow-100" },
      { id: "gato", name: "Gato", emoji: "🐱", bgClass: "bg-pink-100" },
      { id: "vaca", name: "Vaca", emoji: "🐮", bgClass: "bg-slate-100" },
      { id: "cerdo", name: "Cerdito", emoji: "🐷", bgClass: "bg-rose-100" },
      { id: "pollito", name: "Pollito", emoji: "🐥", bgClass: "bg-amber-100" },
      { id: "conejo", name: "Conejo", emoji: "🐰", bgClass: "bg-purple-100" },
      { id: "caballo", name: "Caballo", emoji: "🐴", bgClass: "bg-orange-100" },
      { id: "oveja", name: "Oveja", emoji: "🐑", bgClass: "bg-sky-100" },
    ],
  },
  selva: {
    emoji: "🦁",
    title: "Selva",
    gradient: "from-amber-400 to-orange-500",
    items: [
      { id: "leon", name: "León", emoji: "🦁", bgClass: "bg-amber-100" },
      { id: "elefante", name: "Elefante", emoji: "🐘", bgClass: "bg-sky-100" },
      { id: "mono", name: "Mono", emoji: "🐵", bgClass: "bg-orange-100" },
      { id: "tigre", name: "Tigre", emoji: "🐯", bgClass: "bg-yellow-100" },
      { id: "jirafa", name: "Jirafa", emoji: "🦒", bgClass: "bg-amber-100" },
      { id: "panda", name: "Panda", emoji: "🐼", bgClass: "bg-slate-100" },
      { id: "rana", name: "Rana", emoji: "🐸", bgClass: "bg-lime-100" },
      { id: "zorro", name: "Zorro", emoji: "🦊", bgClass: "bg-rose-100" },
    ],
  },
  frutas: {
    emoji: "🍓",
    title: "Frutas",
    gradient: "from-rose-400 to-pink-500",
    items: [
      { id: "fresa", name: "Fresa", emoji: "🍓", bgClass: "bg-rose-100" },
      { id: "platano", name: "Plátano", emoji: "🍌", bgClass: "bg-yellow-100" },
      { id: "sandia", name: "Sandía", emoji: "🍉", bgClass: "bg-emerald-100" },
      { id: "manzana", name: "Manzana", emoji: "🍎", bgClass: "bg-red-100" },
      { id: "naranja", name: "Naranja", emoji: "🍊", bgClass: "bg-orange-100" },
      { id: "uvas", name: "Uvas", emoji: "🍇", bgClass: "bg-purple-100" },
      { id: "pina", name: "Piña", emoji: "🍍", bgClass: "bg-amber-100" },
      { id: "cereza", name: "Cerezas", emoji: "🍒", bgClass: "bg-pink-100" },
    ],
  },
  vehiculos: {
    emoji: "🚗",
    title: "Vehículos",
    gradient: "from-sky-400 to-blue-600",
    items: [
      { id: "coche", name: "Coche", emoji: "🚗", bgClass: "bg-red-100" },
      { id: "bomberos", name: "Camión de bomberos", emoji: "🚒", bgClass: "bg-orange-100" },
      { id: "tren", name: "Tren", emoji: "🚂", bgClass: "bg-emerald-100" },
      { id: "avion", name: "Avión", emoji: "✈️", bgClass: "bg-sky-100" },
      { id: "barco", name: "Barco", emoji: "⛵", bgClass: "bg-cyan-100" },
      { id: "autobus", name: "Autobús", emoji: "🚌", bgClass: "bg-yellow-100" },
      { id: "tractor", name: "Tractor", emoji: "🚜", bgClass: "bg-lime-100" },
      { id: "helicoptero", name: "Helicóptero", emoji: "🚁", bgClass: "bg-indigo-100" },
    ],
  },
  dinos: {
    emoji: "🦕",
    title: "Dinosaurios",
    gradient: "from-violet-400 to-purple-600",
    items: [
      { id: "trex", name: "Tiranosaurio", dino: "trex", bgClass: "bg-emerald-100" },
      { id: "triceratops", name: "Triceratops", dino: "triceratops", bgClass: "bg-orange-100" },
      { id: "braquiosaurio", name: "Braquiosaurio", dino: "brachiosaurus", bgClass: "bg-sky-100" },
      { id: "estegosaurio", name: "Estegosaurio", dino: "stegosaurus", bgClass: "bg-purple-100" },
      { id: "pterodactilo", name: "Pterodáctilo", dino: "pterodactyl", bgClass: "bg-amber-100" },
      { id: "anquilosaurio", name: "Anquilosaurio", dino: "ankylosaurus", bgClass: "bg-rose-100" },
      { id: "huevo", name: "Huevo de dino", emoji: "🥚", bgClass: "bg-yellow-100" },
      { id: "volcan", name: "Volcán", emoji: "🌋", bgClass: "bg-red-100" },
    ],
  },
  oceano: {
    emoji: "🌊",
    title: "Océano",
    gradient: "from-cyan-400 to-blue-600",
    items: [
      { id: "pez", name: "Pez", emoji: "🐠", bgClass: "bg-cyan-100" },
      { id: "pulpo", name: "Pulpo", emoji: "🐙", bgClass: "bg-pink-100" },
      { id: "ballena", name: "Ballena", emoji: "🐳", bgClass: "bg-sky-100" },
      { id: "tortuga", name: "Tortuga", emoji: "🐢", bgClass: "bg-emerald-100" },
      { id: "cangrejo", name: "Cangrejo", emoji: "🦀", bgClass: "bg-rose-100" },
      { id: "delfin", name: "Delfín", emoji: "🐬", bgClass: "bg-blue-100" },
      { id: "medusa", name: "Medusa", emoji: "🪼", bgClass: "bg-purple-100" },
      { id: "estrella-mar", name: "Estrella de mar", emoji: "⭐", bgClass: "bg-amber-100" },
    ],
  },
  espacio: {
    emoji: "🚀",
    title: "Espacio",
    gradient: "from-indigo-500 to-violet-700",
    items: [
      { id: "cohete", name: "Cohete", emoji: "🚀", bgClass: "bg-indigo-100" },
      { id: "sol", name: "Sol", emoji: "☀️", bgClass: "bg-yellow-100" },
      { id: "luna", name: "Luna", emoji: "🌙", bgClass: "bg-amber-100" },
      { id: "estrella", name: "Estrella", emoji: "🌟", bgClass: "bg-orange-100" },
      { id: "planeta", name: "Planeta", emoji: "🪐", bgClass: "bg-purple-100" },
      { id: "alien", name: "Extraterrestre", emoji: "👽", bgClass: "bg-lime-100" },
      { id: "robot", name: "Robot", emoji: "🤖", bgClass: "bg-sky-100" },
      { id: "ovni", name: "Platillo volante", emoji: "🛸", bgClass: "bg-cyan-100" },
    ],
  },
  bichitos: {
    emoji: "🦋",
    title: "Bichitos",
    gradient: "from-lime-400 to-emerald-600",
    items: [
      { id: "mariposa", name: "Mariposa", emoji: "🦋", bgClass: "bg-sky-100" },
      { id: "abeja", name: "Abeja", emoji: "🐝", bgClass: "bg-yellow-100" },
      { id: "mariquita", name: "Mariquita", emoji: "🐞", bgClass: "bg-red-100" },
      { id: "caracol", name: "Caracol", emoji: "🐌", bgClass: "bg-amber-100" },
      { id: "oruga", name: "Oruga", emoji: "🐛", bgClass: "bg-lime-100" },
      { id: "flor", name: "Flor", emoji: "🌻", bgClass: "bg-yellow-100" },
      { id: "seta", name: "Seta", emoji: "🍄", bgClass: "bg-rose-100" },
      { id: "trebol", name: "Trébol", emoji: "🍀", bgClass: "bg-emerald-100" },
    ],
  },
  fiesta: {
    emoji: "🎈",
    title: "Fiesta",
    gradient: "from-fuchsia-400 to-pink-600",
    items: [
      { id: "globo", name: "Globo", emoji: "🎈", bgClass: "bg-rose-100" },
      { id: "regalo", name: "Regalo", emoji: "🎁", bgClass: "bg-amber-100" },
      { id: "tarta", name: "Tarta", emoji: "🎂", bgClass: "bg-pink-100" },
      { id: "helado", name: "Helado", emoji: "🍦", bgClass: "bg-sky-100" },
      { id: "pelota", name: "Pelota", emoji: "⚽", bgClass: "bg-emerald-100" },
      { id: "guitarra", name: "Guitarra", emoji: "🎸", bgClass: "bg-orange-100" },
      { id: "corona", name: "Corona", emoji: "👑", bgClass: "bg-yellow-100" },
      { id: "arcoiris", name: "Arcoíris", emoji: "🌈", bgClass: "bg-purple-100" },
    ],
  },
  comida: {
    emoji: "🍕",
    title: "Rico",
    gradient: "from-orange-400 to-red-500",
    items: [
      { id: "pizza", name: "Pizza", emoji: "🍕", bgClass: "bg-amber-100" },
      { id: "donut", name: "Donut", emoji: "🍩", bgClass: "bg-pink-100" },
      { id: "galleta", name: "Galleta", emoji: "🍪", bgClass: "bg-orange-100" },
      { id: "queso", name: "Queso", emoji: "🧀", bgClass: "bg-yellow-100" },
      { id: "pan", name: "Croissant", emoji: "🥐", bgClass: "bg-amber-100" },
      { id: "palomitas", name: "Palomitas", emoji: "🍿", bgClass: "bg-rose-100" },
      { id: "hamburguesa", name: "Hamburguesa", emoji: "🍔", bgClass: "bg-orange-100" },
      { id: "cupcake", name: "Magdalena", emoji: "🧁", bgClass: "bg-purple-100" },
    ],
  },
};

const MEMORY_POOL_ORDER = Object.keys(MEMORY_POOLS);

function memoryGridForPairs(pairs: number): string {
  if (pairs <= 2) return "grid-cols-2 grid-rows-2 max-w-xl";
  if (pairs === 3) return "grid-cols-2 sm:grid-cols-3 grid-rows-3 sm:grid-rows-2 max-w-3xl";
  if (pairs === 4) return "grid-cols-2 sm:grid-cols-4 grid-rows-4 sm:grid-rows-2 max-w-4xl";
  if (pairs === 5) return "grid-cols-2 sm:grid-cols-5 grid-rows-5 sm:grid-rows-2 max-w-5xl";
  if (pairs === 6) return "grid-cols-3 sm:grid-cols-4 grid-rows-4 sm:grid-rows-3 max-w-4xl";
  if (pairs === 7) return "grid-cols-4 sm:grid-cols-7 grid-rows-4 sm:grid-rows-2 max-w-6xl";
  if (pairs === 8) return "grid-cols-4 grid-rows-4 max-w-4xl";
  if (pairs === 9) return "grid-cols-3 sm:grid-cols-6 grid-rows-6 sm:grid-rows-3 max-w-5xl";
  return "grid-cols-4 sm:grid-cols-5 grid-rows-5 sm:grid-rows-4 max-w-5xl";
}

export const MEMORY_LEVELS: MemoryLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const pairs =
    tier === 1
      ? level <= 2 ? 2 :
        level <= 7 ? 3 :
        level <= 15 ? 4 :
        level <= 25 ? 5 :
        level <= 36 ? 6 :
        level <= 44 ? 7 : 8
      : tier === 2
        ? level <= 65 ? 6 :
          level <= 82 ? 7 :
          level <= 94 ? 8 : 9
        : level <= 115 ? 8 :
          level <= 135 ? 9 : 10;

  const isMilestone = level % 10 === 0;
  const poolKey = MEMORY_POOL_ORDER[idx % MEMORY_POOL_ORDER.length];
  const pool = MEMORY_POOLS[poolKey];

  let items: MemoryItem[];
  if (isMilestone || pairs > pool.items.length) {
    const usedIds = new Set<string>();
    const mixed: MemoryItem[] = [];
    for (let k = 0; mixed.length < pairs && k < 40; k++) {
      const pKey =
        !isMilestone && k < pool.items.length
          ? poolKey
          : MEMORY_POOL_ORDER[(idx + k) % MEMORY_POOL_ORDER.length];
      const pItems = MEMORY_POOLS[pKey].items;
      const candidate = pItems[(Math.floor(idx / 5) + k) % pItems.length];
      if (!usedIds.has(candidate.id)) {
        usedIds.add(candidate.id);
        mixed.push(candidate);
      }
    }
    items = mixed;
  } else {
    const offset = Math.floor(idx / MEMORY_POOL_ORDER.length) * 2;
    items = Array.from({ length: pairs }, (_, k) => pool.items[(offset + k) % pool.items.length]);
  }

  const starsReward =
    tier === 1
      ? pairs <= 3 ? 2 : pairs <= 5 ? 3 : 4
      : tier === 2 ? 4 : 5;
  const stageNum = Math.floor(idx / MEMORY_POOL_ORDER.length) + 1;

  return {
    level,
    emoji: isMilestone ? "👑" : pool.emoji,
    title: isMilestone
      ? `Súper Mix ${level / 10}`
      : stageNum > 1
        ? `${pool.title} ${stageNum}`
        : pool.title,
    objective: `Encuentra ${pairs} parejas`,
    pairs,
    starsReward,
    cardBackGradient: isMilestone
      ? "from-fuchsia-500 via-purple-600 to-indigo-600"
      : pool.gradient,
    gridClass: memoryGridForPairs(pairs),
    items,
  };
});

/* ============================================================================
 * 2. BURBUJAS — 50 NIVELES PROGRESIVOS (1-3 → 1-20, 3 → 8 colores, 4 → 9 burbujas)
 * ========================================================================== */

export type BubbleMode = "colors" | "numbers" | "mixed";

export interface BubbleLevelConfig extends LevelMeta {
  mode: BubbleMode;
  maxNumber: number;
  colorCount: number;
  bubbleCount: number;
  goalPops: number;
  speedBase: number;
  starsReward: number;
}

const BUBBLE_MODE_CYCLE: BubbleMode[] = ["colors", "numbers", "mixed"];

export const BUBBLE_LEVELS: BubbleLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const mode: BubbleMode =
    level === 1 ? "colors" :
    level === 2 ? "numbers" :
    level % 10 === 0 ? "mixed" :
    tier === 3 && idx % 3 !== 1 ? "mixed" :
    BUBBLE_MODE_CYCLE[idx % BUBBLE_MODE_CYCLE.length];

  const maxNumber =
    tier === 1
      ? level <= 4 ? 3 :
        level <= 10 ? 5 :
        level <= 16 ? 7 :
        level <= 26 ? 10 :
        level <= 34 ? 12 :
        level <= 42 ? 15 : 20
      : tier === 2
        ? level <= 75 ? 20 : 25
        : level <= 125 ? 25 : 30;

  const colorCount =
    level <= 3 ? 3 :
    level <= 8 ? 5 :
    level <= 18 ? 6 : 7;

  const bubbleCount =
    tier === 1
      ? level <= 4 ? 4 :
        level <= 12 ? 5 :
        level <= 22 ? 6 :
        level <= 34 ? 7 :
        level <= 44 ? 8 : 9
      : tier === 2
        ? level <= 75 ? 8 : 9
        : level <= 125 ? 9 : 10;

  const goalPops =
    tier === 1
      ? level <= 5 ? 4 :
        level <= 14 ? 5 :
        level <= 24 ? 6 :
        level <= 34 ? 7 :
        level <= 44 ? 8 : 10
      : tier === 2
        ? level <= 75 ? 9 : 10
        : level <= 125 ? 10 : 12;

  const speedBase =
    tier === 1
      ? Math.min(44, 16 + Math.floor(level * 0.55))
      : tier === 2
        ? Math.min(54, 34 + Math.floor((level - 50) * 0.4))
        : Math.min(64, 44 + Math.floor((level - 100) * 0.4));
  const starsReward = tier === 1 ? (level <= 15 ? 2 : 3) : tier === 2 ? 4 : 5;

  const isMilestone = level % 10 === 0;
  const emoji = isMilestone
    ? "👑"
    : mode === "colors"
      ? ["🔴", "🌈", "🎨", "🟣", "💖"][idx % 5]
      : mode === "numbers"
        ? ["1️⃣", "🖐️", "🔢", "🚀", "🌟"][idx % 5]
        : ["✨", "🫧", "🎉", "💫", "🎯"][idx % 5];

  const title = isMilestone
    ? `Fiesta ${level / 10}`
    : mode === "colors"
      ? `${colorCount} Colores`
      : mode === "numbers"
        ? `1 al ${maxNumber}`
        : `Mix 1-${maxNumber}`;

  const objective =
    mode === "colors"
      ? `Explota ${goalPops} colores`
      : mode === "numbers"
        ? `Explota ${goalPops} números`
        : `Explota ${goalPops} burbujas`;

  return {
    level,
    emoji,
    title,
    objective,
    mode,
    maxNumber,
    colorCount,
    bubbleCount,
    goalPops,
    speedBase,
    starsReward,
  };
});

/* ============================================================================
 * 3. PIZARRA MÁGICA — 50 RETOS CREATIVOS CON 20 PLANTILLAS SVG
 * ========================================================================== */

export interface PizarraLevelConfig extends LevelMeta {
  guide: GuideKind;
  requiredColorId?: string;
  minColors: number;
  requireRainbow?: boolean;
  minStrokes: number;
  starsReward: number;
}

const PIZARRA_TEMPLATES: Array<{
  guide: GuideKind;
  emoji: string;
  title: string;
  favColor: string;
  favColorName: string;
}> = [
  { guide: "sol", emoji: "☀️", title: "Sol", favColor: "amarillo", favColorName: "amarillo" },
  { guide: "corazon", emoji: "❤️", title: "Corazón", favColor: "rojo", favColorName: "rojo" },
  { guide: "nube", emoji: "☁️", title: "Nube", favColor: "azul", favColorName: "azul" },
  { guide: "arbol", emoji: "🌳", title: "Árbol", favColor: "verde", favColorName: "verde" },
  { guide: "flor", emoji: "🌸", title: "Flor", favColor: "rosa", favColorName: "rosa" },
  { guide: "estrella", emoji: "⭐", title: "Estrella", favColor: "amarillo", favColorName: "amarillo" },
  { guide: "pez", emoji: "🐠", title: "Pez", favColor: "naranja", favColorName: "naranja" },
  { guide: "casa", emoji: "🏠", title: "Casita", favColor: "rojo", favColorName: "rojo" },
  { guide: "helado", emoji: "🍦", title: "Helado", favColor: "rosa", favColorName: "rosa" },
  { guide: "barco", emoji: "⛵", title: "Barco", favColor: "azul", favColorName: "azul" },
  { guide: "mariposa", emoji: "🦋", title: "Mariposa", favColor: "morado", favColorName: "morado" },
  { guide: "coche", emoji: "🚗", title: "Coche", favColor: "rojo", favColorName: "rojo" },
  { guide: "corona", emoji: "👑", title: "Corona", favColor: "amarillo", favColorName: "amarillo" },
  { guide: "globo", emoji: "🎈", title: "Globo", favColor: "naranja", favColorName: "naranja" },
  { guide: "dino", emoji: "🦕", title: "Dinosaurio", favColor: "verde", favColorName: "verde" },
  { guide: "tren", emoji: "🚂", title: "Tren", favColor: "azul", favColorName: "azul" },
  { guide: "cohete", emoji: "🚀", title: "Cohete", favColor: "rojo", favColorName: "rojo" },
  { guide: "robot", emoji: "🤖", title: "Robot", favColor: "azul", favColorName: "azul" },
  { guide: "castillo", emoji: "🏰", title: "Castillo", favColor: "morado", favColorName: "morado" },
  { guide: "arcoiris", emoji: "🌈", title: "Arcoíris", favColor: "rojo", favColorName: "rojo" },
];

export const PIZARRA_LEVELS: PizarraLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tpl = PIZARRA_TEMPLATES[idx % PIZARRA_TEMPLATES.length];
  const world = Math.floor(idx / 10) + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;

  const minColors =
    tier === 1
      ? level <= 4 ? 1 :
        level <= 12 ? 2 :
        level <= 22 ? 3 :
        level <= 34 ? 4 :
        level <= 44 ? 5 : 6
      : tier === 2
        ? level <= 75 ? 5 : 6
        : level <= 125 ? 6 : 7;

  const requireRainbow =
    tier === 1
      ? level === 10 || level === 15 || level === 20 || (level >= 24 && level % 2 === 0) || level >= 41
      : tier === 2
        ? level % 2 === 0 || level >= 80
        : true;

  const requiredColorId =
    level <= 18 || level % 2 === 1 ? tpl.favColor : undefined;

  const minStrokes =
    tier === 1
      ? Math.min(8, 2 + Math.floor(level / 6))
      : tier === 2
        ? Math.min(10, 7 + Math.floor((level - 50) / 14))
        : Math.min(12, 9 + Math.floor((level - 100) / 14));
  const starsReward = tier === 1 ? (world <= 2 ? 2 : 3) : tier === 2 ? 4 : 5;

  let objective: string;
  if (minColors === 1 && requiredColorId) {
    objective = `Pinta con ${tpl.favColorName}`;
  } else if (requireRainbow && requiredColorId) {
    objective = `Usa ${tpl.favColorName}, ${minColors} colores y 🌈`;
  } else if (requireRainbow) {
    objective = `Usa ${minColors} colores + Arcoíris 🌈`;
  } else if (requiredColorId) {
    objective = `Usa ${tpl.favColorName} y ${minColors} colores`;
  } else {
    objective = `Pinta con ${minColors} colores`;
  }

  return {
    level,
    emoji: level % 10 === 0 ? "👑" : tpl.emoji,
    title: world > 2 ? `${tpl.title} ${world}` : tpl.title,
    objective,
    guide: tpl.guide,
    requiredColorId,
    minColors,
    requireRainbow,
    minStrokes,
    starsReward,
  };
});

/* ============================================================================
 * 4. XILÓFONO — 50 CANCIONES PROGRESIVAS (4 notas → 24 notas)
 * ========================================================================== */

export interface SongLevelConfig extends LevelMeta {
  notes: number[];
  starsReward: number;
}

const BASE_SONGS: Array<{ emoji: string; title: string; notes: number[] }> = [
  // Mundo 1 (1-10): 4 a 8 notas
  { emoji: "🐣", title: "Pasitos", notes: [0, 1, 2, 3] },
  { emoji: "🐞", title: "Bajada", notes: [3, 2, 1, 0] },
  { emoji: "🦋", title: "Sube y Baja", notes: [0, 1, 2, 1, 0] },
  { emoji: "🐸", title: "Saltitos", notes: [0, 2, 4, 2, 0] },
  { emoji: "☀️", title: "Buenos Días", notes: [0, 1, 2, 3, 2, 1] },
  { emoji: "🌧️", title: "Gotitas", notes: [4, 2, 4, 4, 2, 5, 4] },
  { emoji: "🔔", title: "Campanero", notes: [0, 1, 2, 0, 0, 1, 2, 0] },
  { emoji: "🐥", title: "Pío Pío", notes: [2, 2, 3, 4, 4, 3, 2, 1] },
  { emoji: "🚂", title: "Chú Chú", notes: [0, 0, 2, 2, 4, 4, 2, 0] },
  { emoji: "🌈", title: "Escala Arcoíris", notes: [0, 1, 2, 3, 4, 5, 6, 7] },

  // Mundo 2 (11-20): 9 a 12 notas
  { emoji: "🐑", title: "Corderito", notes: [2, 1, 0, 1, 2, 2, 2, 1, 1, 1] },
  { emoji: "🦆", title: "Patito", notes: [0, 1, 2, 3, 4, 4, 5, 5, 4] },
  { emoji: "🌻", title: "Primavera", notes: [2, 3, 4, 4, 3, 2, 1, 0, 1, 2] },
  { emoji: "🐶", title: "Perrito Feliz", notes: [0, 2, 1, 3, 2, 4, 3, 2, 1, 0] },
  { emoji: "🎈", title: "Globo Alto", notes: [0, 2, 4, 5, 7, 5, 4, 2, 0, 4] },
  { emoji: "🌟", title: "Brilla Brilla", notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2] },
  { emoji: "🚗", title: "De Paseo", notes: [0, 1, 2, 0, 2, 3, 4, 2, 3, 4, 0] },
  { emoji: "🍓", title: "Dulce Ritmo", notes: [4, 4, 5, 4, 2, 0, 4, 4, 5, 4, 2] },
  { emoji: "🐠", title: "Olas del Mar", notes: [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0] },
  { emoji: "🎂", title: "Cumpleaños", notes: [0, 0, 1, 0, 3, 2, 0, 0, 1, 0, 4, 3] },

  // Mundo 3 (21-30): 12 a 15 notas
  { emoji: "⛵", title: "Rema Barquito", notes: [0, 0, 0, 1, 2, 2, 1, 2, 3, 4, 7, 7, 4] },
  { emoji: "🦕", title: "Baile Dino", notes: [0, 2, 4, 2, 0, 3, 5, 3, 0, 4, 5, 7, 4] },
  { emoji: "🌙", title: "Nana Suave", notes: [2, 2, 4, 2, 2, 4, 2, 4, 7, 6, 5, 5, 4] },
  { emoji: "⭐", title: "Estrellita", notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
  { emoji: "🎪", title: "Circo Alegre", notes: [4, 5, 4, 3, 2, 3, 4, 1, 2, 3, 2, 3, 4, 0] },
  { emoji: "🚀", title: "Despegue", notes: [0, 1, 2, 3, 4, 5, 6, 7, 7, 6, 5, 4, 3, 2] },
  { emoji: "🦁", title: "Rey León", notes: [0, 2, 4, 5, 4, 2, 0, 2, 4, 5, 7, 5, 4, 2] },
  { emoji: "🐝", title: "Abejita", notes: [4, 2, 2, 3, 1, 1, 0, 1, 2, 3, 4, 4, 4, 2] },
  { emoji: "🎨", title: "Colores Vivos", notes: [0, 1, 2, 4, 5, 4, 2, 3, 4, 5, 7, 5, 4, 2, 0] },
  { emoji: "🎵", title: "Oda Alegría", notes: [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1] },

  // Mundo 4 (31-40): 15 a 18 notas
  { emoji: "🔔", title: "Campanero Pro", notes: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4, 4, 5] },
  { emoji: "🐑", title: "Corderito Pro", notes: [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 4, 4, 2, 1, 0] },
  { emoji: "🌈", title: "Doble Arcoíris", notes: [0, 1, 2, 3, 4, 5, 6, 7, 7, 6, 5, 4, 3, 2, 1, 0] },
  { emoji: "🦊", title: "Zorrito Saltarín", notes: [0, 2, 4, 7, 5, 4, 2, 0, 1, 3, 5, 7, 6, 4, 2, 0] },
  { emoji: "🛸", title: "Galaxia", notes: [7, 5, 4, 2, 0, 2, 4, 5, 7, 6, 5, 4, 3, 2, 1, 0] },
  { emoji: "🎉", title: "Fiesta Mayor", notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 4, 4, 0] },
  { emoji: "🐬", title: "Delfín Bailón", notes: [2, 4, 5, 7, 5, 4, 2, 3, 5, 6, 7, 5, 4, 3, 2, 1, 0] },
  { emoji: "🏰", title: "Castillo Real", notes: [0, 4, 2, 5, 4, 7, 5, 4, 3, 5, 4, 2, 1, 3, 2, 1, 0] },
  { emoji: "🦖", title: "Marcha Dino", notes: [0, 0, 2, 4, 4, 2, 0, 3, 3, 5, 7, 5, 3, 4, 2, 1, 0, 0] },
  { emoji: "🏆", title: "Concierto 4", notes: [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 1, 0, 0, 2, 4, 7] },

  // Mundo 5 (41-50): 18 a 24 notas — Gran Maestro Musical
  { emoji: "⭐", title: "Estrellita Pro", notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 4, 4, 3, 3, 2] },
  { emoji: "🎂", title: "Cumple Completo", notes: [0, 0, 1, 0, 3, 2, 0, 0, 1, 0, 4, 3, 0, 0, 7, 5, 3, 2, 1] },
  { emoji: "⛵", title: "Gran Travesía", notes: [0, 0, 0, 1, 2, 2, 1, 2, 3, 4, 7, 7, 7, 4, 4, 4, 2, 2, 0, 0] },
  { emoji: "🦋", title: "Vals Mariposa", notes: [0, 2, 4, 5, 4, 2, 1, 3, 5, 6, 5, 3, 2, 4, 6, 7, 5, 4, 2, 0] },
  { emoji: "🚀", title: "Viaje Lunar", notes: [0, 1, 2, 4, 5, 7, 5, 4, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0] },
  { emoji: "🌈", title: "Sinfonía Color", notes: [0, 2, 1, 3, 2, 4, 3, 5, 4, 6, 5, 7, 6, 4, 5, 3, 4, 2, 3, 1, 0] },
  { emoji: "🦁", title: "Selva Musical", notes: [4, 4, 5, 7, 5, 4, 2, 0, 2, 4, 5, 4, 2, 1, 2, 3, 4, 5, 4, 2, 1, 0] },
  { emoji: "🤖", title: "Baile Robot", notes: [0, 4, 0, 4, 2, 5, 2, 5, 4, 7, 4, 7, 6, 5, 4, 3, 2, 1, 0, 2, 4, 7] },
  { emoji: "🎶", title: "Oda Completa", notes: [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1, 2, 2, 3, 4, 4, 3, 2, 0] },
  { emoji: "👑", title: "Gran Final", notes: [0, 1, 2, 3, 4, 5, 6, 7, 7, 5, 4, 2, 0, 2, 4, 5, 7, 6, 5, 4, 3, 2, 1, 0] },
];

export const SONG_LEVELS: SongLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const chapter = Math.floor(idx / 100);
  const baseIdx = idx % BASE_SONGS.length;
  const base = BASE_SONGS[baseIdx];

  let notes: number[];
  if (tier === 1) {
    notes = base.notes;
  } else if (tier === 2) {
    // Etapa 2 (51–100): melodías ampliadas con motivo musical extra (16–24 notas)
    const partner = BASE_SONGS[(baseIdx + 17) % BASE_SONGS.length];
    const targetLen = 16 + Math.floor(((level - 51) / 50) * 9);
    notes = [...base.notes, ...partner.notes.map((n) => (n + 1) % 8)].slice(0, targetLen);
  } else {
    // Etapa 3+ (101–1000): grandes conciertos con frases completas (22–30 notas) y variaciones por capítulo
    const partner = BASE_SONGS[(baseIdx + 29 + chapter * 7) % BASE_SONGS.length];
    const posInCycle = (level - 101) % 50;
    const targetLen = 22 + Math.floor((posInCycle / 50) * 9);
    const shift = chapter % 4;
    const reversed = [...base.notes].reverse().map((n) => (n + shift) % 8);
    notes = [
      ...base.notes.map((n) => (n + shift) % 8),
      ...partner.notes.map((n) => (n + shift) % 8),
      ...reversed,
    ].slice(0, targetLen);
  }

  const isMilestone = level % 10 === 0;
  const starsReward = tier === 1 ? (level <= 20 ? 2 : 3) : tier === 2 ? 4 : 5;
  const title =
    tier === 1
      ? base.title
      : tier === 2
        ? `${base.title} +`
        : isMilestone
          ? `Gran Concierto ${level / 10}`
          : `${base.title} Pro`;

  return {
    level,
    emoji: isMilestone ? "👑" : base.emoji,
    title,
    objective: `Toca ${notes.length} notas`,
    notes,
    starsReward,
  };
});

/* ============================================================================
 * 5. ¿CUÁL ES DIFERENTE? — 50 NIVELES PROGRESIVOS (3 cartas → 12 cartas)
 * ========================================================================== */

export interface RoundTemplate {
  sameEmoji: string;
  sameName: string;
  oddEmoji: string;
  oddName: string;
  bgClass: string;
}

export interface IntrusoLevelConfig extends LevelMeta {
  cardCount: number;
  goalRounds: number;
  starsReward: number;
  gridClass: string;
  emojiSizeClass: string;
  templates: RoundTemplate[];
}

const INTRUSO_TIERS: Record<1 | 2 | 3 | 4 | 5, RoundTemplate[]> = {
  1: [
    { sameEmoji: "🍎", sameName: "manzanas", oddEmoji: "🍌", oddName: "plátano", bgClass: "bg-rose-100" },
    { sameEmoji: "🦁", sameName: "leones", oddEmoji: "🐧", oddName: "pingüino", bgClass: "bg-amber-100" },
    { sameEmoji: "🚗", sameName: "coches", oddEmoji: "🚀", oddName: "cohete", bgClass: "bg-sky-100" },
    { sameEmoji: "⚽", sameName: "pelotas", oddEmoji: "🎈", oddName: "globo", bgClass: "bg-orange-100" },
    { sameEmoji: "🐶", sameName: "perros", oddEmoji: "🐸", oddName: "rana", bgClass: "bg-lime-100" },
    { sameEmoji: "🐱", sameName: "gatos", oddEmoji: "🐘", oddName: "elefante", bgClass: "bg-pink-100" },
    { sameEmoji: "🌻", sameName: "flores", oddEmoji: "🍄", oddName: "seta", bgClass: "bg-yellow-100" },
    { sameEmoji: "☀️", sameName: "soles", oddEmoji: "🌙", oddName: "luna", bgClass: "bg-amber-100" },
  ],
  2: [
    { sameEmoji: "🚂", sameName: "trenes", oddEmoji: "✈️", oddName: "avión", bgClass: "bg-sky-100" },
    { sameEmoji: "🚒", sameName: "camiones", oddEmoji: "⛵", oddName: "barco", bgClass: "bg-red-100" },
    { sameEmoji: "🐟", sameName: "peces", oddEmoji: "🐙", oddName: "pulpo", bgClass: "bg-cyan-100" },
    { sameEmoji: "🐳", sameName: "ballenas", oddEmoji: "🦀", oddName: "cangrejo", bgClass: "bg-blue-100" },
    { sameEmoji: "🦕", sameName: "dinosaurios", oddEmoji: "🦖", oddName: "tiranosaurio", bgClass: "bg-emerald-100" },
    { sameEmoji: "🍦", sameName: "helados", oddEmoji: "🍕", oddName: "pizza", bgClass: "bg-orange-100" },
    { sameEmoji: "🍓", sameName: "fresas", oddEmoji: "🍉", oddName: "sandía", bgClass: "bg-pink-100" },
    { sameEmoji: "🦋", sameName: "mariposas", oddEmoji: "🐝", oddName: "abeja", bgClass: "bg-sky-100" },
  ],
  3: [
    { sameEmoji: "🍎", sameName: "manzanas", oddEmoji: "🍅", oddName: "tomate", bgClass: "bg-rose-100" },
    { sameEmoji: "🍊", sameName: "naranjas", oddEmoji: "🍑", oddName: "melocotón", bgClass: "bg-orange-100" },
    { sameEmoji: "🍋", sameName: "limones", oddEmoji: "🍌", oddName: "plátano", bgClass: "bg-yellow-100" },
    { sameEmoji: "🍏", sameName: "manzanas verdes", oddEmoji: "🍐", oddName: "pera", bgClass: "bg-lime-100" },
    { sameEmoji: "🍇", sameName: "uvas", oddEmoji: "🫐", oddName: "arándanos", bgClass: "bg-purple-100" },
    { sameEmoji: "🐶", sameName: "perros", oddEmoji: "🦊", oddName: "zorro", bgClass: "bg-amber-100" },
    { sameEmoji: "🐱", sameName: "gatos", oddEmoji: "🐯", oddName: "tigre", bgClass: "bg-orange-100" },
    { sameEmoji: "🐻", sameName: "osos", oddEmoji: "🐨", oddName: "koala", bgClass: "bg-slate-100" },
  ],
  4: [
    { sameEmoji: "🚗", sameName: "coches rojos", oddEmoji: "🚙", oddName: "coche azul", bgClass: "bg-sky-100" },
    { sameEmoji: "🌕", sameName: "lunas llenas", oddEmoji: "🌙", oddName: "media luna", bgClass: "bg-indigo-100" },
    { sameEmoji: "🍩", sameName: "donuts", oddEmoji: "🍪", oddName: "galleta", bgClass: "bg-amber-100" },
    { sameEmoji: "🌸", sameName: "flores rosas", oddEmoji: "🌺", oddName: "flor roja", bgClass: "bg-pink-100" },
    { sameEmoji: "😀", sameName: "caras felices", oddEmoji: "😜", oddName: "cara divertida", bgClass: "bg-yellow-100" },
    { sameEmoji: "😎", sameName: "caras con gafas", oddEmoji: "🥳", oddName: "cara de fiesta", bgClass: "bg-sky-100" },
    { sameEmoji: "😴", sameName: "caras dormidas", oddEmoji: "😮", oddName: "cara sorprendida", bgClass: "bg-purple-100" },
    { sameEmoji: "🤖", sameName: "robots", oddEmoji: "👽", oddName: "extraterrestre", bgClass: "bg-emerald-100" },
  ],
  5: [
    { sameEmoji: "🚗", sameName: "coches", oddEmoji: "🚕", oddName: "taxi", bgClass: "bg-amber-100" },
    { sameEmoji: "⭐", sameName: "estrellas", oddEmoji: "🌟", oddName: "estrella brillante", bgClass: "bg-indigo-100" },
    { sameEmoji: "🐶", sameName: "perros", oddEmoji: "🐩", oddName: "caniche", bgClass: "bg-pink-100" },
    { sameEmoji: "🍎", sameName: "manzanas rojas", oddEmoji: "🍏", oddName: "manzana verde", bgClass: "bg-emerald-100" },
    { sameEmoji: "😀", sameName: "sonrisas", oddEmoji: "😉", oddName: "guiño", bgClass: "bg-yellow-100" },
    { sameEmoji: "🐻", sameName: "osos", oddEmoji: "🐻‍❄️", oddName: "oso polar", bgClass: "bg-sky-100" },
    { sameEmoji: "🐸", sameName: "ranas", oddEmoji: "🐢", oddName: "tortuga", bgClass: "bg-lime-100" },
    { sameEmoji: "🐥", sameName: "pollitos", oddEmoji: "🦆", oddName: "pato", bgClass: "bg-yellow-100" },
  ],
};

function intrusoLayout(cardCount: number): { gridClass: string; emojiSizeClass: string } {
  if (cardCount === 3) {
    return { gridClass: "grid-cols-3 grid-rows-1 max-w-4xl max-h-[280px]", emojiSizeClass: "text-8xl sm:text-9xl" };
  }
  if (cardCount === 4) {
    return { gridClass: "grid-cols-2 grid-rows-2 max-w-3xl", emojiSizeClass: "text-8xl sm:text-9xl" };
  }
  if (cardCount === 6) {
    return { gridClass: "grid-cols-2 sm:grid-cols-3 grid-rows-3 sm:grid-rows-2 max-w-4xl", emojiSizeClass: "text-7xl sm:text-8xl" };
  }
  if (cardCount === 8) {
    return { gridClass: "grid-cols-2 sm:grid-cols-4 grid-rows-4 sm:grid-rows-2 max-w-5xl", emojiSizeClass: "text-6xl sm:text-7xl" };
  }
  if (cardCount === 9) {
    return { gridClass: "grid-cols-3 grid-rows-3 max-w-4xl", emojiSizeClass: "text-6xl sm:text-7xl" };
  }
  if (cardCount === 12) {
    return { gridClass: "grid-cols-3 sm:grid-cols-4 grid-rows-4 sm:grid-rows-3 max-w-5xl", emojiSizeClass: "text-5xl sm:text-6xl" };
  }
  return { gridClass: "grid-cols-4 grid-rows-4 max-w-4xl", emojiSizeClass: "text-4xl sm:text-5xl" };
}

const INTRUSO_TITLES = [
  "Fácil", "Animales", "Frutas", "Vehículos", "Océano",
  "Dinos", "Parque", "Colores", "Caritas", "Detective",
];

export const INTRUSO_LEVELS: IntrusoLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const stage = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const tier = (
    stage === 1
      ? Math.min(5, Math.floor(idx / 10) + 1)
      : stage === 2
        ? (level <= 65 ? 3 : level <= 85 ? 4 : 5)
        : (level <= 120 ? 4 : 5)
  ) as 1 | 2 | 3 | 4 | 5;

  const cardCount =
    stage === 1
      ? level <= 3 ? 3 :
        level <= 12 ? 4 :
        level <= 26 ? 6 :
        level <= 36 ? 8 :
        level <= 44 ? 9 : 12
      : stage === 2
        ? level <= 68 ? 8 :
          level <= 86 ? 9 : 12
        : level <= 118 ? 12 : 16;

  const goalRounds =
    stage === 1
      ? level <= 4 ? 3 :
        level <= 14 ? 4 :
        level <= 26 ? 5 :
        level <= 38 ? 6 :
        level <= 46 ? 7 : 8
      : stage === 2
        ? level <= 75 ? 6 : 7
        : level <= 125 ? 7 : 8;

  const pool = INTRUSO_TIERS[tier];
  const offset = (idx * 2) % pool.length;
  const templates = Array.from({ length: 6 }, (_, k) => pool[(offset + k) % pool.length]);
  const layout = intrusoLayout(cardCount);
  const starsReward = stage === 1 ? (level <= 15 ? 2 : 3) : stage === 2 ? 4 : 5;
  const isMilestone = level % 10 === 0;

  return {
    level,
    emoji: isMilestone ? "👑" : templates[0].oddEmoji,
    title: isMilestone ? `Detective ${level / 10}` : INTRUSO_TITLES[idx % INTRUSO_TITLES.length],
    objective: `Encuentra ${goalRounds} diferentes (${cardCount} cartas)`,
    cardCount,
    goalRounds,
    starsReward,
    gridClass: layout.gridClass,
    emojiSizeClass: layout.emojiSizeClass,
    templates,
  };
});

/* ============================================================================
 * 6. ¡VAMOS A CONTAR! — 50 NIVELES PROGRESIVOS (1-3 → 1-15 + Conteo Selectivo)
 * ========================================================================== */

export interface CountingLevelConfig extends LevelMeta {
  minCount: number;
  maxCount: number;
  choiceCount: number;
  goalRounds: number;
  distractors: number;
  starsReward: number;
}

const COUNTING_EMOJIS = ["🐥", "🦋", "🍓", "🐢", "🐠", "🚗", "🦕", "🐶", "🍎", "🚀"];

export const COUNTING_LEVELS: CountingLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const isMilestone = level % 10 === 0;

  let minCount = 1;
  let maxCount = 3;
  let distractors = 0;

  if (tier === 1) {
    if (level <= 4) {
      minCount = 1; maxCount = 3;
    } else if (level <= 8) {
      minCount = 1; maxCount = 4;
    } else if (level <= 12) {
      minCount = 2; maxCount = 5;
    } else if (level <= 16) {
      minCount = 2; maxCount = 6;
    } else if (level <= 20) {
      minCount = 3; maxCount = 7;
    } else if (level <= 24) {
      minCount = 4; maxCount = 8;
    } else if (level <= 28) {
      minCount = 4; maxCount = 9;
    } else if (level <= 32) {
      minCount = 5; maxCount = 10;
    } else if (level <= 38) {
      minCount = 2; maxCount = 7; distractors = 3;
    } else if (level <= 44) {
      if (level % 2 === 0) {
        minCount = 3; maxCount = 8; distractors = 4;
      } else {
        minCount = 7; maxCount = 12; distractors = 0;
      }
    } else {
      if (level % 2 === 0) {
        minCount = 4; maxCount = 9; distractors = 5;
      } else {
        minCount = 8; maxCount = 15; distractors = 0;
      }
    }
  } else if (tier === 2) {
    // Etapa 2 (51–100): conteo hasta 16 y conteo selectivo frecuente
    if (level % 2 === 0) {
      minCount = 4; maxCount = level <= 75 ? 10 : 12; distractors = 4;
    } else {
      minCount = 7; maxCount = level <= 75 ? 14 : 16; distractors = 0;
    }
  } else {
    // Etapa 3 (101–150): conteo hasta 20 y selectivo avanzado
    if (level % 2 === 0) {
      minCount = 5; maxCount = level <= 125 ? 12 : 14; distractors = 5;
    } else {
      minCount = 10; maxCount = level <= 125 ? 18 : 20; distractors = 0;
    }
  }

  const choiceCount = level <= 3 ? 2 : level <= 22 ? 3 : 4;
  const goalRounds =
    tier === 1
      ? level <= 5 ? 3 :
        level <= 15 ? 4 :
        level <= 30 ? 5 :
        level <= 44 ? 6 : 7
      : tier === 2 ? 6 : 7;

  const starsReward = tier === 1 ? (level <= 15 ? 2 : 3) : tier === 2 ? 4 : 5;
  const emoji = isMilestone ? "👑" : COUNTING_EMOJIS[idx % COUNTING_EMOJIS.length];
  const title = isMilestone
    ? `Reto ${level / 10}`
    : distractors > 0
      ? `Filtro ${minCount}-${maxCount}`
      : `${minCount} al ${maxCount}`;

  const objective =
    distractors > 0
      ? `Cuenta solo el pedido (${goalRounds} retos)`
      : `Cuenta del ${minCount} al ${maxCount} (${goalRounds} retos)`;

  return {
    level,
    emoji,
    title,
    objective,
    minCount,
    maxCount,
    choiceCount,
    goalRounds,
    distractors,
    starsReward,
  };
});

/* ============================================================================
 * 7. SAFARI EN CASA — 50 NIVELES PROGRESIVOS (Fotografía AR en tu salón)
 * ========================================================================== */

export interface SafariCreature {
  id: string;
  emoji: string;
  name: string;
  article: string;
}

export interface SafariLevelConfig extends LevelMeta {
  target: SafariCreature;
  distractors: SafariCreature[];
  goalPhotos: number;
  speedBase: number;
  viewfinderScale: number; // 0.68 (muy amplio) → 0.48 (preciso)
  sceneGradient: string;
  starsReward: number;
}

const SAFARI_CREATURES: SafariCreature[] = [
  { id: "leon", emoji: "🦁", name: "León", article: "al León" },
  { id: "dino-verde", emoji: "🦖", name: "Tiranosaurio", article: "al Tiranosaurio" },
  { id: "dino-cuello", emoji: "🦕", name: "Dinosaurio", article: "al Dinosaurio" },
  { id: "elefante", emoji: "🐘", name: "Elefante", article: "al Elefante" },
  { id: "mono", emoji: "🐵", name: "Mono", article: "al Mono" },
  { id: "panda", emoji: "🐼", name: "Panda", article: "al Panda" },
  { id: "tigre", emoji: "🐯", name: "Tigre", article: "al Tigre" },
  { id: "rana", emoji: "🐸", name: "Rana", article: "a la Rana" },
  { id: "pulpo", emoji: "🐙", name: "Pulpo", article: "al Pulpo" },
  { id: "delfin", emoji: "🐬", name: "Delfín", article: "al Delfín" },
  { id: "cohete", emoji: "🚀", name: "Cohete", article: "al Cohete" },
  { id: "mariposa", emoji: "🦋", name: "Mariposa", article: "a la Mariposa" },
  { id: "perro", emoji: "🐶", name: "Perrito", article: "al Perrito" },
  { id: "gato", emoji: "🐱", name: "Gatito", article: "al Gatito" },
  { id: "tortuga", emoji: "🐢", name: "Tortuga", article: "a la Tortuga" },
  { id: "zorro", emoji: "🦊", name: "Zorro", article: "al Zorro" },
  { id: "unicornio", emoji: "🦄", name: "Unicornio", article: "al Unicornio" },
  { id: "dragon", emoji: "🐉", name: "Dragón", article: "al Dragón" },
  { id: "ovni", emoji: "🛸", name: "Platillo Volante", article: "al Platillo Volante" },
  { id: "pinguino", emoji: "🐧", name: "Pingüino", article: "al Pingüino" },
];

const SAFARI_SCENES = [
  "from-emerald-300 via-lime-200 to-sky-200",
  "from-amber-200 via-yellow-200 to-emerald-200",
  "from-cyan-300 via-sky-200 to-blue-200",
  "from-indigo-300 via-purple-200 to-pink-200",
  "from-orange-200 via-amber-200 to-rose-200",
];

export const SAFARI_LEVELS: SafariLevelConfig[] = Array.from({ length: 50 }, (_, idx) => {
  const level = idx + 1;
  const world = Math.floor(idx / 10) + 1;
  const isMilestone = level % 10 === 0;
  const target = SAFARI_CREATURES[idx % SAFARI_CREATURES.length];

  const distractorCount =
    level <= 8 ? 0 :
    level <= 20 ? 1 :
    level <= 34 ? 2 : 3;

  const distractors: SafariCreature[] = [];
  for (let k = 1; k <= distractorCount; k++) {
    distractors.push(SAFARI_CREATURES[(idx + k * 3) % SAFARI_CREATURES.length]);
  }

  const goalPhotos =
    level <= 6 ? 1 :
    level <= 18 ? 2 :
    level <= 34 ? 3 :
    level <= 44 ? 4 : 5;

  const speedBase = Math.min(92, 22 + Math.floor(level * 1.4));
  const viewfinderScale = Math.max(0.48, 0.68 - Math.floor(idx / 10) * 0.045);
  const starsReward = world <= 1 ? 2 : world <= 2 ? 3 : world <= 4 ? 4 : 5;

  return {
    level,
    emoji: isMilestone ? "👑" : target.emoji,
    title: isMilestone ? `Safari ${world}` : target.name,
    objective:
      goalPhotos === 1
        ? `Fotografía ${target.article}`
        : `Haz ${goalPhotos} fotos ${target.article}`,
    target,
    distractors,
    goalPhotos,
    speedBase,
    viewfinderScale,
    sceneGradient: SAFARI_SCENES[idx % SAFARI_SCENES.length],
    starsReward,
  };
});

/* ============================================================================
 * 8. FOTOMATÓN DE DANI — 50 MISIONES CREATIVAS DE FOTOS, MARCOS Y PEGATINAS
 * ========================================================================== */

export interface PhotoFrameSpec {
  id: string;
  name: string;
  emoji: string;
  borderColor: string;
  accentColor: string;
  cornerEmojis: [string, string, string, string];
}

export const PHOTO_FRAMES: PhotoFrameSpec[] = [
  { id: "arcoiris", name: "Arcoíris", emoji: "🌈", borderColor: "#F472B6", accentColor: "#FACC15", cornerEmojis: ["🌈", "⭐", "☁️", "✨"] },
  { id: "dinos", name: "Dinosaurios", emoji: "🦕", borderColor: "#22C55E", accentColor: "#F97316", cornerEmojis: ["🦕", "🦖", "🌿", "🥚"] },
  { id: "espacio", name: "Espacio", emoji: "🚀", borderColor: "#6366F1", accentColor: "#38BDF8", cornerEmojis: ["🚀", "🪐", "🌙", "⭐"] },
  { id: "rey", name: "Corona Real", emoji: "👑", borderColor: "#F59E0B", accentColor: "#EF4444", cornerEmojis: ["👑", "💎", "⭐", "🎉"] },
  { id: "oceano", name: "Océano", emoji: "🐠", borderColor: "#0EA5E9", accentColor: "#2DD4BF", cornerEmojis: ["🐠", "🐙", "🐳", "🫧"] },
  { id: "fiesta", name: "Fiesta", emoji: "🎈", borderColor: "#EC4899", accentColor: "#A855F7", cornerEmojis: ["🎈", "🎂", "🎉", "🎁"] },
  { id: "selva", name: "Selva", emoji: "🦁", borderColor: "#16A34A", accentColor: "#FACC15", cornerEmojis: ["🦁", "🐵", "🌴", "🍌"] },
  { id: "corazones", name: "Corazones", emoji: "❤️", borderColor: "#EF4444", accentColor: "#FB7185", cornerEmojis: ["❤️", "💖", "✨", "🥰"] },
];

export interface PhotoPropSpec {
  id: string;
  name: string;
  emoji: string;
}

export const PHOTO_PROPS: PhotoPropSpec[] = [
  { id: "corona", name: "Corona", emoji: "👑" },
  { id: "gafas", name: "Gafas molonas", emoji: "🕶️" },
  { id: "sombrero", name: "Sombrero mago", emoji: "🎩" },
  { id: "conejo", name: "Orejas de conejo", emoji: "🐰" },
  { id: "pirata", name: "Pirata", emoji: "🏴‍☠️" },
  { id: "astronauta", name: "Cohete", emoji: "🚀" },
  { id: "dino", name: "Amigo Dino", emoji: "🦖" },
  { id: "bigote", name: "Disfraz gracioso", emoji: "🥸" },
  { id: "estrella", name: "Estrella", emoji: "⭐" },
  { id: "arcoiris", name: "Arcoíris", emoji: "🌈" },
];

export interface FotomatonLevelConfig extends LevelMeta {
  suggestedFrameId: string;
  suggestedPropId: string;
  posePrompt: string;
  minStickers: number;
  requireSpecificFrame: boolean;
  requireSpecificProp: boolean;
  starsReward: number;
}

const FUN_POSES = [
  { emoji: "😁", text: "¡Pon tu mejor sonrisa!" },
  { emoji: "🦁", text: "¡Pon cara de león rugiendo!" },
  { emoji: "😜", text: "¡Saca la lengua graciosa!" },
  { emoji: "😮", text: "¡Pon cara de sorpresa!" },
  { emoji: "😎", text: "¡Pon pose de superhéroe!" },
  { emoji: "🦕", text: "¡Haz como un dinosaurio!" },
  { emoji: "🥳", text: "¡Levanta los brazos de fiesta!" },
  { emoji: "🤖", text: "¡Pon cara de robot!" },
  { emoji: "🐵", text: "¡Pon cara de monito!" },
  { emoji: "👑", text: "¡Saluda como un rey!" },
];

export const FOTOMATON_LEVELS: FotomatonLevelConfig[] = Array.from({ length: 50 }, (_, idx) => {
  const level = idx + 1;
  const world = Math.floor(idx / 10) + 1;
  const isMilestone = level % 10 === 0;
  const frame = PHOTO_FRAMES[idx % PHOTO_FRAMES.length];
  const prop = PHOTO_PROPS[idx % PHOTO_PROPS.length];
  const pose = FUN_POSES[idx % FUN_POSES.length];

  const minStickers =
    level <= 5 ? 0 :
    level <= 14 ? 1 :
    level <= 26 ? 2 :
    level <= 38 ? 3 :
    level <= 46 ? 4 : 5;

  const requireSpecificFrame = level >= 6 && level % 2 === 0;
  const requireSpecificProp = level >= 11 && level % 3 !== 0;
  const starsReward = world <= 1 ? 2 : world <= 2 ? 3 : world <= 4 ? 4 : 5;

  let objective: string;
  if (minStickers === 0) {
    objective = `${pose.text} (Marco ${frame.name})`;
  } else if (requireSpecificProp && requireSpecificFrame) {
    objective = `Marco ${frame.name}, ${prop.name} y ${minStickers} pegatinas`;
  } else if (requireSpecificFrame) {
    objective = `Marco ${frame.name} y ${minStickers} pegatinas`;
  } else {
    objective = `${pose.text} + ${minStickers} pegatinas`;
  }

  return {
    level,
    emoji: isMilestone ? "👑" : pose.emoji,
    title: isMilestone ? `Estudio ${world}` : frame.name,
    objective,
    suggestedFrameId: frame.id,
    suggestedPropId: prop.id,
    posePrompt: pose.text,
    minStickers,
    requireSpecificFrame,
    requireSpecificProp,
    starsReward,
  };
});

/* ============================================================================
 * 9. MI UNICORNIO (TAMAGOTCHI) — 50 MISIONES PROGRESIVAS DE CUIDADO MÁGICO
 * ========================================================================== */

export type UnicornTaskKind = "feed" | "bath" | "play" | "sleep" | "pet" | "dress";

export interface UnicornMissionTask {
  kind: UnicornTaskKind;
  target: number;
  emoji: string;
  label: string;
}

export interface UnicornLevelConfig extends LevelMeta {
  tasks: UnicornMissionTask[];
  roomHint: "meadow" | "clouds" | "forest" | "castle" | "starry";
  starsReward: number;
}

const UNICORN_TASK_META: Record<UnicornTaskKind, { emoji: string; label: string }> = {
  feed: { emoji: "🍓", label: "Comer" },
  bath: { emoji: "🫧", label: "Bañar" },
  play: { emoji: "🎾", label: "Jugar" },
  sleep: { emoji: "🌙", label: "Dormir" },
  pet: { emoji: "💖", label: "Mimos" },
  dress: { emoji: "👑", label: "Vestir" },
};

const UNICORN_ROOMS: Array<"meadow" | "clouds" | "forest" | "castle" | "starry"> = [
  "meadow",
  "forest",
  "clouds",
  "castle",
  "starry",
];

const UNICORN_SINGLE_CYCLE: UnicornTaskKind[] = [
  "feed",
  "bath",
  "pet",
  "play",
  "sleep",
  "dress",
];

export const UNICORN_LEVELS: UnicornLevelConfig[] = Array.from({ length: 50 }, (_, idx) => {
  const level = idx + 1;
  const world = Math.floor(idx / 10) + 1;
  const isMilestone = level % 10 === 0;
  const roomHint = UNICORN_ROOMS[(world - 1) % UNICORN_ROOMS.length];

  let tasks: UnicornMissionTask[] = [];

  if (level <= 6) {
    // Niveles 1-6: introduce una acción mágica cada nivel
    const kind = UNICORN_SINGLE_CYCLE[idx];
    const target = kind === "pet" ? 2 : kind === "play" ? 2 : 1;
    tasks = [{ kind, target, ...UNICORN_TASK_META[kind] }];
  } else if (level <= 16) {
    // Niveles 7-16: 2 cuidados combinados
    const k1 = UNICORN_SINGLE_CYCLE[idx % UNICORN_SINGLE_CYCLE.length];
    const k2 = UNICORN_SINGLE_CYCLE[(idx + 2) % UNICORN_SINGLE_CYCLE.length];
    tasks = [
      { kind: k1, target: k1 === "pet" ? 2 : 1, ...UNICORN_TASK_META[k1] },
      { kind: k2, target: k2 === "play" ? 2 : 1, ...UNICORN_TASK_META[k2] },
    ];
  } else if (level <= 30) {
    // Niveles 17-30: 2-3 cuidados con un poco más de interacción
    const k1 = UNICORN_SINGLE_CYCLE[idx % UNICORN_SINGLE_CYCLE.length];
    const k2 = UNICORN_SINGLE_CYCLE[(idx + 1) % UNICORN_SINGLE_CYCLE.length];
    const k3 = UNICORN_SINGLE_CYCLE[(idx + 3) % UNICORN_SINGLE_CYCLE.length];
    tasks = [
      { kind: k1, target: k1 === "sleep" || k1 === "dress" ? 1 : 2, ...UNICORN_TASK_META[k1] },
      { kind: k2, target: k2 === "sleep" || k2 === "dress" ? 1 : 2, ...UNICORN_TASK_META[k2] },
      ...(level % 2 === 0
        ? [{ kind: k3, target: 1, ...UNICORN_TASK_META[k3] }]
        : []),
    ];
  } else if (level <= 44) {
    // Niveles 31-44: 3 cuidados completos
    const k1 = UNICORN_SINGLE_CYCLE[idx % UNICORN_SINGLE_CYCLE.length];
    const k2 = UNICORN_SINGLE_CYCLE[(idx + 2) % UNICORN_SINGLE_CYCLE.length];
    const k3 = UNICORN_SINGLE_CYCLE[(idx + 4) % UNICORN_SINGLE_CYCLE.length];
    tasks = [
      { kind: k1, target: k1 === "sleep" || k1 === "dress" ? 1 : 2, ...UNICORN_TASK_META[k1] },
      { kind: k2, target: k2 === "sleep" || k2 === "dress" ? 1 : 2, ...UNICORN_TASK_META[k2] },
      { kind: k3, target: k3 === "sleep" || k3 === "dress" ? 1 : 2, ...UNICORN_TASK_META[k3] },
    ];
  } else {
    // Niveles 45-50: Gran día mágico completo (4 cuidados!)
    tasks = [
      { kind: "feed", target: 2, ...UNICORN_TASK_META.feed },
      { kind: "bath", target: 1, ...UNICORN_TASK_META.bath },
      { kind: "play", target: 3, ...UNICORN_TASK_META.play },
      { kind: level % 2 === 0 ? "sleep" : "dress", target: 1, ...UNICORN_TASK_META[level % 2 === 0 ? "sleep" : "dress"] },
    ];
  }

  const starsReward = world <= 1 ? 2 : world <= 2 ? 3 : world <= 4 ? 4 : 5;
  const primary = tasks[0];
  const objective = tasks
    .map((t) => `${t.emoji} ${t.label}${t.target > 1 ? ` ×${t.target}` : ""}`)
    .join(" · ");

  return {
    level,
    emoji: isMilestone ? "👑" : primary.emoji,
    title: isMilestone ? `Fiesta ${world}` : primary.label,
    objective,
    tasks,
    roomHint,
    starsReward,
  };
});

/* ============================================================================
 * 7. MUÑECO DE NIEVE (BRAIN IT ON SNOWMAN) — 50 NIVELES DE FÍSICA CREATIVA
 * ========================================================================== */

export type SnowballRole = "base" | "body" | "head";

export interface SnowballSpec {
  role: SnowballRole;
  x: number;
  y: number;
  radius: number;
}

export type PlatformKind = "snow" | "ice" | "wood" | "bouncy";

export interface PlatformSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Ángulo en radianes (positivo inclina hacia abajo a la derecha) */
  angle?: number;
  kind?: PlatformKind;
}

export interface SeesawSpec {
  x: number;
  y: number;
  w: number;
  h?: number;
}

export interface HintPoint {
  x: number;
  y: number;
}

export interface NieveLevelConfig extends LevelMeta {
  starsReward: number;
  hintText: string;
  hintStrokes: HintPoint[][];
  snowballs: SnowballSpec[];
  platforms: PlatformSpec[];
  seesaws?: SeesawSpec[];
}

export const NIEVE_WORLD_W = 1000;
export const NIEVE_WORLD_H = 600;

function mirrorX(x: number): number {
  return NIEVE_WORLD_W - x;
}

function mirrorLevelGeometry(
  snowballs: SnowballSpec[],
  platforms: PlatformSpec[],
  seesaws: SeesawSpec[],
  hintStrokes: HintPoint[][]
): {
  snowballs: SnowballSpec[];
  platforms: PlatformSpec[];
  seesaws: SeesawSpec[];
  hintStrokes: HintPoint[][];
} {
  return {
    snowballs: snowballs.map((s) => ({ ...s, x: mirrorX(s.x) })),
    platforms: platforms.map((p) => ({
      ...p,
      x: mirrorX(p.x),
      angle: p.angle ? -p.angle : 0,
    })),
    seesaws: seesaws.map((ss) => ({ ...ss, x: mirrorX(ss.x) })),
    hintStrokes: hintStrokes.map((stroke) =>
      stroke.map((pt) => ({ x: mirrorX(pt.x), y: pt.y }))
    ),
  };
}

const NIEVE_TITLES_EASY = [
  "Puente de Hielo",
  "Tobogán Azul",
  "Empujón Mágico",
  "Cuna de Nieve",
  "Balancín Feliz",
  "Salto Elástico",
  "Escalera Helada",
  "Sobre el Muro",
  "Doble Colina",
  "Gran Parque",
];

const NIEVE_TITLES_MEDIUM = [
  "Túnel Helado",
  "Doble Muro",
  "Balancín Alto",
  "Salto Doble",
  "Tres Torres",
  "Embudo Pilar",
  "Tobogán Esquiva",
  "Balancín Saltarín",
  "Isla Central",
  "Reto Invernal",
];

const NIEVE_TITLES_EXPERT = [
  "Zig-Zag Helado",
  "Gran Abismo",
  "Doble Balancín",
  "Laberinto Nieve",
  "Tres Islas",
  "Catapulta Real",
  "Cuatro Escalones",
  "Balancín Valle",
  "Circuito Rebote",
  "Reino de Hielo",
];

const NIEVE_EMOJIS_EASY = ["🌉", "🛷", "❄️", "🧺", "⚖️", "🦘", "🪜", "🧱", "⛰️", "⛄"];
const NIEVE_EMOJIS_MEDIUM = ["🧊", "🧱", "⚖️", "🦘", "🏔️", "🌲", "🛷", "🎪", "🏝️", "🏆"];
const NIEVE_EMOJIS_EXPERT = ["⚡", "🌌", "⚖️", "🌀", "🏝️", "🚀", "🪜", "🏔️", "🎯", "👑"];

export const NIEVE_LEVELS: NieveLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const world = Math.floor(idx / 10) + 1; // 1..100
  const chapter = Math.floor(idx / 100) + 1; // 1..10
  // 1–50 Fácil, 51–100 Medio, 101–150 Experto, y 151–1000 alterna bloques de 50 entre Medio y Experto
  const tier =
    level <= 50
      ? 1
      : level <= 100
        ? 2
        : level <= 150
          ? 3
          : Math.floor((level - 1) / 50) % 2 === 0
            ? 3
            : 2;
  const tierWorld = Math.floor(((level - 1) % 50) / 10) + 1; // 1..5 dentro de cada bloque de 50
  const archetype = (idx + (level > 150 ? chapter - 1 : 0)) % 10;
  const isMilestone = level % 10 === 0;
  const shouldMirror = (world + (level > 150 ? chapter : 0)) % 2 === 0 && archetype !== 3 && archetype !== 8;

  // Bolas grandes y amigables en Etapa 1; ligeramente más ágiles en Etapas 2 y 3
  const headR = tier === 1 ? 30 : tier === 2 ? 27 : 25;
  const bodyR = tier === 1 ? 36 : tier === 2 ? 33 : 31;
  const baseR = tier === 1 ? 44 : tier === 2 ? 40 : 38;

  let snowballs: SnowballSpec[] = [];
  let platforms: PlatformSpec[] = [];
  let seesaws: SeesawSpec[] = [];
  let hintStrokes: HintPoint[][] = [];
  let hintText = "Dibuja una línea de hielo para unir las bolas";

  if (tier === 1) {
    /* ==================== ETAPA 1 (NIVELES 1–50 · FÁCIL) ==================== */
    const isThreeBalls = level >= 21;
    const gapBoost = (tierWorld - 1) * 22;

    switch (archetype) {
      case 0: {
        const leftX = 245 - gapBoost * 0.45;
        const rightX = 745 + gapBoost * 0.45;
        platforms = [
          { x: leftX, y: 270, w: 280, h: 28, angle: 0.24, kind: "snow" },
          { x: rightX, y: 405, w: 320, h: 28, angle: 0, kind: "snow" },
          { x: rightX + 150, y: 340, w: 26, h: 155, kind: "wood" },
        ];
        snowballs = isThreeBalls
          ? [
              { role: "head", x: leftX - 72, y: 192, radius: headR },
              { role: "body", x: leftX + 22, y: 214, radius: bodyR },
              { role: "base", x: rightX + 18, y: 340, radius: baseR },
            ]
          : [
              { role: "head", x: leftX - 45, y: 196, radius: headR },
              { role: "base", x: rightX + 15, y: 340, radius: baseR },
            ];
        hintStrokes = [[{ x: leftX + 115, y: 304 }, { x: rightX - 125, y: 396 }]];
        hintText = "Dibuja un puente entre las dos montañas";
        break;
      }

      case 1: {
        platforms = [
          { x: 225, y: 215, w: 255, h: 26, angle: 0.22, kind: "ice" },
          { x: 675, y: 495, w: 460, h: 28, kind: "snow" },
          { x: 905, y: 425, w: 26, h: 165, kind: "wood" },
          { x: 445, y: 462, w: 22, h: 90, kind: "wood" },
        ];
        snowballs = isThreeBalls
          ? [
              { role: "head", x: 165, y: 145, radius: headR },
              { role: "body", x: 590, y: 438, radius: bodyR },
              { role: "base", x: 765, y: 430, radius: baseR },
            ]
          : [
              { role: "head", x: 185, y: 148, radius: headR },
              { role: "base", x: 745, y: 430, radius: baseR },
            ];
        hintStrokes = [[{ x: 330, y: 245 }, { x: 575, y: 435 }]];
        hintText = "Dibuja un tobogán para que baje rodando";
        break;
      }

      case 2: {
        platforms = [
          { x: 500, y: 470, w: 840, h: 30, angle: 0.04, kind: "ice" },
          { x: 85, y: 390, w: 26, h: 180, kind: "wood" },
          { x: 915, y: 405, w: 26, h: 180, kind: "wood" },
        ];
        if (tierWorld >= 2) {
          platforms.push({ x: 470, y: 448, w: 44, h: 14, kind: "snow" });
        }
        snowballs = isThreeBalls
          ? [
              { role: "head", x: 245, y: 402, radius: headR },
              { role: "body", x: 520, y: 404, radius: bodyR },
              { role: "base", x: 775, y: 412, radius: baseR },
            ]
          : [
              { role: "head", x: 245, y: 402, radius: headR },
              { role: "base", x: 765, y: 412, radius: baseR },
            ];
        hintStrokes = [[{ x: 165, y: 295 }, { x: 195, y: 315 }]];
        hintText = "Toca detrás de la bola para soltar una bolita que la empuje";
        break;
      }

      case 3: {
        const hillY = 230 - (tierWorld - 1) * 6;
        platforms = [
          { x: 205, y: hillY, w: 250, h: 26, angle: 0.25, kind: "snow" },
          { x: 795, y: hillY, w: 250, h: 26, angle: -0.25, kind: "snow" },
          { x: 82, y: hillY - 60, w: 24, h: 120, kind: "wood" },
          { x: 918, y: hillY - 60, w: 24, h: 120, kind: "wood" },
        ];
        snowballs = isThreeBalls
          ? [
              { role: "head", x: 185, y: hillY - 66, radius: headR },
              { role: "body", x: 500, y: 170, radius: bodyR },
              { role: "base", x: 815, y: hillY - 78, radius: baseR },
            ]
          : [
              { role: "head", x: 185, y: hillY - 66, radius: headR },
              { role: "base", x: 815, y: hillY - 78, radius: baseR },
            ];
        hintStrokes = [
          [
            { x: 270, y: 375 },
            { x: 420, y: 465 },
            { x: 580, y: 465 },
            { x: 730, y: 375 },
          ],
        ];
        hintText = "Dibuja una cuna grande abajo para atrapar las bolas";
        break;
      }

      case 4: {
        platforms = [
          { x: 275, y: 422, w: 62, h: 22, kind: "wood" },
          { x: 235, y: 362, w: 22, h: 95, kind: "wood" },
          { x: 765, y: 465, w: 320, h: 28, kind: "snow" },
          { x: 920, y: 400, w: 26, h: 155, kind: "wood" },
        ];
        seesaws = [{ x: 420, y: 390, w: 320, h: 22 }];
        snowballs = isThreeBalls
          ? [
              { role: "head", x: 330, y: 334, radius: headR },
              { role: "body", x: 700, y: 406, radius: bodyR },
              { role: "base", x: 825, y: 400, radius: baseR },
            ]
          : [
              { role: "head", x: 330, y: 334, radius: headR },
              { role: "base", x: 790, y: 400, radius: baseR },
            ];
        hintStrokes = [[{ x: 525, y: 245 }, { x: 550, y: 265 }]];
        hintText = "Toca encima del lado derecho del balancín para bajarlo";
        break;
      }

      case 5: {
        platforms = [
          { x: 195, y: 210, w: 245, h: 26, angle: 0.26, kind: "ice" },
          { x: 410, y: 505, w: 195, h: 26, angle: 0.14, kind: "bouncy" },
          { x: 565, y: 472, w: 26, h: 120 + tierWorld * 6, kind: "wood" },
          { x: 785, y: 505, w: 300, h: 28, kind: "snow" },
          { x: 930, y: 425, w: 26, h: 185, kind: "wood" },
        ];
        snowballs = isThreeBalls
          ? [
              { role: "head", x: 135, y: 126, radius: headR },
              { role: "body", x: 235, y: 162, radius: bodyR },
              { role: "base", x: 800, y: 440, radius: baseR },
            ]
          : [
              { role: "head", x: 160, y: 136, radius: headR },
              { role: "base", x: 795, y: 440, radius: baseR },
            ];
        hintStrokes = [[{ x: 300, y: 245 }, { x: 645, y: 380 }]];
        hintText = "Dibuja un puente por encima de la pared o salta en el trampolín";
        break;
      }

      case 6: {
        platforms = [
          { x: 190, y: 195, w: 220, h: 24, angle: 0.22, kind: "snow" },
          { x: 495, y: 335, w: 230, h: 24, angle: 0.2, kind: "ice" },
          { x: 800, y: 485, w: 270, h: 28, kind: "snow" },
          { x: 930, y: 420, w: 26, h: 155, kind: "wood" },
        ];
        snowballs = isThreeBalls
          ? [
              { role: "head", x: 150, y: 126, radius: headR },
              { role: "body", x: 475, y: 272, radius: bodyR },
              { role: "base", x: 825, y: 420, radius: baseR },
            ]
          : [
              { role: "head", x: 150, y: 126, radius: headR },
              { role: "base", x: 820, y: 420, radius: baseR },
            ];
        hintStrokes = [
          [{ x: 280, y: 220 }, { x: 410, y: 315 }],
          [{ x: 590, y: 360 }, { x: 700, y: 470 }],
        ];
        hintText = "Dibuja dos rampitas para bajar las escaleras";
        break;
      }

      case 7: {
        platforms = [
          { x: 205, y: 245, w: 240, h: 26, angle: 0.22, kind: "snow" },
          { x: 515, y: 468, w: 28, h: 135, kind: "wood" },
          { x: 500, y: 535, w: 860, h: 28, kind: "snow" },
          { x: 82, y: 450, w: 26, h: 190, kind: "wood" },
          { x: 918, y: 450, w: 26, h: 190, kind: "wood" },
        ];
        if (tierWorld >= 2) {
          platforms.push({ x: 365, y: 515, w: 145, h: 22, angle: 0.08, kind: "bouncy" });
        }
        snowballs = isThreeBalls
          ? [
              { role: "head", x: 165, y: 175, radius: headR },
              { role: "body", x: 660, y: 476, radius: bodyR },
              { role: "base", x: 810, y: 470, radius: baseR },
            ]
          : [
              { role: "head", x: 165, y: 175, radius: headR },
              { role: "base", x: 765, y: 470, radius: baseR },
            ];
        hintStrokes = [[{ x: 310, y: 274 }, { x: 655, y: 410 }]];
        hintText = "Dibuja una rampa por encima de la pared";
        break;
      }

      case 8: {
        platforms = [
          { x: 195, y: 235, w: 235, h: 26, angle: 0.24, kind: "snow" },
          { x: 805, y: 235, w: 235, h: 26, angle: -0.24, kind: "snow" },
          { x: 500, y: 500, w: 360, h: 28, kind: "snow" },
          { x: 325, y: 465, w: 22, h: 90, kind: "wood" },
          { x: 675, y: 465, w: 22, h: 90, kind: "wood" },
        ];
        snowballs = isThreeBalls
          ? [
              { role: "head", x: 175, y: 168, radius: headR },
              { role: "body", x: 825, y: 162, radius: bodyR },
              { role: "base", x: 500, y: 432, radius: baseR },
            ]
          : [
              { role: "head", x: 175, y: 168, radius: headR },
              { role: "base", x: 500, y: 432, radius: baseR },
            ];
        hintStrokes = isThreeBalls
          ? [
              [{ x: 295, y: 265 }, { x: 425, y: 410 }],
              [{ x: 705, y: 265 }, { x: 575, y: 410 }],
            ]
          : [[{ x: 295, y: 265 }, { x: 445, y: 425 }]];
        hintText = "Dibuja rampas hacia el centro para juntarlas";
        break;
      }

      default: {
        platforms = [
          { x: 185, y: 205, w: 220, h: 26, angle: 0.24, kind: "ice" },
          { x: 815, y: 220, w: 220, h: 26, angle: -0.24, kind: "ice" },
          { x: 500, y: 515, w: 410, h: 28, kind: "snow" },
          { x: 300, y: 472, w: 24, h: 105, kind: "wood" },
          { x: 700, y: 472, w: 24, h: 105, kind: "wood" },
        ];
        seesaws = [{ x: 500, y: 345, w: 260, h: 20 }];
        snowballs = isThreeBalls
          ? [
              { role: "head", x: 155, y: 138, radius: headR },
              { role: "body", x: 845, y: 150, radius: bodyR },
              { role: "base", x: 500, y: 448, radius: baseR },
            ]
          : [
              { role: "head", x: 155, y: 138, radius: headR },
              { role: "base", x: 500, y: 448, radius: baseR },
            ];
        hintStrokes = [
          [{ x: 280, y: 235 }, { x: 420, y: 355 }],
          [{ x: 720, y: 250 }, { x: 580, y: 355 }],
        ];
        hintText = "Dibuja rampas para reunir todo el muñeco abajo";
        break;
      }
    }
  } else if (tier === 2) {
    /* ==================== ETAPA 2 (NIVELES 51–100 · MEDIO) ==================== */
    const extraChallenge = (tierWorld - 1) * 14;

    switch (archetype) {
      case 0: {
        // Túnel Helado: techo de hielo colgante en el medio que obliga a pasar por debajo
        platforms = [
          { x: 185, y: 245, w: 220, h: 26, angle: 0.22, kind: "snow" },
          { x: 505, y: 235 + extraChallenge * 0.4, w: 185, h: 30, kind: "ice" },
          { x: 815, y: 455, w: 270, h: 28, kind: "snow" },
          { x: 942, y: 385, w: 24, h: 165, kind: "wood" },
        ];
        snowballs = [
          { role: "head", x: 130, y: 175, radius: headR },
          { role: "body", x: 215, y: 192, radius: bodyR },
          { role: "base", x: 830, y: 396, radius: baseR },
        ];
        hintStrokes = [
          [
            { x: 280, y: 275 },
            { x: 495, y: 385 },
            { x: 705, y: 445 },
          ],
        ];
        hintText = "Dibuja una curva por debajo del bloque de hielo";
        break;
      }

      case 1: {
        // Doble Muro: dos paredes escalonadas en el suelo
        platforms = [
          { x: 175, y: 215, w: 210, h: 26, angle: 0.22, kind: "ice" },
          { x: 500, y: 538, w: 860, h: 26, kind: "snow" },
          { x: 82, y: 455, w: 24, h: 185, kind: "wood" },
          { x: 918, y: 455, w: 24, h: 185, kind: "wood" },
          { x: 415, y: 468, w: 24, h: 120 + extraChallenge * 0.5, kind: "wood" },
          { x: 605, y: 450, w: 24, h: 155 + extraChallenge * 0.5, kind: "wood" },
        ];
        snowballs = [
          { role: "head", x: 135, y: 150, radius: headR },
          { role: "body", x: 510, y: 486, radius: bodyR },
          { role: "base", x: 805, y: 480, radius: baseR },
        ];
        hintStrokes = [
          [{ x: 268, y: 242 }, { x: 705, y: 350 }],
          [{ x: 450, y: 405 }, { x: 675, y: 385 }],
        ];
        hintText = "Dibuja puentes largos por encima de las paredes";
        break;
      }

      case 2: {
        // Balancín Alto: colina alta -> balancín central -> plataforma destino
        platforms = [
          { x: 165, y: 185, w: 205, h: 24, angle: 0.22, kind: "snow" },
          { x: 815, y: 470, w: 270, h: 28, kind: "snow" },
          { x: 942, y: 400, w: 24, h: 165, kind: "wood" },
        ];
        seesaws = [{ x: 485, y: 350, w: 265, h: 22 }];
        snowballs = [
          { role: "head", x: 130, y: 122, radius: headR },
          { role: "body", x: 435, y: 295, radius: bodyR },
          { role: "base", x: 830, y: 412, radius: baseR },
        ];
        hintStrokes = [
          [{ x: 255, y: 208 }, { x: 390, y: 285 }],
          [{ x: 590, y: 380 }, { x: 710, y: 458 }],
        ];
        hintText = "Guía la bola hacia el balancín y conecta con el otro lado";
        break;
      }

      case 3: {
        // Salto Doble: dos camas elásticas con un muro en medio
        platforms = [
          { x: 165, y: 195, w: 200, h: 24, angle: 0.24, kind: "ice" },
          { x: 335, y: 510, w: 155, h: 24, angle: 0.16, kind: "bouncy" },
          { x: 465, y: 468, w: 24, h: 130 + extraChallenge * 0.4, kind: "wood" },
          { x: 595, y: 510, w: 155, h: 24, angle: 0.14, kind: "bouncy" },
          { x: 825, y: 480, w: 240, h: 28, kind: "snow" },
          { x: 938, y: 405, w: 24, h: 175, kind: "wood" },
        ];
        snowballs = [
          { role: "head", x: 120, y: 128, radius: headR },
          { role: "body", x: 200, y: 150, radius: bodyR },
          { role: "base", x: 835, y: 422, radius: baseR },
        ];
        hintStrokes = [[{ x: 250, y: 222 }, { x: 735, y: 395 }]];
        hintText = "Salta con los trampolines o tiende un puente alto";
        break;
      }

      case 4: {
        // Tres Torres: 3 plataformas independientes a distintas alturas
        platforms = [
          { x: 165, y: 185, w: 185, h: 24, angle: 0.2, kind: "snow" },
          { x: 495, y: 295, w: 185, h: 24, angle: 0.16, kind: "ice" },
          { x: 825, y: 485, w: 245, h: 28, kind: "snow" },
          { x: 940, y: 415, w: 24, h: 165, kind: "wood" },
          { x: 660, y: 445, w: 22, h: 115, kind: "wood" },
        ];
        snowballs = [
          { role: "head", x: 135, y: 125, radius: headR },
          { role: "body", x: 480, y: 238, radius: bodyR },
          { role: "base", x: 840, y: 428, radius: baseR },
        ];
        hintStrokes = [
          [{ x: 248, y: 206 }, { x: 415, y: 284 }],
          [{ x: 575, y: 316 }, { x: 735, y: 412 }],
        ];
        hintText = "Conecta las tres torres pasando por encima del muro";
        break;
      }

      case 5: {
        // Embudo con Pilar: dos colinas enfrentadas y un pilar central divisor
        platforms = [
          { x: 175, y: 205, w: 205, h: 26, angle: 0.24, kind: "snow" },
          { x: 825, y: 205, w: 205, h: 26, angle: -0.24, kind: "snow" },
          { x: 500, y: 345, w: 28, h: 110 + extraChallenge * 0.4, kind: "wood" },
          { x: 500, y: 520, w: 340, h: 28, kind: "snow" },
          { x: 335, y: 480, w: 22, h: 100, kind: "wood" },
          { x: 665, y: 480, w: 22, h: 100, kind: "wood" },
        ];
        snowballs = [
          { role: "head", x: 150, y: 140, radius: headR },
          { role: "body", x: 850, y: 135, radius: bodyR },
          { role: "base", x: 500, y: 460, radius: baseR },
        ];
        hintStrokes = [
          [{ x: 265, y: 235 }, { x: 415, y: 435 }],
          [{ x: 735, y: 235 }, { x: 585, y: 435 }],
        ];
        hintText = "Esquiva el pilar del centro con dos rampas";
        break;
      }

      case 6: {
        // Tobogán Esquiva: rampa alta con un deflector inclinado en medio
        platforms = [
          { x: 175, y: 180, w: 210, h: 24, angle: 0.22, kind: "ice" },
          { x: 465, y: 315, w: 135, h: 24, angle: -0.28, kind: "wood" },
          { x: 745, y: 505, w: 360, h: 28, kind: "snow" },
          { x: 920, y: 430, w: 24, h: 175, kind: "wood" },
          { x: 565, y: 472, w: 22, h: 85, kind: "wood" },
        ];
        snowballs = [
          { role: "head", x: 135, y: 118, radius: headR },
          { role: "body", x: 655, y: 452, radius: bodyR },
          { role: "base", x: 805, y: 446, radius: baseR },
        ];
        hintStrokes = [[{ x: 265, y: 205 }, { x: 650, y: 415 }]];
        hintText = "Salta por encima del obstáculo de madera con una rampa larga";
        break;
      }

      case 7: {
        // Balancín Saltarín: balancín a la izquierda + cama elástica + repisa alta a la derecha
        platforms = [
          { x: 170, y: 418, w: 54, h: 20, kind: "wood" },
          { x: 132, y: 362, w: 22, h: 90, kind: "wood" },
          { x: 565, y: 515, w: 165, h: 24, angle: 0.14, kind: "bouncy" },
          { x: 825, y: 435, w: 240, h: 26, kind: "snow" },
          { x: 938, y: 362, w: 24, h: 165, kind: "wood" },
        ];
        seesaws = [{ x: 305, y: 385, w: 280, h: 22 }];
        snowballs = [
          { role: "head", x: 225, y: 332, radius: headR },
          { role: "body", x: 765, y: 382, radius: bodyR },
          { role: "base", x: 855, y: 376, radius: baseR },
        ];
        hintStrokes = [
          [{ x: 405, y: 245 }, { x: 430, y: 265 }],
          [{ x: 445, y: 412 }, { x: 725, y: 430 }],
        ];
        hintText = "Inclina el balancín y une el camino hasta la derecha";
        break;
      }

      case 8: {
        // Isla Central: hueco muy ancho con pequeña isla flotante de hielo en el centro
        platforms = [
          { x: 155, y: 235, w: 195, h: 26, angle: 0.22, kind: "snow" },
          { x: 500, y: 365, w: 120, h: 24, angle: 0.1, kind: "ice" },
          { x: 845, y: 475, w: 225, h: 28, kind: "snow" },
          { x: 948, y: 405, w: 24, h: 165, kind: "wood" },
        ];
        snowballs = [
          { role: "head", x: 120, y: 170, radius: headR },
          { role: "body", x: 500, y: 312, radius: bodyR },
          { role: "base", x: 855, y: 418, radius: baseR },
        ];
        hintStrokes = [
          [{ x: 240, y: 258 }, { x: 448, y: 356 }],
          [{ x: 552, y: 374 }, { x: 745, y: 465 }],
        ];
        hintText = "Dibuja dos puentes apoyándote en la isla central";
        break;
      }

      default: {
        // Reto Invernal (60, 70, 80, 90, 100)
        platforms = [
          { x: 165, y: 190, w: 195, h: 24, angle: 0.24, kind: "ice" },
          { x: 835, y: 190, w: 195, h: 24, angle: -0.24, kind: "ice" },
          { x: 500, y: 235, w: 110, h: 24, kind: "wood" },
          { x: 500, y: 525, w: 350, h: 28, kind: "snow" },
          { x: 330, y: 482, w: 22, h: 105, kind: "wood" },
          { x: 670, y: 482, w: 22, h: 105, kind: "wood" },
        ];
        seesaws = [{ x: 500, y: 365, w: 250, h: 20 }];
        snowballs = [
          { role: "head", x: 135, y: 126, radius: headR },
          { role: "body", x: 865, y: 122, radius: bodyR },
          { role: "base", x: 500, y: 468, radius: baseR },
        ];
        hintStrokes = [
          [{ x: 252, y: 218 }, { x: 420, y: 345 }],
          [{ x: 748, y: 218 }, { x: 580, y: 345 }],
        ];
        hintText = "Reúne las tres bolas esquivando el bloque superior";
        break;
      }
    }
  } else {
    /* ==================== ETAPA 3 (NIVELES 101–150 · EXPERTO) ==================== */
    const expertShift = (tierWorld - 1) * 12;

    switch (archetype) {
      case 0: {
        // Zig-Zag Helado: izquierda -> derecha -> abajo izquierda
        platforms = [
          { x: 190, y: 165, w: 210, h: 24, angle: 0.24, kind: "ice" },
          { x: 785, y: 315, w: 230, h: 24, angle: -0.24, kind: "ice" },
          { x: 905, y: 240, w: 24, h: 145, kind: "wood" },
          { x: 265, y: 515, w: 340, h: 28, kind: "snow" },
          { x: 100, y: 445, w: 24, h: 160, kind: "wood" },
          { x: 430, y: 482, w: 22, h: 85, kind: "wood" },
        ];
        snowballs = [
          { role: "head", x: 145, y: 105, radius: headR },
          { role: "body", x: 810, y: 255, radius: bodyR },
          { role: "base", x: 215, y: 460, radius: baseR },
        ];
        hintStrokes = [
          [{ x: 285, y: 192 }, { x: 690, y: 325 }],
          [{ x: 675, y: 345 }, { x: 350, y: 455 }],
        ];
        hintText = "Dibuja un tobogán en zig-zag de arriba a derecha y abajo";
        break;
      }

      case 1: {
        // Gran Abismo: muro aéreo en medio del hueco
        platforms = [
          { x: 150, y: 205, w: 185, h: 24, angle: 0.22, kind: "snow" },
          { x: 500, y: 285 + expertShift * 0.4, w: 26, h: 130, kind: "wood" },
          { x: 845, y: 455, w: 220, h: 28, kind: "snow" },
          { x: 948, y: 385, w: 24, h: 165, kind: "wood" },
        ];
        snowballs = [
          { role: "head", x: 105, y: 142, radius: headR },
          { role: "body", x: 182, y: 160, radius: bodyR },
          { role: "base", x: 855, y: 400, radius: baseR },
        ];
        hintStrokes = [
          [
            { x: 235, y: 228 },
            { x: 485, y: 405 },
            { x: 750, y: 448 },
          ],
        ];
        hintText = "Pasa por debajo de la pared flotante con un puente curvo";
        break;
      }

      case 2: {
        // Doble Balancín en cascada
        platforms = [
          { x: 145, y: 175, w: 165, h: 24, angle: 0.22, kind: "ice" },
          { x: 845, y: 505, w: 220, h: 28, kind: "snow" },
          { x: 948, y: 432, w: 24, h: 165, kind: "wood" },
        ];
        seesaws = [
          { x: 355, y: 305, w: 215, h: 20 },
          { x: 625, y: 410, w: 215, h: 20 },
        ];
        snowballs = [
          { role: "head", x: 115, y: 118, radius: headR },
          { role: "body", x: 585, y: 358, radius: bodyR },
          { role: "base", x: 855, y: 450, radius: baseR },
        ];
        hintStrokes = [
          [{ x: 220, y: 196 }, { x: 315, y: 280 }],
          [{ x: 445, y: 332 }, { x: 560, y: 392 }],
          [{ x: 715, y: 435 }, { x: 775, y: 492 }],
        ];
        hintText = "Conecta los dos balancines hasta la base del muñeco";
        break;
      }

      case 3: {
        // Laberinto de Nieve: techo colgante a la izquierda + muro alto a la derecha
        platforms = [
          { x: 155, y: 215, w: 185, h: 24, angle: 0.22, kind: "snow" },
          { x: 395, y: 215, w: 155, h: 28, kind: "ice" },
          { x: 625, y: 445, w: 26, h: 165, kind: "wood" },
          { x: 500, y: 540, w: 860, h: 26, kind: "snow" },
          { x: 82, y: 455, w: 24, h: 190, kind: "wood" },
          { x: 918, y: 455, w: 24, h: 190, kind: "wood" },
          { x: 485, y: 518, w: 150, h: 22, angle: 0.14, kind: "bouncy" },
        ];
        snowballs = [
          { role: "head", x: 120, y: 154, radius: headR },
          { role: "body", x: 720, y: 492, radius: bodyR },
          { role: "base", x: 830, y: 486, radius: baseR },
        ];
        hintStrokes = [
          [
            { x: 240, y: 240 },
            { x: 430, y: 350 },
            { x: 700, y: 345 },
          ],
        ];
        hintText = "Baja bajo el hielo y salta por encima del muro";
        break;
      }

      case 4: {
        // Tres Islas Flotantes con dos obstáculos intermedios
        platforms = [
          { x: 155, y: 185, w: 180, h: 24, angle: 0.24, kind: "ice" },
          { x: 845, y: 185, w: 180, h: 24, angle: -0.24, kind: "ice" },
          { x: 350, y: 335, w: 92, h: 24, angle: -0.25, kind: "wood" },
          { x: 650, y: 335, w: 92, h: 24, angle: 0.25, kind: "wood" },
          { x: 500, y: 515, w: 300, h: 28, kind: "snow" },
          { x: 355, y: 478, w: 22, h: 95, kind: "wood" },
          { x: 645, y: 478, w: 22, h: 95, kind: "wood" },
        ];
        snowballs = [
          { role: "head", x: 130, y: 124, radius: headR },
          { role: "body", x: 870, y: 120, radius: bodyR },
          { role: "base", x: 500, y: 460, radius: baseR },
        ];
        hintStrokes = [
          [{ x: 235, y: 210 }, { x: 455, y: 420 }],
          [{ x: 765, y: 210 }, { x: 545, y: 420 }],
        ];
        hintText = "Traza dos toboganes pasando sobre los obstáculos hacia el centro";
        break;
      }

      case 5: {
        // Catapulta Real: muro alto en el centro con trampolín y plataforma elevada
        platforms = [
          { x: 150, y: 215, w: 180, h: 24, angle: 0.26, kind: "ice" },
          { x: 315, y: 512, w: 165, h: 24, angle: 0.18, kind: "bouncy" },
          { x: 495, y: 435, w: 26, h: 195, kind: "wood" },
          { x: 805, y: 395, w: 250, h: 26, kind: "snow" },
          { x: 925, y: 325, w: 24, h: 165, kind: "wood" },
        ];
        snowballs = [
          { role: "head", x: 105, y: 148, radius: headR },
          { role: "body", x: 735, y: 344, radius: bodyR },
          { role: "base", x: 840, y: 338, radius: baseR },
        ];
        hintStrokes = [[{ x: 232, y: 242 }, { x: 695, y: 350 }]];
        hintText = "Usa un gran puente alto o el trampolín para superar el muro";
        break;
      }

      case 6: {
        // Cuatro Escalones en cascada con 3 bolas repartidas
        platforms = [
          { x: 135, y: 165, w: 155, h: 22, angle: 0.2, kind: "snow" },
          { x: 375, y: 275, w: 155, h: 22, angle: 0.18, kind: "ice" },
          { x: 615, y: 385, w: 155, h: 22, angle: 0.16, kind: "ice" },
          { x: 845, y: 505, w: 210, h: 28, kind: "snow" },
          { x: 945, y: 435, w: 24, h: 160, kind: "wood" },
        ];
        snowballs = [
          { role: "head", x: 112, y: 110, radius: headR },
          { role: "body", x: 365, y: 222, radius: bodyR },
          { role: "base", x: 855, y: 450, radius: baseR },
        ];
        hintStrokes = [
          [{ x: 205, y: 185 }, { x: 310, y: 262 }],
          [{ x: 445, y: 295 }, { x: 550, y: 372 }],
          [{ x: 685, y: 405 }, { x: 760, y: 492 }],
        ];
        hintText = "Une todos los escalones para bajar en cascada";
        break;
      }

      case 7: {
        // Balancín Valle: balancín alto sobre dos suelos separados por un hueco
        platforms = [
          { x: 165, y: 185, w: 185, h: 24, angle: 0.24, kind: "snow" },
          { x: 835, y: 185, w: 185, h: 24, angle: -0.24, kind: "snow" },
          { x: 235, y: 515, w: 220, h: 26, kind: "snow" },
          { x: 765, y: 515, w: 220, h: 26, kind: "snow" },
          { x: 130, y: 450, w: 24, h: 145, kind: "wood" },
          { x: 870, y: 450, w: 24, h: 145, kind: "wood" },
        ];
        seesaws = [{ x: 500, y: 325, w: 220, h: 20 }];
        snowballs = [
          { role: "head", x: 135, y: 122, radius: headR },
          { role: "body", x: 865, y: 118, radius: bodyR },
          { role: "base", x: 765, y: 460, radius: baseR },
        ];
        hintStrokes = [
          [{ x: 248, y: 212 }, { x: 420, y: 305 }],
          [{ x: 320, y: 505 }, { x: 680, y: 505 }],
        ];
        hintText = "Cierra el hueco inferior con un puente para juntar el muñeco";
        break;
      }

      case 8: {
        // Circuito Rebote: rampa + cama elástica + muro alto + techo deflector
        platforms = [
          { x: 155, y: 190, w: 185, h: 24, angle: 0.25, kind: "ice" },
          { x: 365, y: 505, w: 165, h: 24, angle: 0.16, kind: "bouncy" },
          { x: 555, y: 445, w: 26, h: 175, kind: "wood" },
          { x: 555, y: 165, w: 135, h: 24, angle: 0.18, kind: "ice" },
          { x: 815, y: 505, w: 260, h: 28, kind: "snow" },
          { x: 938, y: 425, w: 24, h: 180, kind: "wood" },
        ];
        snowballs = [
          { role: "head", x: 112, y: 126, radius: headR },
          { role: "body", x: 192, y: 146, radius: bodyR },
          { role: "base", x: 830, y: 450, radius: baseR },
        ];
        hintStrokes = [[{ x: 240, y: 216 }, { x: 725, y: 360 }]];
        hintText = "Pasa entre el techo y el muro con una rampa o un gran salto";
        break;
      }

      default: {
        // Gran Final del Reino de Hielo (110, 120, 130, 140, 150)
        platforms = [
          { x: 145, y: 175, w: 175, h: 24, angle: 0.25, kind: "ice" },
          { x: 855, y: 175, w: 175, h: 24, angle: -0.25, kind: "ice" },
          { x: 345, y: 315, w: 85, h: 22, angle: -0.22, kind: "wood" },
          { x: 655, y: 315, w: 85, h: 22, angle: 0.22, kind: "wood" },
          { x: 500, y: 525, w: 320, h: 28, kind: "snow" },
          { x: 345, y: 480, w: 22, h: 110, kind: "wood" },
          { x: 655, y: 480, w: 22, h: 110, kind: "wood" },
        ];
        seesaws = [{ x: 500, y: 365, w: 230, h: 20 }];
        snowballs = [
          { role: "head", x: 118, y: 116, radius: headR },
          { role: "body", x: 882, y: 112, radius: bodyR },
          { role: "base", x: 500, y: 470, radius: baseR },
        ];
        hintStrokes = [
          [{ x: 225, y: 202 }, { x: 430, y: 350 }],
          [{ x: 775, y: 202 }, { x: 570, y: 350 }],
        ];
        hintText = "Reúne todo el muñeco en el gran parque de hielo";
        break;
      }
    }
  }

  if (shouldMirror) {
    const mirrored = mirrorLevelGeometry(snowballs, platforms, seesaws, hintStrokes);
    snowballs = mirrored.snowballs;
    platforms = mirrored.platforms;
    seesaws = mirrored.seesaws;
    hintStrokes = mirrored.hintStrokes;
  }

  const starsReward =
    tier === 1
      ? tierWorld <= 2
        ? 2
        : 3
      : tier === 2
        ? tierWorld <= 2
          ? 3
          : 4
        : tierWorld <= 2
          ? 4
          : 5;

  const ballCount = snowballs.length;
  const titleList =
    tier === 1
      ? NIEVE_TITLES_EASY
      : tier === 2
        ? NIEVE_TITLES_MEDIUM
        : NIEVE_TITLES_EXPERT;
  const emojiList =
    tier === 1
      ? NIEVE_EMOJIS_EASY
      : tier === 2
        ? NIEVE_EMOJIS_MEDIUM
        : NIEVE_EMOJIS_EXPERT;

  const milestonePrefix =
    level === 1000
      ? "Gran Final 1000"
      : level % 100 === 0
        ? `Capítulo ${chapter} Final`
        : tier === 1
          ? `Gran Muñeco ${world}`
          : tier === 2
            ? `Súper Reto ${world}`
            : `Reino Hielo ${world}`;

  return {
    level,
    emoji: isMilestone ? "👑" : emojiList[archetype],
    title: isMilestone
      ? milestonePrefix
      : level > 150
        ? `${titleList[archetype]} · C${chapter}`
        : tierWorld > 1
          ? `${titleList[archetype]} ${tierWorld}`
          : titleList[archetype],
    objective: `Une las ${ballCount} bolas de nieve`,
    starsReward,
    hintText,
    hintStrokes,
    snowballs,
    platforms,
    seesaws: seesaws.length > 0 ? seesaws : undefined,
  };
});

/* ============================================================================
 * 8. COLOREAR DIBUJOS — 50 LÁMINAS DE COLOREADO TÁCTIL (TOCAR PARA RELLENAR)
 * ========================================================================== */

export interface ColorearLevelConfig extends LevelMeta {
  templateId: ColoringTemplateId;
  minRegions: number;
  minColors: number;
  starsReward: number;
}

export const COLOREAR_LEVELS: ColorearLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const world = Math.floor(idx / 10) + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const isMilestone = level % 10 === 0;

  let templateId: ColoringTemplateId;
  if (level <= 20) {
    templateId = COLORING_TEMPLATE_ORDER[idx];
  } else {
    templateId = COLORING_TEMPLATE_ORDER[(idx * 3 + world) % COLORING_TEMPLATE_ORDER.length];
  }

  const tpl = COLORING_TEMPLATES[templateId];
  const totalRegions = tpl.regions.length;
  const minRegions =
    tier === 1
      ? world === 1
        ? Math.max(4, Math.ceil(totalRegions * 0.6))
        : world <= 3
          ? Math.max(5, Math.ceil(totalRegions * 0.75))
          : totalRegions
      : tier === 2
        ? Math.max(6, Math.ceil(totalRegions * 0.85))
        : totalRegions;

  const rawMinColors =
    tier === 1
      ? world === 1 ? 2 : world <= 3 ? 3 : 4
      : tier === 2 ? 5 : 6;
  const minColors = Math.min(totalRegions, rawMinColors);

  const starsReward = tier === 1 ? (world <= 2 ? 2 : 3) : tier === 2 ? 4 : 5;
  const edition = Math.floor(idx / 20) + 1;

  const objective =
    minRegions >= totalRegions
      ? `Colorea todo con ${minColors}+ colores`
      : `Colorea ${minRegions} partes con ${minColors} colores`;

  return {
    level,
    emoji: isMilestone ? "👑" : tpl.emoji,
    title: edition > 1 ? `${tpl.title} ${edition}` : tpl.title,
    objective,
    templateId,
    minRegions,
    minColors,
    starsReward,
  };
});
