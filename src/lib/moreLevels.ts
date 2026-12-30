import type { LevelMeta } from "@/components/LevelBar";

/* ============================================================================
 * 15. SUMAS VISUALES — 150 NIVELES (SUMAS HASTA 5 → 10 → 15 Y RESTAS SUAVES)
 * ========================================================================== */

export type MathOp = "add" | "sub";

export interface SumasLevelConfig extends LevelMeta {
  op: MathOp;
  maxResult: number;
  choiceCount: number;
  goalRounds: number;
  starsReward: number;
  emoji: string;
  itemPlural: string;
}

const SUMAS_THEMES = [
  { emoji: "🍎", plural: "manzanas" },
  { emoji: "🐥", plural: "pollitos" },
  { emoji: "🍓", plural: "fresas" },
  { emoji: "🦕", plural: "dinosaurios" },
  { emoji: "🚗", plural: "coches" },
  { emoji: "⭐", plural: "estrellas" },
  { emoji: "🐠", plural: "peces" },
  { emoji: "🎈", plural: "globos" },
  { emoji: "🍪", plural: "galletas" },
  { emoji: "🦋", plural: "mariposas" },
];

export const SUMAS_LEVELS: SumasLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const isMilestone = level % 10 === 0;
  const theme = SUMAS_THEMES[idx % SUMAS_THEMES.length];

  const op: MathOp = tier === 3 && level % 3 === 0 ? "sub" : "add";
  const maxResult =
    tier === 1
      ? level <= 15 ? 4 : level <= 35 ? 5 : 6
      : tier === 2
        ? level <= 75 ? 8 : 10
        : op === "sub" ? 10 : level <= 125 ? 12 : 15;

  const choiceCount = tier === 1 ? (level <= 15 ? 3 : 3) : 4;
  const goalRounds = tier === 1 ? (level <= 15 ? 3 : 4) : tier === 2 ? 5 : 6;
  const starsReward = tier === 1 ? (level <= 20 ? 2 : 3) : tier === 2 ? 4 : 5;

  return {
    level,
    emoji: isMilestone ? "👑" : theme.emoji,
    title: isMilestone
      ? `Genio Mates ${level / 10}`
      : op === "sub"
        ? `Resta hasta ${maxResult}`
        : `Suma hasta ${maxResult}`,
    objective:
      op === "sub"
        ? `Resuelve ${goalRounds} restas visuales`
        : `Resuelve ${goalRounds} sumas visuales`,
    op,
    maxResult,
    choiceCount,
    goalRounds,
    starsReward,
    itemPlural: theme.plural,
  };
});

/* ============================================================================
 * 16. CLASIFICAR EN CESTAS — 150 NIVELES (2 → 3 → 4 CESTAS TEMÁTICAS)
 * ========================================================================== */

export interface SortBucket {
  id: string;
  label: string;
  icon: string;
  bgClass: string;
  borderClass: string;
  items: Array<{ emoji: string; name: string }>;
}

export interface ClasificarLevelConfig extends LevelMeta {
  buckets: SortBucket[];
  goalItems: number;
  starsReward: number;
}

