import type { LevelMeta } from "@/components/LevelBar";
import type { HintPoint, PlatformSpec, SeesawSpec } from "@/lib/levels";

export const TOBOGAN_WORLD_W = 1000;
export const TOBOGAN_WORLD_H = 600;

export type ToboganThemeId =
  | "futbol"
  | "baloncesto"
  | "dino"
  | "espacio"
  | "perrito"
  | "jardin";

export interface ToboganTheme {
  id: ToboganThemeId;
  name: string;
  ballEmoji: string;
  goalEmoji: string;
  celebrateEmoji: string;
  winShout: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  hillBack: string;
  hillFront: string;
  goalColor: string;
  goalGlow: string;
  ballTint: string;
  isNight?: boolean;
}

export interface ToboganBallSpec {
  x: number;
  y: number;
  radius: number;
}

export interface ToboganGoalSpec {
  x: number;
  y: number;
  radius: number;
}

export interface ToboganStarSpec {
  x: number;
  y: number;
}

export interface WindZoneSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  fx: number;
  fy: number;
}

export interface ToboganLevelConfig extends LevelMeta {
  theme: ToboganTheme;
  starsReward: number;
  hintText: string;
  hintStrokes: HintPoint[][];
  balls: ToboganBallSpec[];
  goal: ToboganGoalSpec;
  collectStars: ToboganStarSpec[];
  platforms: PlatformSpec[];
  seesaws?: SeesawSpec[];
  windZones?: WindZoneSpec[];
}

export const TOBOGAN_THEMES: ToboganTheme[] = [
  {
    id: "futbol",
    name: "Estadio Gol",
    ballEmoji: "⚽",
    goalEmoji: "🥅",
    celebrateEmoji: "🏆",
    winShout: "¡Goooool!",
    skyTop: "#38BDF8",
    skyMid: "#BAE6FD",
    skyBottom: "#DCFCE7",
    hillBack: "#86EFAC",
    hillFront: "#4ADE80",
    goalColor: "#10B981",
    goalGlow: "rgba(16, 185, 129, 0.35)",
    ballTint: "#FFFFFF",
  },
  {
    id: "dino",
    name: "Rescate Dino",
    ballEmoji: "🥚",
    goalEmoji: "🪺",
    celebrateEmoji: "🦕",
    winShout: "¡Nació el bebé dinosaurio!",
    skyTop: "#7DD3FC",
    skyMid: "#FEF3C7",
    skyBottom: "#D9F99D",
    hillBack: "#A3E635",
    hillFront: "#65A30D",
    goalColor: "#D97706",
    goalGlow: "rgba(245, 158, 11, 0.35)",
    ballTint: "#FEF9C3",
  },
  {
    id: "baloncesto",
    name: "Súper Canasta",
    ballEmoji: "🏀",
    goalEmoji: "🧺",
    celebrateEmoji: "🌟",
    winShout: "¡Canasta increíble!",
    skyTop: "#FB923C",
    skyMid: "#FDE68A",
    skyBottom: "#FFF7ED",
    hillBack: "#FDBA74",
    hillFront: "#F97316",
    goalColor: "#EA580C",
    goalGlow: "rgba(249, 115, 22, 0.35)",
    ballTint: "#FFEDD5",
  },
  {
    id: "espacio",
    name: "Cohete Estelar",
    ballEmoji: "🌟",
    goalEmoji: "🚀",
    celebrateEmoji: "🪐",
    winShout: "¡Despegue hacia las estrellas!",
    skyTop: "#1E1B4B",
    skyMid: "#312E81",
    skyBottom: "#4F46E5",
    hillBack: "#4338CA",
    hillFront: "#3730A3",
    goalColor: "#FACC15",
    goalGlow: "rgba(250, 204, 21, 0.4)",
    ballTint: "#FEF08A",
    isNight: true,
  },
  {
    id: "perrito",
    name: "Parque Perrito",
    ballEmoji: "🎾",
    goalEmoji: "🐶",
    celebrateEmoji: "🦴",
    winShout: "¡Guau, guau! ¡La atrapó!",
    skyTop: "#60A5FA",
    skyMid: "#E0F2FE",
    skyBottom: "#FEF9C3",
    hillBack: "#BEF264",
    hillFront: "#4ADE80",
    goalColor: "#F59E0B",
    goalGlow: "rgba(245, 158, 11, 0.35)",
    ballTint: "#ECFCCB",
  },
  {
    id: "jardin",
    name: "Jardín Mágico",
    ballEmoji: "🍓",
    goalEmoji: "🧺",
    celebrateEmoji: "🦋",
    winShout: "¡Dulce cesta completa!",
    skyTop: "#F472B6",
    skyMid: "#FBCFE8",
    skyBottom: "#FEF9C3",
    hillBack: "#86EFAC",
    hillFront: "#34D399",
    goalColor: "#EC4899",
    goalGlow: "rgba(236, 72, 153, 0.35)",
    ballTint: "#FFE4E6",
  },
];

const TITLES_EASY = [
  "Puente Arcoíris",
  "Gran Tobogán",
  "Empujón Feliz",
  "Cuna a la Meta",
  "Balancín Mágico",
  "Salto Trampolín",
  "Escalera Color",
  "Brisa Mágica",
  "Sobre el Muro",
  "Gran Fiesta",
];

