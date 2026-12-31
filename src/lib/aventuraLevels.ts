import type { LevelMeta } from "@/components/LevelBar";

export const AVENTURA_VIEW_W = 1000;
export const AVENTURA_VIEW_H = 560;

export interface AventuraWorldTheme {
  id: string;
  name: string;
  worldEmoji: string;
  friendEmoji: string;
  friendName: string;
  critterEmoji: string;
  hatEmoji: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  hillBack: string;
  hillFront: string;
  groundTop: string;
  groundBody: string;
  groundBorder: string;
  accentColor: string;
  isNight?: boolean;
}

export interface AdvPlatform {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "ground" | "cloud" | "moving";
  moveAxis?: "x" | "y";
  moveRange?: number;
  moveSpeed?: number;
  movePhase?: number;
}

export interface AdvSpring {
  x: number;
  y: number;
  w: number;
}

export interface AdvStar {
  x: number;
  y: number;
}

export interface AdvCritter {
  x: number;
  y: number;
  minX: number;
  maxX: number;
  speed: number;
  emoji: string;
}

export interface AventuraLevelConfig extends LevelMeta {
  theme: AventuraWorldTheme;
  worldWidth: number;
  spawn: { x: number; y: number };
  goal: { x: number; y: number };
  keyPos?: { x: number; y: number };
  platforms: AdvPlatform[];
  springs: AdvSpring[];
  stars: AdvStar[];
  critters: AdvCritter[];
  starsReward: number;
}

export const AVENTURA_WORLDS: AventuraWorldTheme[] = [
  {
    id: "pradera",
    name: "Pradera Verde",
    worldEmoji: "🌱",
    friendEmoji: "🐶",
    friendName: "al perrito",
    critterEmoji: "🐌",
    hatEmoji: "🧢",
    skyTop: "#38BDF8",
    skyMid: "#BAE6FD",
    skyBottom: "#FEF9C3",
    hillBack: "#86EFAC",
    hillFront: "#4ADE80",
    groundTop: "#22C55E",
    groundBody: "#B45309",
    groundBorder: "#15803D",
    accentColor: "#FACC15",
  },
  {
    id: "dinos",
    name: "Valle Dino",
    worldEmoji: "🦕",
    friendEmoji: "🦕",
    friendName: "al bebé dinosaurio",
    critterEmoji: "🪲",
    hatEmoji: "🤠",
    skyTop: "#60A5FA",
    skyMid: "#FDE68A",
    skyBottom: "#D9F99D",
    hillBack: "#A3E635",
    hillFront: "#65A30D",
    groundTop: "#84CC16",
    groundBody: "#92400E",
    groundBorder: "#4D7C0F",
    accentColor: "#F97316",
  },
  {
    id: "nieve",
    name: "Parque Nieve",
    worldEmoji: "❄️",
    friendEmoji: "🐧",
    friendName: "al pingüino",
    critterEmoji: "☃️",
    hatEmoji: "🧣",
    skyTop: "#0EA5E9",
    skyMid: "#BAE6FD",
    skyBottom: "#F0F9FF",
    hillBack: "#E0F2FE",
    hillFront: "#BAE6FD",
    groundTop: "#FFFFFF",
    groundBody: "#38BDF8",
    groundBorder: "#0284C7",
    accentColor: "#F43F5E",
  },
  {
    id: "pirata",
    name: "Playa Pirata",
    worldEmoji: "🏝️",
    friendEmoji: "🦜",
    friendName: "al loro",
    critterEmoji: "🦀",
    hatEmoji: "🏴‍☠️",
    skyTop: "#06B6D4",
    skyMid: "#67E8F9",
    skyBottom: "#FEF3C7",
    hillBack: "#FDE047",
    hillFront: "#FBBF24",
    groundTop: "#FACC15",
    groundBody: "#D97706",
    groundBorder: "#B45309",
    accentColor: "#EC4899",
  },
  {
    id: "arcoiris",
    name: "Nubes Arcoíris",
    worldEmoji: "🌈",
    friendEmoji: "🦄",
    friendName: "al unicornio",
    critterEmoji: "🐝",
    hatEmoji: "✨",
    skyTop: "#A855F7",
    skyMid: "#F472B6",
    skyBottom: "#FEF08A",
    hillBack: "#FBCFE8",
    hillFront: "#E9D5FF",
    groundTop: "#F472B6",
    groundBody: "#C084FC",
    groundBorder: "#9333EA",
    accentColor: "#FDE047",
  },
  {
    id: "oceano",
    name: "Reino Marino",
    worldEmoji: "🌊",
    friendEmoji: "🐬",
    friendName: "al delfín",
    critterEmoji: "🐙",
    hatEmoji: "🤿",
    skyTop: "#0284C7",
    skyMid: "#38BDF8",
    skyBottom: "#A5F3FC",
    hillBack: "#22D3EE",
    hillFront: "#06B6D4",
    groundTop: "#2DD4BF",
    groundBody: "#0E7490",
    groundBorder: "#155E75",
    accentColor: "#FACC15",
  },
  {
    id: "castillo",
    name: "Castillo Mágico",
    worldEmoji: "🏰",
    friendEmoji: "🐉",
    friendName: "al dragón amigo",
    critterEmoji: "🐸",
    hatEmoji: "👑",
    skyTop: "#6366F1",
    skyMid: "#A5B4FC",
    skyBottom: "#FCE7F3",
    hillBack: "#C4B5FD",
    hillFront: "#8B5CF6",
    groundTop: "#A78BFA",
    groundBody: "#4C1D95",
    groundBorder: "#6D28D9",
    accentColor: "#FBBF24",
  },
  {
    id: "galaxia",
    name: "Galaxia Estelar",
    worldEmoji: "🪐",
    friendEmoji: "🤖",
    friendName: "al robot amigo",
    critterEmoji: "👾",
    hatEmoji: "🚀",
    skyTop: "#0F172A",
    skyMid: "#1E1B4B",
    skyBottom: "#4338CA",
    hillBack: "#3730A3",
    hillFront: "#312E81",
    groundTop: "#818CF8",
    groundBody: "#1E293B",
    groundBorder: "#6366F1",
    accentColor: "#FDE047",
    isNight: true,
  },
  {
    id: "selva",
    name: "Selva Dorada",
    worldEmoji: "🌴",
    friendEmoji: "🦁",
    friendName: "al león",
    critterEmoji: "🐵",
    hatEmoji: "🌿",
    skyTop: "#10B981",
    skyMid: "#6EE7B7",
    skyBottom: "#FEF3C7",
    hillBack: "#34D399",
    hillFront: "#059669",
    groundTop: "#10B981",
    groundBody: "#78350F",
    groundBorder: "#047857",
    accentColor: "#F59E0B",
  },
  {
    id: "reino",
    name: "Gran Reino Dani",
    worldEmoji: "👑",
    friendEmoji: "🐱",
    friendName: "al gatito real",
    critterEmoji: "🐞",
    hatEmoji: "👑",
    skyTop: "#EC4899",
    skyMid: "#F59E0B",
    skyBottom: "#FEF08A",
    hillBack: "#FDE047",
    hillFront: "#FB7185",
    groundTop: "#F59E0B",
    groundBody: "#9D174D",
    groundBorder: "#B45309",
    accentColor: "#FFFFFF",
  },
];