const SORT_PACKS_2: Array<{ title: string; emoji: string; buckets: SortBucket[] }> = [
  {
    title: "Frutas y Animales",
    emoji: "🍎",
    buckets: [
      {
        id: "frutas",
        label: "Frutas",
        icon: "🍓",
        bgClass: "from-rose-400 to-pink-500",
        borderClass: "border-b-rose-700",
        items: [
          { emoji: "🍎", name: "manzana" },
          { emoji: "🍌", name: "plátano" },
          { emoji: "🍉", name: "sandía" },
          { emoji: "🍇", name: "uvas" },
          { emoji: "🍓", name: "fresa" },
          { emoji: "🍊", name: "naranja" },
        ],
      },
      {
        id: "animales",
        label: "Animales",
        icon: "🐶",
        bgClass: "from-emerald-400 to-green-500",
        borderClass: "border-b-green-700",
        items: [
          { emoji: "🐶", name: "perro" },
          { emoji: "🐱", name: "gato" },
          { emoji: "🦁", name: "león" },
          { emoji: "🐘", name: "elefante" },
          { emoji: "🐵", name: "mono" },
          { emoji: "🐸", name: "rana" },
        ],
      },
    ],
  },
  {
    title: "Mar y Cielo",
    emoji: "🐳",
    buckets: [
      {
        id: "mar",
        label: "En el Mar",
        icon: "🌊",
        bgClass: "from-sky-400 to-blue-600",
        borderClass: "border-b-blue-800",
        items: [
          { emoji: "🐠", name: "pez" },
          { emoji: "🐳", name: "ballena" },
          { emoji: "🐙", name: "pulpo" },
          { emoji: "🦀", name: "cangrejo" },
          { emoji: "🐬", name: "delfín" },
          { emoji: "🐢", name: "tortuga" },
        ],
      },
      {
        id: "cielo",
        label: "En el Cielo",
        icon: "☁️",
        bgClass: "from-amber-400 to-orange-500",
        borderClass: "border-b-orange-700",
        items: [
          { emoji: "✈️", name: "avión" },
          { emoji: "🚀", name: "cohete" },
          { emoji: "🦋", name: "mariposa" },
          { emoji: "🐝", name: "abeja" },
          { emoji: "🎈", name: "globo" },
          { emoji: "🚁", name: "helicóptero" },
        ],
      },
    ],
  },
  {
    title: "Vehículos y Comida",
    emoji: "🚗",
    buckets: [
      {
        id: "vehiculos",
        label: "Vehículos",
        icon: "🚗",
        bgClass: "from-indigo-400 to-violet-500",
        borderClass: "border-b-indigo-800",
        items: [
          { emoji: "🚗", name: "coche" },
          { emoji: "🚂", name: "tren" },
          { emoji: "🚌", name: "autobús" },
          { emoji: "🚒", name: "bomberos" },
          { emoji: "🚜", name: "tractor" },
          { emoji: "⛵", name: "barco" },
        ],
      },
      {
        id: "comida",
        label: "Rico",
        icon: "🍕",
        bgClass: "from-amber-400 to-rose-500",
        borderClass: "border-b-rose-700",
        items: [
          { emoji: "🍕", name: "pizza" },
          { emoji: "🍦", name: "helado" },
          { emoji: "🍩", name: "donut" },
          { emoji: "🍪", name: "galleta" },
          { emoji: "🎂", name: "tarta" },
          { emoji: "🧀", name: "queso" },
        ],
      },
    ],
  },
  {
    title: "Rojo y Azul",
    emoji: "🎨",
    buckets: [
      {
        id: "rojo",
        label: "Rojo",
        icon: "🔴",
        bgClass: "from-rose-500 to-red-600",
        borderClass: "border-b-red-800",
        items: [
          { emoji: "🍎", name: "manzana roja" },
          { emoji: "🍓", name: "fresa" },
          { emoji: "🚒", name: "camión rojo" },
          { emoji: "🐞", name: "mariquita" },
          { emoji: "🎈", name: "globo rojo" },
          { emoji: "❤️", name: "corazón rojo" },
        ],
      },
      {
        id: "azul",
        label: "Azul",
        icon: "🔵",
        bgClass: "from-sky-400 to-blue-600",
        borderClass: "border-b-blue-800",
        items: [
          { emoji: "🐳", name: "ballena azul" },
          { emoji: "🐬", name: "delfín" },
          { emoji: "🫐", name: "arándanos" },
          { emoji: "🧢", name: "gorra azul" },
          { emoji: "🚙", name: "coche azul" },
          { emoji: "💙", name: "corazón azul" },
        ],
      },
    ],
  },
];