const TITLES_MEDIUM = [
  "Túnel Arcoíris",
  "Doble Muro",
  "Balancín Alto",
  "Doble Trampolín",
  "Tres Islas",
  "Brisa Elevadora",
  "Esquiva Rampa",
  "Doble Pelota",
  "Puente Aéreo",
  "Súper Estadio",
];

const TITLES_EXPERT = [
  "Zig-Zag Arcoíris",
  "Gran Cañón",
  "Doble Balancín",
  "Viento Turbo",
  "Doble Rescate",
  "Catapulta Real",
  "Cuatro Escalones",
  "Valle Saltarín",
  "Circuito Mágico",
  "Copa de Oro",
];

function mirrorX(x: number): number {
  return TOBOGAN_WORLD_W - x;
}

function mirrorToboganGeometry(
  balls: ToboganBallSpec[],
  goal: ToboganGoalSpec,
  collectStars: ToboganStarSpec[],
  platforms: PlatformSpec[],
  seesaws: SeesawSpec[],
  windZones: WindZoneSpec[],
  hintStrokes: HintPoint[][]
) {
  return {
    balls: balls.map((b) => ({ ...b, x: mirrorX(b.x) })),
    goal: { ...goal, x: mirrorX(goal.x) },
    collectStars: collectStars.map((s) => ({ x: mirrorX(s.x), y: s.y })),
    platforms: platforms.map((p) => ({
      ...p,
      x: mirrorX(p.x),
      angle: p.angle ? -p.angle : 0,
    })),
    seesaws: seesaws.map((ss) => ({ ...ss, x: mirrorX(ss.x) })),
    windZones: windZones.map((wz) => ({
      ...wz,
      x: mirrorX(wz.x),
      fx: -wz.fx,
    })),
    hintStrokes: hintStrokes.map((stroke) =>
      stroke.map((pt) => ({ x: mirrorX(pt.x), y: pt.y }))
    ),
  };
}