// PRNG determinista rápido (mulberry32) para que cada uno de los 1.000 niveles sea único y reproducible
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const AVENTURA_LEVELS: AventuraLevelConfig[] = Array.from(
  { length: 1000 },
  (_, idx) => {
    const level = idx + 1;
    const chapter = Math.floor(idx / 100); // 0..9 (10 mundos)
    const world = Math.floor(idx / 10) + 1; // 1..100
    const tier = level <= 50 ? 1 : level <= 100 ? 2 : 3;
    const isMilestone = level % 10 === 0;
    const theme = AVENTURA_WORLDS[chapter % AVENTURA_WORLDS.length];
    const rand = mulberry32(level * 2654435761 + 17);

    // Número de tramos principales (crece suavemente con el nivel, siempre cómodo para 4-5 años)
    const segmentCount =
      tier === 1
        ? level <= 5
          ? 4
          : level <= 20
            ? 5
            : 6
        : tier === 2
          ? 7
          : 8;

    const platforms: AdvPlatform[] = [];
    const springs: AdvSpring[] = [];
    const stars: AdvStar[] = [];
    const critters: AdvCritter[] = [];

    // Plataforma inicial amplia y segura
    let cursorX = 0;
    let currentY = 445;
    const startW = 300;
    platforms.push({
      x: 0,
      y: currentY,
      w: startW,
      h: 130,
      kind: "ground",
    });
    const spawn = { x: 96, y: currentY - 64 };
    cursorX = startW;

    let keyPos: { x: number; y: number } | undefined;
    const needsKey = level >= 6;
    const keySegment = Math.max(1, Math.floor(segmentCount * 0.6));

    for (let s = 0; s < segmentCount; s++) {
      // Hueco garantizado saltable cómodamente (salto simple cubre ~210px, doble salto ~340px)
      const maxGap = tier === 1 ? 88 : tier === 2 ? 115 : 132;
      const minGap = tier === 1 ? 45 : 65;
      const gap = Math.round(minGap + rand() * (maxGap - minGap));
      cursorX += gap;

      // Cambio de altura siempre alcanzable (subida máx 95px, o con muelle si sube más)
      const rawDelta = Math.round((rand() - 0.48) * 140);
      let nextY = Math.max(245, Math.min(460, currentY + rawDelta));
      const needsSpring = currentY - nextY > 72;

      if (needsSpring && platforms.length > 0) {
        const prev = platforms[platforms.length - 1];
        if (prev.kind === "ground" && prev.w >= 140) {
          springs.push({
            x: prev.x + prev.w - 58,
            y: prev.y,
            w: 48,
          });
        } else {
          // Si la anterior no tiene muelle, limitar la subida a 68px
          nextY = Math.max(245, currentY - 68);
        }
      }

      const isMoving =
        tier >= 2 &&
        s > 0 &&
        s < segmentCount - 1 &&
        s !== keySegment &&
        rand() < (tier === 2 ? 0.28 : 0.36);

      if (isMoving) {
        const platW = 148;
        const moveAxis: "x" | "y" = rand() < 0.55 ? "x" : "y";
        const moveRange = moveAxis === "x" ? 42 : 36;
        platforms.push({
          x: cursorX + (moveAxis === "x" ? moveRange : 0),
          y: nextY,
          w: platW,
          h: 28,
          kind: "moving",
          moveAxis,
          moveRange,
          moveSpeed: tier === 2 ? 1.25 : 1.55,
          movePhase: s * 1.4,
        });
        stars.push({
          x: cursorX + platW / 2 + (moveAxis === "x" ? moveRange : 0),
          y: nextY - 68,
        });
        cursorX += platW + (moveAxis === "x" ? moveRange * 2 : 0);
        currentY = nextY;
      } else {
        const isCloud = s > 0 && rand() < 0.35;
        const minW = tier === 1 ? 190 : 165;
        const maxW = tier === 1 ? 280 : 250;
        const platW = Math.round(minW + rand() * (maxW - minW));

        platforms.push({
          x: cursorX,
          y: nextY,
          w: platW,
          h: isCloud ? 30 : 160,
          kind: isCloud ? "cloud" : "ground",
        });

        // Estrellitas flotantes sobre la plataforma
        stars.push({
          x: cursorX + Math.round(platW * 0.35),
          y: nextY - 58,
        });
        if (platW >= 220 && rand() < 0.65) {
          stars.push({
            x: cursorX + Math.round(platW * 0.68),
            y: nextY - 58,
          });
        }

        // Plataforma bonus flotante arriba ocasional (con estrella extra o llave)
        if (s === keySegment && needsKey) {
          const bonusY = Math.max(150, nextY - 108);
          const bonusW = 128;
          const bonusX = cursorX + Math.round((platW - bonusW) / 2);
          platforms.push({
            x: bonusX,
            y: bonusY,
            w: bonusW,
            h: 26,
            kind: "cloud",
          });
          keyPos = { x: bonusX + bonusW / 2, y: bonusY - 46 };
        } else if (rand() < 0.35 && nextY >= 330) {
          const bonusY = nextY - 106;
          const bonusW = 115;
          const bonusX = cursorX + Math.round((platW - bonusW) / 2);
          platforms.push({
            x: bonusX,
            y: bonusY,
            w: bonusW,
            h: 24,
            kind: "cloud",
          });
          stars.push({ x: bonusX + bonusW / 2, y: bonusY - 46 });
        }

        // Bichito amigable patrullando (a partir del nivel 11, despacio y fácil de saltar)
        const allowCritter =
          level >= 11 &&
          platW >= 200 &&
          s !== keySegment &&
          critters.length < (tier === 1 ? 1 : tier === 2 ? 2 : 3) &&
          rand() < (tier === 1 ? 0.4 : 0.55);

        if (allowCritter) {
          critters.push({
            x: cursorX + platW / 2,
            y: nextY,
            minX: cursorX + 34,
            maxX: cursorX + platW - 34,
            speed: tier === 1 ? 48 : tier === 2 ? 68 : 84,
            emoji: theme.critterEmoji,
          });
        }

        cursorX += platW;
        currentY = nextY;
      }
    }

    // Plataforma final amplia con la bandera de meta y el amigo a rescatar
    const finalGap = tier === 1 ? 65 : 85;
    cursorX += finalGap;
    const goalY = Math.max(290, Math.min(445, currentY));
    const finalW = 320;
    platforms.push({
      x: cursorX,
      y: goalY,
      w: finalW,
      h: 160,
      kind: "ground",
    });

    const goal = { x: cursorX + 185, y: goalY };
    const worldWidth = cursorX + finalW + 80;

    // Limitar estrellas a un número bonito y manejable (5..10)
    const trimmedStars = stars.slice(0, tier === 1 ? 7 : 10);
    const starsReward = tier === 1 ? (level <= 20 ? 2 : 3) : tier === 2 ? 4 : 5;

    const title =
      level === 1000
        ? "Gran Final 1000"
        : level % 100 === 0
          ? `Rey ${theme.name}`
          : isMilestone
            ? `Rescate ${world}`
            : `${theme.name} ${((idx % 100) + 1)}`;

    return {
      level,
      emoji: isMilestone ? "👑" : theme.worldEmoji,
      title,
      objective: needsKey
        ? `Busca la llave 🔑 y rescata ${theme.friendName} ${theme.friendEmoji}`
        : `Llega a la meta y rescata ${theme.friendName} ${theme.friendEmoji}`,
      theme,
      worldWidth,
      spawn,
      goal,
      keyPos,
      platforms,
      springs,
      stars: trimmedStars,
      critters,
      starsReward,
    };
  }
);