const SORT_PACKS_3: Array<{ title: string; emoji: string; buckets: SortBucket[] }> = [
  {
    title: "3 Colores",
    emoji: "🌈",
    buckets: [
      SORT_PACKS_2[3].buckets[0],
      SORT_PACKS_2[3].buckets[1],
      {
        id: "amarillo",
        label: "Amarillo",
        icon: "🟡",
        bgClass: "from-yellow-400 to-amber-500",
        borderClass: "border-b-amber-700",
        items: [
          { emoji: "🍌", name: "plátano" },
          { emoji: "☀️", name: "sol" },
          { emoji: "🐥", name: "pollito" },
          { emoji: "🍋", name: "limón" },
          { emoji: "⭐", name: "estrella" },
          { emoji: "🚕", name: "taxi" },
        ],
      },
    ],
  },
  {
    title: "Tierra, Mar y Aire",
    emoji: "🌍",
    buckets: [
      SORT_PACKS_2[0].buckets[1],
      SORT_PACKS_2[1].buckets[0],
      SORT_PACKS_2[1].buckets[1],
    ],
  },
  {
    title: "Frutas, Vehículos y Rico",
    emoji: "🧺",
    buckets: [
      SORT_PACKS_2[0].buckets[0],
      SORT_PACKS_2[2].buckets[0],
      SORT_PACKS_2[2].buckets[1],
    ],
  },
];

const SORT_PACK_4: SortBucket[] = [
  ...SORT_PACKS_3[0].buckets,
  {
    id: "verde",
    label: "Verde",
    icon: "🟢",
    bgClass: "from-lime-400 to-emerald-600",
    borderClass: "border-b-emerald-800",
    items: [
      { emoji: "🐸", name: "rana" },
      { emoji: "🐢", name: "tortuga" },
      { emoji: "🍏", name: "manzana verde" },
      { emoji: "🌳", name: "árbol" },
      { emoji: "🦕", name: "dinosaurio" },
      { emoji: "🍀", name: "trébol" },
    ],
  },
];

export const CLASIFICAR_LEVELS: ClasificarLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const isMilestone = level % 10 === 0;

  let buckets: SortBucket[];
  let title: string;
  let emoji: string;

  if (tier === 1) {
    const p = SORT_PACKS_2[idx % SORT_PACKS_2.length];
    buckets = p.buckets;
    title = p.title;
    emoji = p.emoji;
  } else if (tier === 2) {
    const p = SORT_PACKS_3[idx % SORT_PACKS_3.length];
    buckets = p.buckets;
    title = p.title;
    emoji = p.emoji;
  } else {
    if (level % 2 === 0) {
      buckets = SORT_PACK_4;
      title = "4 Colores";
      emoji = "🌈";
    } else {
      const p = SORT_PACKS_3[idx % SORT_PACKS_3.length];
      buckets = p.buckets;
      title = `${p.title} Pro`;
      emoji = p.emoji;
    }
  }

  const goalItems = tier === 1 ? (level <= 15 ? 5 : 6) : tier === 2 ? 8 : 10;
  const starsReward = tier === 1 ? (level <= 20 ? 2 : 3) : tier === 2 ? 4 : 5;

  return {
    level,
    emoji: isMilestone ? "👑" : emoji,
    title: isMilestone ? `Súper Orden ${level / 10}` : title,
    objective: `Clasifica ${goalItems} dibujos`,
    buckets,
    goalItems,
    starsReward,
  };
});

/* ============================================================================
 * 17. ¡ATRAPA AL TOPO! — 150 NIVELES (4 → 6 → 9 MADRIGUERAS, RITMO SUAVE)
 * ========================================================================== */

export interface ToposLevelConfig extends LevelMeta {
  holeCount: number;
  goalHits: number;
  stayMs: number;
  hasDecoy: boolean;
  targetEmoji: string;
  targetName: string;
  decoyEmoji: string;
  starsReward: number;
}

const TOPO_THEMES = [
  { targetEmoji: "🐹", targetName: "topito", decoyEmoji: "😴" },
  { targetEmoji: "🦕", targetName: "dinosaurio", decoyEmoji: "🌵" },
  { targetEmoji: "⭐", targetName: "estrella", decoyEmoji: "☁️" },
  { targetEmoji: "🐥", targetName: "pollito", decoyEmoji: "🐸" },
  { targetEmoji: "🚀", targetName: "cohete", decoyEmoji: "🛸" },
  { targetEmoji: "🍓", targetName: "fresa", decoyEmoji: "🥦" },
  { targetEmoji: "🐶", targetName: "perrito", decoyEmoji: "🐱" },
  { targetEmoji: "🦋", targetName: "mariposa", decoyEmoji: "🐝" },
];