export const TOBOGAN_LEVELS: ToboganLevelConfig[] = Array.from(
  { length: 1000 },
  (_, idx) => {
    const level = idx + 1;
    const world = Math.floor(idx / 10) + 1; // 1..100
    const chapter = Math.floor(idx / 100) + 1; // 1..10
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
    const tierWorld = Math.floor(((level - 1) % 50) / 10) + 1; // 1..5
    const archetype = (idx + (level > 150 ? chapter - 1 : 0)) % 10;
    const isMilestone = level % 10 === 0;
    const theme = TOBOGAN_THEMES[(idx + chapter - 1) % TOBOGAN_THEMES.length];
    const shouldMirror =
      (world + (level > 150 ? chapter : 0)) % 2 === 0 &&
      archetype !== 3 &&
      archetype !== 9;

    const ballR = tier === 1 ? 28 : tier === 2 ? 26 : 24;
    const goalR = tier === 1 ? 56 : tier === 2 ? 52 : 48;

    let balls: ToboganBallSpec[] = [];
    let goal: ToboganGoalSpec = { x: 800, y: 420, radius: goalR };
    let collectStars: ToboganStarSpec[] = [];
    let platforms: PlatformSpec[] = [];
    let seesaws: SeesawSpec[] = [];
    let windZones: WindZoneSpec[] = [];
    let hintStrokes: HintPoint[][] = [];
    let hintText = "Dibuja un tobogán arcoíris hasta la meta";

    if (tier === 1) {
      /* ==================== ETAPA 1 (1–50 · FÁCIL) ==================== */
      const gapBoost = (tierWorld - 1) * 18;
      const twoBalls = level >= 31 && archetype % 3 === 0;

      switch (archetype) {
        case 0: {
          // Puente Arcoíris clásico
          const leftX = 230 - gapBoost * 0.4;
          const rightX = 760 + gapBoost * 0.4;
          platforms = [
            { x: leftX, y: 265, w: 265, h: 26, angle: 0.23, kind: "snow" },
            { x: rightX, y: 425, w: 300, h: 28, angle: 0, kind: "snow" },
            { x: rightX + 140, y: 355, w: 24, h: 165, kind: "wood" },
          ];
          balls = twoBalls
            ? [
                { x: leftX - 70, y: 190, radius: ballR },
                { x: leftX + 18, y: 212, radius: ballR },
              ]
            : [{ x: leftX - 45, y: 196, radius: ballR }];
          goal = { x: rightX + 35, y: 360, radius: goalR };
          collectStars = [
            { x: 430, y: 300 },
            { x: 525, y: 332 },
            { x: 635, y: 365 },
          ];
          hintStrokes = [[{ x: leftX + 110, y: 298 }, { x: rightX - 115, y: 416 }]];
          hintText = "Dibuja un puente arcoíris entre las dos colinas";
          break;
        }

        case 1: {
          // Gran Tobogán de arriba abajo
          platforms = [
            { x: 210, y: 195, w: 240, h: 26, angle: 0.22, kind: "ice" },
            { x: 700, y: 505, w: 430, h: 28, kind: "snow" },
            { x: 910, y: 432, w: 26, h: 170, kind: "wood" },
            { x: 485, y: 472, w: 22, h: 85, kind: "wood" },
          ];
          balls = [{ x: 165, y: 132, radius: ballR }];
          goal = { x: 805, y: 440, radius: goalR };
          collectStars = [
            { x: 390, y: 270 },
            { x: 505, y: 348 },
            { x: 635, y: 428 },
          ];
          hintStrokes = [[{ x: 315, y: 222 }, { x: 635, y: 455 }]];
          hintText = "Dibuja un tobogán largo hasta la meta";
          break;
        }

        case 2: {
          // Empujón Feliz en pista de hielo suavemente inclinada
          platforms = [
            { x: 500, y: 470, w: 840, h: 28, angle: 0.08, kind: "ice" },
            { x: 85, y: 375, w: 26, h: 180, kind: "wood" },
            { x: 915, y: 425, w: 26, h: 180, kind: "wood" },
          ];
          balls = [{ x: 230, y: 405, radius: ballR }];
          goal = { x: 815, y: 438, radius: goalR };
          collectStars = [
            { x: 400, y: 422 },
            { x: 540, y: 433 },
            { x: 675, y: 444 },
          ];
          hintStrokes = [[{ x: 185, y: 325 }, { x: 205, y: 342 }]];
          hintText = "Toca la pelota o suelta una bolita detrás para empujarla";
          break;
        }

        case 3: {
          // Cuna a la Meta: cae desde arriba hacia el centro
          platforms = [
            { x: 195, y: 215, w: 235, h: 26, angle: 0.25, kind: "snow" },
            { x: 805, y: 215, w: 235, h: 26, angle: -0.25, kind: "snow" },
            { x: 500, y: 520, w: 340, h: 28, kind: "snow" },
            { x: 332, y: 482, w: 22, h: 95, kind: "wood" },
            { x: 668, y: 482, w: 22, h: 95, kind: "wood" },
          ];
          balls = twoBalls
            ? [
                { x: 165, y: 150, radius: ballR },
                { x: 835, y: 150, radius: ballR },
              ]
            : [{ x: 165, y: 150, radius: ballR }];
          goal = { x: 500, y: 452, radius: goalR };
          collectStars = [
            { x: 345, y: 312 },
            { x: 425, y: 375 },
            { x: 500, y: 395 },
          ];
          hintStrokes = twoBalls
            ? [
                [{ x: 295, y: 246 }, { x: 435, y: 418 }],
                [{ x: 705, y: 246 }, { x: 565, y: 418 }],
              ]
            : [[{ x: 295, y: 246 }, { x: 445, y: 435 }]];
          hintText = "Dibuja una rampa hacia el centro para caer en la meta";
          break;
        }

        case 4: {
          // Balancín Mágico
          platforms = [
            { x: 265, y: 424, w: 62, h: 22, kind: "wood" },
            { x: 225, y: 364, w: 22, h: 95, kind: "wood" },
            { x: 745, y: 496, w: 350, h: 28, angle: 0.1, kind: "ice" },
            { x: 916, y: 432, w: 24, h: 175, kind: "wood" },
          ];
          seesaws = [{ x: 420, y: 392, w: 320, h: 22 }];
          balls = [{ x: 330, y: 338, radius: ballR }];
          goal = { x: 805, y: 448, radius: goalR };
          collectStars = [
            { x: 515, y: 356 },
            { x: 635, y: 432 },
            { x: 730, y: 440 },
          ];
          hintStrokes = [[{ x: 530, y: 245 }, { x: 552, y: 266 }]];
          hintText = "Toca encima del lado derecho del balancín para inclinarlo";
          break;
        }

        case 5: {
          // Salto Trampolín por encima de un muro
          platforms = [
            { x: 185, y: 205, w: 235, h: 26, angle: 0.26, kind: "ice" },
            { x: 405, y: 505, w: 195, h: 26, angle: 0.14, kind: "bouncy" },
            { x: 560, y: 472, w: 26, h: 118 + tierWorld * 6, kind: "wood" },
            { x: 790, y: 505, w: 295, h: 28, kind: "snow" },
            { x: 932, y: 426, w: 26, h: 185, kind: "wood" },
          ];
          balls = [{ x: 145, y: 136, radius: ballR }];
          goal = { x: 820, y: 440, radius: goalR };
          collectStars = [
            { x: 430, y: 345 },
            { x: 560, y: 310 },
            { x: 700, y: 375 },
          ];
          hintStrokes = [[{ x: 290, y: 236 }, { x: 650, y: 385 }]];
          hintText = "Salta con el trampolín o dibuja un puente por encima del muro";
          break;
        }

        case 6: {
          // Escalera Color
          platforms = [
            { x: 180, y: 185, w: 215, h: 24, angle: 0.22, kind: "snow" },
            { x: 490, y: 330, w: 225, h: 24, angle: 0.2, kind: "ice" },
            { x: 805, y: 490, w: 265, h: 28, kind: "snow" },
            { x: 932, y: 422, w: 26, h: 160, kind: "wood" },
          ];
          balls = twoBalls
            ? [
                { x: 140, y: 120, radius: ballR },
                { x: 470, y: 270, radius: ballR },
              ]
            : [{ x: 140, y: 120, radius: ballR }];
          goal = { x: 830, y: 426, radius: goalR };
          collectStars = [
            { x: 340, y: 245 },
            { x: 515, y: 285 },
            { x: 660, y: 398 },
          ];
          hintStrokes = [
            [{ x: 272, y: 208 }, { x: 405, y: 312 }],
            [{ x: 585, y: 354 }, { x: 700, y: 472 }],
          ];
          hintText = "Une los escalones con dos rampitas arcoíris";
          break;
        }

        case 7: {
          // Brisa Mágica: corriente de viento suave que impulsa la pelota sobre el hueco
          platforms = [
            { x: 185, y: 295, w: 225, h: 26, angle: 0.2, kind: "ice" },
            { x: 805, y: 345, w: 275, h: 28, kind: "snow" },
            { x: 935, y: 272, w: 26, h: 170, kind: "wood" },
          ];
          windZones = [{ x: 495, y: 365, w: 240, h: 250, fx: 560, fy: -980 }];
          balls = [{ x: 140, y: 230, radius: ballR }];
          goal = { x: 830, y: 280, radius: goalR };
          collectStars = [
            { x: 430, y: 345 },
            { x: 530, y: 295 },
            { x: 650, y: 275 },
          ];
          hintStrokes = [[{ x: 285, y: 320 }, { x: 685, y: 340 }]];
          hintText = "Aprovecha el viento mágico o dibuja un puente hasta la meta";
          break;
        }

        case 8: {
          // Sobre el Muro
          platforms = [
            { x: 195, y: 240, w: 235, h: 26, angle: 0.22, kind: "snow" },
            { x: 515, y: 468, w: 28, h: 135, kind: "wood" },
            { x: 500, y: 535, w: 860, h: 28, kind: "snow" },
            { x: 82, y: 450, w: 26, h: 190, kind: "wood" },
            { x: 918, y: 450, w: 26, h: 190, kind: "wood" },
          ];
          balls = [{ x: 155, y: 175, radius: ballR }];
          goal = { x: 805, y: 472, radius: goalR };
          collectStars = [
            { x: 380, y: 305 },
            { x: 520, y: 345 },
            { x: 665, y: 425 },
          ];
          hintStrokes = [[{ x: 300, y: 268 }, { x: 665, y: 418 }]];
          hintText = "Dibuja una rampa por encima de la pared de madera";
          break;
        }

        default: {
          // Gran Fiesta (niveles 10, 20, 30, 40, 50)
          platforms = [
            { x: 180, y: 195, w: 215, h: 26, angle: 0.24, kind: "ice" },
            { x: 820, y: 205, w: 215, h: 26, angle: -0.24, kind: "ice" },
            { x: 500, y: 525, w: 460, h: 28, kind: "snow" },
            { x: 275, y: 418, w: 24, h: 225, kind: "wood" },
            { x: 725, y: 418, w: 24, h: 225, kind: "wood" },
          ];
          seesaws = [{ x: 500, y: 355, w: 210, h: 20 }];
          balls = twoBalls
            ? [
                { x: 150, y: 130, radius: ballR },
                { x: 850, y: 140, radius: ballR },
              ]
            : [{ x: 150, y: 130, radius: ballR }];
          goal = { x: 500, y: 458, radius: goalR };
          collectStars = [
            { x: 355, y: 270 },
            { x: 500, y: 305 },
            { x: 500, y: 405 },
          ];
          hintStrokes = twoBalls
            ? [
                [{ x: 275, y: 224 }, { x: 425, y: 305 }],
                [{ x: 725, y: 234 }, { x: 575, y: 305 }],
              ]
            : [[{ x: 275, y: 224 }, { x: 455, y: 315 }]];
          hintText = "Guía la pelota por el balancín hasta la gran meta";
          break;
        }
      }
    } else if (tier === 2) {
      /* ==================== ETAPA 2 (51–100 · MEDIO) ==================== */
      const extraChallenge = (tierWorld - 1) * 12;

      switch (archetype) {
        case 0: {
          // Túnel Arcoíris
          platforms = [
            { x: 180, y: 240, w: 215, h: 26, angle: 0.22, kind: "snow" },
            { x: 505, y: 230 + extraChallenge * 0.4, w: 185, h: 28, kind: "ice" },
            { x: 815, y: 460, w: 270, h: 28, kind: "snow" },
            { x: 942, y: 388, w: 24, h: 165, kind: "wood" },
          ];
          balls = [{ x: 135, y: 175, radius: ballR }];
          goal = { x: 840, y: 400, radius: goalR };
          collectStars = [
            { x: 385, y: 340 },
            { x: 510, y: 372 },
            { x: 660, y: 412 },
          ];
          hintStrokes = [
            [
              { x: 275, y: 268 },
              { x: 495, y: 388 },
              { x: 705, y: 450 },
            ],
          ];
          hintText = "Dibuja un tobogán curvo por debajo del techo";
          break;
        }

        case 1: {
          // Doble Muro
          platforms = [
            { x: 175, y: 205, w: 205, h: 26, angle: 0.22, kind: "ice" },
            { x: 500, y: 538, w: 860, h: 26, kind: "snow" },
            { x: 82, y: 455, w: 24, h: 185, kind: "wood" },
            { x: 918, y: 455, w: 24, h: 185, kind: "wood" },
            { x: 415, y: 468, w: 24, h: 118 + extraChallenge * 0.4, kind: "wood" },
            { x: 615, y: 452, w: 24, h: 150 + extraChallenge * 0.4, kind: "wood" },
          ];
          balls = [{ x: 135, y: 142, radius: ballR }];
          goal = { x: 815, y: 482, radius: goalR };
          collectStars = [
            { x: 415, y: 295 },
            { x: 615, y: 328 },
            { x: 735, y: 425 },
          ];
          hintStrokes = [[{ x: 265, y: 230 }, { x: 725, y: 360 }]];
          hintText = "Traza un gran puente arcoíris por encima de los dos muros";
          break;
        }

        case 2: {
          // Balancín Alto
          platforms = [
            { x: 165, y: 185, w: 200, h: 24, angle: 0.22, kind: "snow" },
            { x: 815, y: 475, w: 265, h: 28, kind: "snow" },
            { x: 940, y: 405, w: 24, h: 165, kind: "wood" },
          ];
          seesaws = [{ x: 485, y: 350, w: 265, h: 22 }];
          balls = [{ x: 130, y: 124, radius: ballR }];
          goal = { x: 835, y: 416, radius: goalR };
          collectStars = [
            { x: 350, y: 255 },
            { x: 525, y: 318 },
            { x: 680, y: 418 },
          ];
          hintStrokes = [
            [{ x: 255, y: 208 }, { x: 390, y: 295 }],
            [{ x: 590, y: 382 }, { x: 710, y: 462 }],
          ];
          hintText = "Conecta el balancín del centro con la meta";
          break;
        }

        case 3: {
          // Doble Trampolín
          platforms = [
            { x: 165, y: 190, w: 200, h: 24, angle: 0.24, kind: "ice" },
            { x: 335, y: 510, w: 155, h: 24, angle: 0.16, kind: "bouncy" },
            { x: 468, y: 468, w: 24, h: 130, kind: "wood" },
            { x: 600, y: 510, w: 155, h: 24, angle: 0.14, kind: "bouncy" },
            { x: 830, y: 480, w: 235, h: 28, kind: "snow" },
            { x: 938, y: 405, w: 24, h: 175, kind: "wood" },
          ];
          balls = [{ x: 125, y: 126, radius: ballR }];
          goal = { x: 845, y: 420, radius: goalR };
          collectStars = [
            { x: 345, y: 325 },
            { x: 495, y: 295 },
            { x: 675, y: 355 },
          ];
          hintStrokes = [[{ x: 250, y: 218 }, { x: 740, y: 395 }]];
          hintText = "Rebota en los trampolines o dibuja un gran tobogán alto";
          break;
        }

        case 4: {
          // Tres Islas
          platforms = [
            { x: 165, y: 185, w: 185, h: 24, angle: 0.2, kind: "snow" },
            { x: 495, y: 300, w: 185, h: 24, angle: 0.16, kind: "ice" },
            { x: 825, y: 485, w: 245, h: 28, kind: "snow" },
            { x: 940, y: 415, w: 24, h: 165, kind: "wood" },
            { x: 660, y: 445, w: 22, h: 112, kind: "wood" },
          ];
          balls = [{ x: 135, y: 126, radius: ballR }];
          goal = { x: 845, y: 426, radius: goalR };
          collectStars = [
            { x: 335, y: 240 },
            { x: 515, y: 262 },
            { x: 680, y: 358 },
          ];
          hintStrokes = [
            [{ x: 248, y: 206 }, { x: 415, y: 288 }],
            [{ x: 575, y: 320 }, { x: 735, y: 415 }],
          ];
          hintText = "Conecta las tres islas pasando por encima de la pared";
          break;
        }

        case 5: {
          // Brisa Elevadora hacia meta en lo alto
          platforms = [
            { x: 185, y: 410, w: 225, h: 26, angle: 0.18, kind: "ice" },
            { x: 815, y: 265, w: 255, h: 28, kind: "snow" },
            { x: 935, y: 192, w: 24, h: 165, kind: "wood" },
          ];
          windZones = [{ x: 495, y: 335, w: 245, h: 320, fx: 580, fy: -1150 }];
          balls = [{ x: 145, y: 352, radius: ballR }];
          goal = { x: 835, y: 202, radius: goalR };
          collectStars = [
            { x: 430, y: 385 },
            { x: 520, y: 285 },
            { x: 650, y: 215 },
          ];
          hintStrokes = [[{ x: 285, y: 435 }, { x: 455, y: 455 }]];
          hintText = "Guía la pelota hacia la columna de viento para subir a la meta";
          break;
        }

        case 6: {
          // Esquiva Rampa con bloque inclinado en medio
          platforms = [
            { x: 175, y: 180, w: 210, h: 24, angle: 0.22, kind: "ice" },
            { x: 465, y: 320, w: 130, h: 24, angle: -0.26, kind: "wood" },
            { x: 745, y: 505, w: 360, h: 28, kind: "snow" },
            { x: 920, y: 430, w: 24, h: 175, kind: "wood" },
            { x: 565, y: 472, w: 22, h: 85, kind: "wood" },
          ];
          balls = [{ x: 135, y: 120, radius: ballR }];
          goal = { x: 820, y: 446, radius: goalR };
          collectStars = [
            { x: 375, y: 235 },
            { x: 545, y: 320 },
            { x: 690, y: 425 },
          ];
          hintStrokes = [[{ x: 265, y: 205 }, { x: 655, y: 420 }]];
          hintText = "Pasa por encima del bloque de madera con una rampa larga";
          break;
        }

        case 7: {
          // Doble Pelota hacia la meta central
          platforms = [
            { x: 175, y: 205, w: 205, h: 26, angle: 0.24, kind: "snow" },
            { x: 825, y: 205, w: 205, h: 26, angle: -0.24, kind: "snow" },
            { x: 500, y: 520, w: 340, h: 28, kind: "snow" },
            { x: 335, y: 480, w: 22, h: 100, kind: "wood" },
            { x: 665, y: 480, w: 22, h: 100, kind: "wood" },
          ];
          balls = [
            { x: 145, y: 142, radius: ballR },
            { x: 855, y: 142, radius: ballR },
          ];
          goal = { x: 500, y: 458, radius: goalR };
          collectStars = [
            { x: 345, y: 300 },
            { x: 655, y: 300 },
            { x: 500, y: 385 },
          ];
          hintStrokes = [
            [{ x: 265, y: 235 }, { x: 435, y: 425 }],
            [{ x: 735, y: 235 }, { x: 565, y: 425 }],
          ];
          hintText = "Dibuja dos rampas para meter las dos pelotas en la meta";
          break;
        }

        case 8: {
          // Puente Aéreo con isla central
          platforms = [
            { x: 155, y: 235, w: 195, h: 26, angle: 0.22, kind: "snow" },
            { x: 500, y: 365, w: 120, h: 24, angle: 0.1, kind: "ice" },
            { x: 845, y: 475, w: 225, h: 28, kind: "snow" },
            { x: 948, y: 405, w: 24, h: 165, kind: "wood" },
          ];
          balls = [{ x: 120, y: 172, radius: ballR }];
          goal = { x: 855, y: 416, radius: goalR };
          collectStars = [
            { x: 340, y: 295 },
            { x: 500, y: 326 },
            { x: 675, y: 405 },
          ];
          hintStrokes = [
            [{ x: 240, y: 258 }, { x: 448, y: 356 }],
            [{ x: 552, y: 374 }, { x: 745, y: 465 }],
          ];
          hintText = "Apoya dos puentes en la isla del medio";
          break;
        }

        default: {
          // Súper Estadio (60, 70, 80, 90, 100)
          platforms = [
            { x: 165, y: 190, w: 195, h: 24, angle: 0.24, kind: "ice" },
            { x: 835, y: 190, w: 195, h: 24, angle: -0.24, kind: "ice" },
            { x: 500, y: 235, w: 105, h: 24, kind: "wood" },
            { x: 500, y: 525, w: 350, h: 28, kind: "snow" },
            { x: 330, y: 482, w: 22, h: 105, kind: "wood" },
            { x: 670, y: 482, w: 22, h: 105, kind: "wood" },
          ];
          seesaws = [{ x: 500, y: 365, w: 245, h: 20 }];
          balls = [
            { x: 135, y: 126, radius: ballR },
            { x: 865, y: 126, radius: ballR },
          ];
          goal = { x: 500, y: 465, radius: goalR };
          collectStars = [
            { x: 345, y: 280 },
            { x: 655, y: 280 },
            { x: 500, y: 405 },
          ];
          hintStrokes = [
            [{ x: 252, y: 218 }, { x: 420, y: 345 }],
            [{ x: 748, y: 218 }, { x: 580, y: 345 }],
          ];
          hintText = "Guía las dos pelotas hasta la gran meta de abajo";
          break;
        }
      }
    } else {
      /* ==================== ETAPA 3 (101–1000 · EXPERTO) ==================== */
      const expertShift = (tierWorld - 1) * 10;

      switch (archetype) {
        case 0: {
          // Zig-Zag Arcoíris
          platforms = [
            { x: 190, y: 165, w: 205, h: 24, angle: 0.24, kind: "ice" },
            { x: 785, y: 315, w: 230, h: 24, angle: -0.24, kind: "ice" },
            { x: 905, y: 240, w: 24, h: 145, kind: "wood" },
            { x: 265, y: 515, w: 340, h: 28, kind: "snow" },
            { x: 100, y: 445, w: 24, h: 160, kind: "wood" },
            { x: 430, y: 482, w: 22, h: 85, kind: "wood" },
          ];
          balls = [{ x: 145, y: 106, radius: ballR }];
          goal = { x: 205, y: 458, radius: goalR };
          collectStars = [
            { x: 510, y: 255 },
            { x: 755, y: 278 },
            { x: 470, y: 405 },
          ];
          hintStrokes = [
            [{ x: 282, y: 192 }, { x: 690, y: 325 }],
            [{ x: 675, y: 345 }, { x: 350, y: 455 }],
          ];
          hintText = "Dibuja un tobogán en zig-zag hacia la derecha y luego abajo";
          break;
        }

        case 1: {
          // Gran Cañón con muro flotante
          platforms = [
            { x: 150, y: 205, w: 185, h: 24, angle: 0.22, kind: "snow" },
            { x: 500, y: 282 + expertShift * 0.4, w: 26, h: 130, kind: "wood" },
            { x: 845, y: 455, w: 220, h: 28, kind: "snow" },
            { x: 948, y: 385, w: 24, h: 165, kind: "wood" },
          ];
          balls = [
            { x: 105, y: 145, radius: ballR },
            { x: 178, y: 162, radius: ballR },
          ];
          goal = { x: 855, y: 398, radius: goalR };
          collectStars = [
            { x: 365, y: 325 },
            { x: 495, y: 392 },
            { x: 665, y: 418 },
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
          // Doble Balancín
          platforms = [
            { x: 145, y: 175, w: 165, h: 24, angle: 0.22, kind: "ice" },
            { x: 845, y: 505, w: 220, h: 28, kind: "snow" },
            { x: 948, y: 432, w: 24, h: 165, kind: "wood" },
          ];
          seesaws = [
            { x: 355, y: 305, w: 215, h: 20 },
            { x: 625, y: 410, w: 215, h: 20 },
          ];
          balls = [{ x: 115, y: 120, radius: ballR }];
          goal = { x: 860, y: 448, radius: goalR };
          collectStars = [
            { x: 365, y: 268 },
            { x: 525, y: 345 },
            { x: 725, y: 415 },
          ];
          hintStrokes = [
            [{ x: 220, y: 196 }, { x: 315, y: 280 }],
            [{ x: 445, y: 332 }, { x: 560, y: 392 }],
            [{ x: 715, y: 435 }, { x: 775, y: 492 }],
          ];
          hintText = "Conecta los dos balancines hasta la meta";
          break;
        }

        case 3: {
          // Viento Turbo doble sobre un muro
          platforms = [
            { x: 165, y: 420, w: 195, h: 26, angle: 0.16, kind: "ice" },
            { x: 505, y: 455, w: 26, h: 185, kind: "wood" },
            { x: 830, y: 295, w: 235, h: 28, kind: "snow" },
            { x: 940, y: 220, w: 24, h: 165, kind: "wood" },
          ];
          windZones = [
            { x: 375, y: 330, w: 160, h: 310, fx: 440, fy: -1200 },
            { x: 615, y: 240, w: 170, h: 210, fx: 620, fy: -420 },
          ];
          balls = [{ x: 130, y: 364, radius: ballR }];
          goal = { x: 845, y: 235, radius: goalR };
          collectStars = [
            { x: 375, y: 310 },
            { x: 510, y: 215 },
            { x: 675, y: 230 },
          ];
          hintStrokes = [[{ x: 255, y: 440 }, { x: 375, y: 445 }]];
          hintText = "Empuja la pelota a la corriente de viento para volar sobre el muro";
          break;
        }

        case 4: {
          // Doble Rescate con obstáculos
          platforms = [
            { x: 155, y: 185, w: 180, h: 24, angle: 0.24, kind: "ice" },
            { x: 845, y: 185, w: 180, h: 24, angle: -0.24, kind: "ice" },
            { x: 350, y: 335, w: 92, h: 24, angle: -0.25, kind: "wood" },
            { x: 650, y: 335, w: 92, h: 24, angle: 0.25, kind: "wood" },
            { x: 500, y: 515, w: 300, h: 28, kind: "snow" },
            { x: 355, y: 478, w: 22, h: 95, kind: "wood" },
            { x: 645, y: 478, w: 22, h: 95, kind: "wood" },
          ];
          balls = [
            { x: 130, y: 126, radius: ballR },
            { x: 870, y: 126, radius: ballR },
          ];
          goal = { x: 500, y: 458, radius: goalR };
          collectStars = [
            { x: 350, y: 255 },
            { x: 650, y: 255 },
            { x: 500, y: 380 },
          ];
          hintStrokes = [
            [{ x: 235, y: 210 }, { x: 455, y: 420 }],
            [{ x: 765, y: 210 }, { x: 545, y: 420 }],
          ];
          hintText = "Dibuja dos toboganes pasando sobre los obstáculos hacia el centro";
          break;
        }

        case 5: {
          // Catapulta Real
          platforms = [
            { x: 150, y: 215, w: 180, h: 24, angle: 0.26, kind: "ice" },
            { x: 315, y: 512, w: 165, h: 24, angle: 0.18, kind: "bouncy" },
            { x: 495, y: 435, w: 26, h: 195, kind: "wood" },
            { x: 805, y: 395, w: 250, h: 26, kind: "snow" },
            { x: 925, y: 325, w: 24, h: 165, kind: "wood" },
          ];
          balls = [{ x: 110, y: 150, radius: ballR }];
          goal = { x: 830, y: 335, radius: goalR };
          collectStars = [
            { x: 340, y: 345 },
            { x: 500, y: 270 },
            { x: 675, y: 320 },
          ];
          hintStrokes = [[{ x: 232, y: 242 }, { x: 695, y: 350 }]];
          hintText = "Usa el trampolín o un gran puente arcoíris sobre el muro";
          break;
        }

        case 6: {
          // Cuatro Escalones
          platforms = [
            { x: 135, y: 165, w: 155, h: 22, angle: 0.2, kind: "snow" },
            { x: 375, y: 275, w: 155, h: 22, angle: 0.18, kind: "ice" },
            { x: 615, y: 385, w: 155, h: 22, angle: 0.16, kind: "ice" },
            { x: 845, y: 505, w: 210, h: 28, kind: "snow" },
            { x: 945, y: 435, w: 24, h: 160, kind: "wood" },
          ];
          balls = [
            { x: 112, y: 112, radius: ballR },
            { x: 365, y: 225, radius: ballR },
          ];
          goal = { x: 855, y: 448, radius: goalR };
          collectStars = [
            { x: 260, y: 215 },
            { x: 500, y: 325 },
            { x: 735, y: 435 },
          ];
          hintStrokes = [
            [{ x: 205, y: 185 }, { x: 310, y: 262 }],
            [{ x: 445, y: 295 }, { x: 550, y: 372 }],
            [{ x: 685, y: 405 }, { x: 760, y: 492 }],
          ];
          hintText = "Une los cuatro escalones para bajar en cascada";
          break;
        }

        case 7: {
          // Valle Saltarín
          platforms = [
            { x: 165, y: 185, w: 185, h: 24, angle: 0.24, kind: "snow" },
            { x: 835, y: 185, w: 185, h: 24, angle: -0.24, kind: "snow" },
            { x: 235, y: 515, w: 220, h: 26, kind: "snow" },
            { x: 765, y: 515, w: 220, h: 26, kind: "snow" },
            { x: 130, y: 450, w: 24, h: 145, kind: "wood" },
            { x: 870, y: 450, w: 24, h: 145, kind: "wood" },
          ];
          seesaws = [{ x: 500, y: 325, w: 220, h: 20 }];
          balls = [
            { x: 135, y: 124, radius: ballR },
            { x: 865, y: 124, radius: ballR },
          ];
          goal = { x: 765, y: 458, radius: goalR };
          collectStars = [
            { x: 350, y: 260 },
            { x: 500, y: 455 },
            { x: 655, y: 465 },
          ];
          hintStrokes = [
            [{ x: 248, y: 212 }, { x: 420, y: 305 }],
            [{ x: 320, y: 505 }, { x: 680, y: 505 }],
          ];
          hintText = "Cierra el valle inferior con un puente hacia la meta";
          break;
        }

        case 8: {
          // Circuito Mágico con trampolín + techo
          platforms = [
            { x: 155, y: 190, w: 185, h: 24, angle: 0.25, kind: "ice" },
            { x: 365, y: 505, w: 165, h: 24, angle: 0.16, kind: "bouncy" },
            { x: 555, y: 445, w: 26, h: 175, kind: "wood" },
            { x: 555, y: 165, w: 135, h: 24, angle: 0.18, kind: "ice" },
            { x: 815, y: 505, w: 260, h: 28, kind: "snow" },
            { x: 938, y: 425, w: 24, h: 180, kind: "wood" },
          ];
          balls = [{ x: 115, y: 128, radius: ballR }];
          goal = { x: 835, y: 448, radius: goalR };
          collectStars = [
            { x: 365, y: 295 },
            { x: 555, y: 295 },
            { x: 720, y: 385 },
          ];
          hintStrokes = [[{ x: 240, y: 216 }, { x: 725, y: 360 }]];
          hintText = "Pasa entre el techo y el muro con una rampa suave";
          break;
        }

        default: {
          // Copa de Oro (hitos cada 10 niveles expertos)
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
          balls = [
            { x: 118, y: 118, radius: ballR },
            { x: 882, y: 118, radius: ballR },
          ];
          goal = { x: 500, y: 468, radius: goalR };
          collectStars = [
            { x: 345, y: 245 },
            { x: 655, y: 245 },
            { x: 500, y: 405 },
          ];
          hintStrokes = [
            [{ x: 225, y: 202 }, { x: 430, y: 350 }],
            [{ x: 775, y: 202 }, { x: 570, y: 350 }],
          ];
          hintText = "Guía las dos pelotas hasta la gran meta dorada";
          break;
        }
      }
    }

    if (shouldMirror) {
      const m = mirrorToboganGeometry(
        balls,
        goal,
        collectStars,
        platforms,
        seesaws,
        windZones,
        hintStrokes
      );
      balls = m.balls;
      goal = m.goal;
      collectStars = m.collectStars;
      platforms = m.platforms;
      seesaws = m.seesaws;
      windZones = m.windZones;
      hintStrokes = m.hintStrokes;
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

    const titleList =
      tier === 1 ? TITLES_EASY : tier === 2 ? TITLES_MEDIUM : TITLES_EXPERT;

    const milestoneTitle =
      level === 1000
        ? "Gran Copa 1000"
        : level % 100 === 0
          ? `Capítulo ${chapter} Final`
          : `Súper Meta ${world}`;

    const ballCount = balls.length;

    return {
      level,
      emoji: isMilestone ? "👑" : theme.ballEmoji,
      title: isMilestone
        ? milestoneTitle
        : level > 150
          ? `${titleList[archetype]} · C${chapter}`
          : tierWorld > 1
            ? `${titleList[archetype]} ${tierWorld}`
            : titleList[archetype],
      objective:
        ballCount > 1
          ? `Lleva las ${ballCount} pelotas a la meta ${theme.goalEmoji}`
          : `Lleva ${theme.ballEmoji} hasta ${theme.goalEmoji}`,
      theme,
      starsReward,
      hintText,
      hintStrokes,
      balls,
      goal,
      collectStars,
      platforms,
      seesaws: seesaws.length > 0 ? seesaws : undefined,
      windZones: windZones.length > 0 ? windZones : undefined,
    };
  }
);