export const TOPOS_LEVELS: ToposLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const isMilestone = level % 10 === 0;
  const theme = TOPO_THEMES[idx % TOPO_THEMES.length];

  const holeCount = tier === 1 ? (level <= 20 ? 4 : 6) : tier === 2 ? (level <= 75 ? 6 : 9) : 9;
  const goalHits = tier === 1 ? (level <= 15 ? 5 : 7) : tier === 2 ? 9 : 11;
  // Tiempos siempre generosos y amables para 4-5 años
  const stayMs = tier === 1 ? 2100 : tier === 2 ? 1650 : 1300;
  const hasDecoy = tier >= 2 || level >= 25;
  const starsReward = tier === 1 ? (level <= 20 ? 2 : 3) : tier === 2 ? 4 : 5;

  return {
    level,
    emoji: isMilestone ? "👑" : theme.targetEmoji,
    title: isMilestone ? `Cazador ${level / 10}` : `Atrapa ${theme.targetName}`,
    objective: `Toca ${goalHits} veces al ${theme.targetName}`,
    holeCount,
    goalHits,
    stayMs,
    hasDecoy,
    targetEmoji: theme.targetEmoji,
    targetName: theme.targetName,
    decoyEmoji: theme.decoyEmoji,
    starsReward,
  };
});

/* ============================================================================
 * 18. ECO MUSICAL (SIMÓN DICE) — 150 NIVELES (2–3 → 4–5 → 5–7 PASOS)
 * ========================================================================== */

export interface EcoLevelConfig extends LevelMeta {
  padCount: number;
  startLength: number;
  roundsInLevel: number;
  tempoMs: number;
  starsReward: number;
}

export const ECO_LEVELS: EcoLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const isMilestone = level % 10 === 0;

  const padCount = tier === 1 ? 4 : tier === 2 ? (level <= 75 ? 4 : 5) : 6;
  const startLength =
    tier === 1
      ? level <= 20 ? 2 : 3
      : tier === 2
        ? level <= 75 ? 3 : 4
        : level <= 125 ? 4 : 5;
  const roundsInLevel = tier === 1 ? 2 : 3;
  const tempoMs = tier === 1 ? 680 : tier === 2 ? 560 : 480;
  const starsReward = tier === 1 ? (level <= 20 ? 2 : 3) : tier === 2 ? 4 : 5;

  return {
    level,
    emoji: isMilestone ? "👑" : ["🎧", "🎵", "🎹", "🥁", "🌟"][idx % 5],
    title: isMilestone
      ? `Maestro Eco ${level / 10}`
      : `Eco ${startLength + roundsInLevel - 1} pasos`,
    objective: `Repite ${roundsInLevel} melodías de luz`,
    padCount,
    startLength,
    roundsInLevel,
    tempoMs,
    starsReward,
  };
});

/* ============================================================================
 * 19. FORMAS Y ENCAJES — 150 NIVELES (3–4 → 5–6 → 6–8 FIGURAS GEOMÉTRICAS)
 * ========================================================================== */

export type GeoShapeKind =
  | "circle"
  | "square"
  | "triangle"
  | "rect"
  | "star"
  | "heart"
  | "diamond"
  | "oval";

export interface ShapeSlotSpec {
  id: string;
  shape: GeoShapeKind;
  name: string;
  color: string;
  x: number;
  y: number;
  size: number;
}

export interface FormasLevelConfig extends LevelMeta {
  sceneTitle: string;
  slots: ShapeSlotSpec[];
  starsReward: number;
}

const SHAPE_BLUEPRINTS: Array<{
  title: string;
  emoji: string;
  slots: ShapeSlotSpec[];
}> = [
  {
    title: "Casita",
    emoji: "🏠",
    slots: [
      { id: "tejado", shape: "triangle", name: "triángulo", color: "#EF4444", x: 300, y: 120, size: 115 },
      { id: "pared", shape: "square", name: "cuadrado", color: "#FACC15", x: 300, y: 265, size: 125 },
      { id: "sol", shape: "circle", name: "círculo", color: "#FB923C", x: 485, y: 85, size: 68 },
      { id: "puerta", shape: "rect", name: "rectángulo", color: "#B45309", x: 300, y: 295, size: 68 },
      { id: "estrella", shape: "star", name: "estrella", color: "#A855F7", x: 115, y: 90, size: 64 },
      { id: "corazon", shape: "heart", name: "corazón", color: "#EC4899", x: 120, y: 270, size: 64 },
      { id: "rombo", shape: "diamond", name: "rombo", color: "#38BDF8", x: 485, y: 265, size: 64 },
    ],
  },
  {
    title: "Cohete",
    emoji: "🚀",
    slots: [
      { id: "punta", shape: "triangle", name: "triángulo", color: "#EF4444", x: 300, y: 95, size: 95 },
      { id: "cuerpo", shape: "rect", name: "rectángulo", color: "#38BDF8", x: 300, y: 225, size: 118 },
      { id: "ventana", shape: "circle", name: "círculo", color: "#FACC15", x: 300, y: 205, size: 58 },
      { id: "fuego", shape: "diamond", name: "rombo", color: "#F97316", x: 300, y: 340, size: 68 },
      { id: "estrella1", shape: "star", name: "estrella", color: "#FDE047", x: 120, y: 115, size: 66 },
      { id: "planeta", shape: "oval", name: "óvalo", color: "#A855F7", x: 485, y: 125, size: 78 },
      { id: "corazon", shape: "heart", name: "corazón", color: "#EC4899", x: 120, y: 285, size: 64 },
    ],
  },
  {
    title: "Robot",
    emoji: "🤖",
    slots: [
      { id: "cabeza", shape: "square", name: "cuadrado", color: "#38BDF8", x: 300, y: 115, size: 96 },
      { id: "cuerpo", shape: "rect", name: "rectángulo", color: "#3B82F6", x: 300, y: 260, size: 124 },
      { id: "antena", shape: "star", name: "estrella", color: "#FACC15", x: 300, y: 42, size: 46 },
      { id: "brazo_izq", shape: "oval", name: "óvalo", color: "#22C55E", x: 165, y: 245, size: 74 },
      { id: "brazo_der", shape: "diamond", name: "rombo", color: "#F97316", x: 435, y: 245, size: 70 },
      { id: "corazon", shape: "heart", name: "corazón", color: "#EF4444", x: 300, y: 260, size: 58 },
      { id: "pie", shape: "circle", name: "círculo", color: "#A855F7", x: 165, y: 115, size: 60 },
    ],
  },
  {
    title: "Tren",
    emoji: "🚂",
    slots: [
      { id: "cabina", shape: "square", name: "cuadrado", color: "#3B82F6", x: 385, y: 185, size: 112 },
      { id: "caldera", shape: "rect", name: "rectángulo", color: "#EF4444", x: 225, y: 215, size: 124 },
      { id: "rueda1", shape: "circle", name: "círculo", color: "#FACC15", x: 195, y: 315, size: 72 },
      { id: "techo", shape: "triangle", name: "triángulo", color: "#22C55E", x: 385, y: 95, size: 84 },
      { id: "humo", shape: "oval", name: "óvalo", color: "#38BDF8", x: 175, y: 95, size: 76 },
      { id: "estrella", shape: "star", name: "estrella", color: "#A855F7", x: 505, y: 105, size: 62 },
      { id: "rombo", shape: "diamond", name: "rombo", color: "#F97316", x: 505, y: 295, size: 62 },
    ],
  },
  {
    title: "Jardín",
    emoji: "🌸",
    slots: [
      { id: "sol", shape: "circle", name: "círculo", color: "#FACC15", x: 475, y: 92, size: 78 },
      { id: "copa", shape: "triangle", name: "triángulo", color: "#22C55E", x: 185, y: 165, size: 115 },
      { id: "tronco", shape: "rect", name: "rectángulo", color: "#B45309", x: 185, y: 295, size: 80 },
      { id: "flor", shape: "heart", name: "corazón", color: "#EC4899", x: 375, y: 245, size: 82 },
      { id: "estrella", shape: "star", name: "estrella", color: "#A855F7", x: 335, y: 105, size: 68 },
      { id: "nube", shape: "oval", name: "óvalo", color: "#38BDF8", x: 120, y: 78, size: 76 },
      { id: "maceta", shape: "square", name: "cuadrado", color: "#F97316", x: 485, y: 295, size: 72 },
    ],
  },
];

export const FORMAS_LEVELS: FormasLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const isMilestone = level % 10 === 0;
  const bp = SHAPE_BLUEPRINTS[idx % SHAPE_BLUEPRINTS.length];

  const slotCount =
    tier === 1
      ? level <= 15 ? 3 : 4
      : tier === 2 ? 5 : 7;

  const slots = bp.slots.slice(0, slotCount);
  const starsReward = tier === 1 ? (level <= 20 ? 2 : 3) : tier === 2 ? 4 : 5;

  return {
    level,
    emoji: isMilestone ? "👑" : bp.emoji,
    title: isMilestone ? `Maestro Formas ${level / 10}` : bp.title,
    objective: `Encaja las ${slots.length} figuras`,
    sceneTitle: bp.title,
    slots,
    starsReward,
  };
});

/* ============================================================================
 * 20. BUSCA Y ENCUENTRA — 150 NIVELES (12 → 20 → 28 DIBUJOS EN ESCENA)
 * ========================================================================== */

export interface BuscarLevelConfig extends LevelMeta {
  totalItems: number;
  targetCount: number;
  targetEmoji: string;
  targetPlural: string;
  distractorEmojis: string[];
  sceneBg: string;
  starsReward: number;
}

const BUSCAR_THEMES = [
  { targetEmoji: "🦋", targetPlural: "mariposas", distractors: ["🌻", "🐞", "🐝", "🍀", "🍄", "🌸"], sceneBg: "from-lime-100 to-emerald-100" },
  { targetEmoji: "⭐", targetPlural: "estrellas", distractors: ["🌙", "🪐", "🚀", "🛸", "☄️", "🤖"], sceneBg: "from-indigo-200 to-purple-100" },
  { targetEmoji: "🐠", targetPlural: "peces", distractors: ["🐙", "🦀", "🐳", "🐢", "🐬", "🪸"], sceneBg: "from-cyan-100 to-sky-200" },
  { targetEmoji: "🦕", targetPlural: "dinosaurios", distractors: ["🌴", "🌋", "🥚", "🦖", "🌿", "🪨"], sceneBg: "from-emerald-100 to-amber-100" },
  { targetEmoji: "🍓", targetPlural: "fresas", distractors: ["🍎", "🍌", "🍉", "🍇", "🍊", "🍒"], sceneBg: "from-rose-100 to-pink-100" },
  { targetEmoji: "🚗", targetPlural: "coches", distractors: ["🚌", "🚂", "✈️", "⛵", "🚜", "🚁"], sceneBg: "from-sky-100 to-amber-100" },
  { targetEmoji: "🐥", targetPlural: "pollitos", distractors: ["🐶", "🐱", "🐮", "🐷", "🐰", "🐑"], sceneBg: "from-yellow-100 to-lime-100" },
  { targetEmoji: "⛄", targetPlural: "muñecos", distractors: ["❄️", "🐧", "🛷", "🌲", "🧊", "🧣"], sceneBg: "from-sky-100 to-indigo-100" },
];

export const BUSCAR_LEVELS: BuscarLevelConfig[] = Array.from({ length: 1000 }, (_, idx) => {
  const level = idx + 1;
  const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
  const isMilestone = level % 10 === 0;
  const theme = BUSCAR_THEMES[idx % BUSCAR_THEMES.length];

  const totalItems = tier === 1 ? (level <= 20 ? 12 : 16) : tier === 2 ? 20 : 28;
  const targetCount = tier === 1 ? (level <= 15 ? 2 : 3) : tier === 2 ? 4 : 5;
  const starsReward = tier === 1 ? (level <= 20 ? 2 : 3) : tier === 2 ? 4 : 5;

  return {
    level,
    emoji: isMilestone ? "👑" : theme.targetEmoji,
    title: isMilestone ? `Súper Ojo ${level / 10}` : `Busca ${theme.targetPlural}`,
    objective: `Encuentra ${targetCount} ${theme.targetPlural}`,
    totalItems,
    targetCount,
    targetEmoji: theme.targetEmoji,
    targetPlural: theme.targetPlural,
    distractorEmojis: theme.distractors,
    sceneBg: theme.sceneBg,
    starsReward,
  };
});
