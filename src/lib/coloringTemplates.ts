export type ColoringTemplateId =
  | "sol"
  | "casa"
  | "mariposa"
  | "pez"
  | "flor"
  | "helado"
  | "coche"
  | "globo"
  | "arcoiris"
  | "tarta"
  | "tortuga"
  | "barco"
  | "cohete"
  | "dino"
  | "tren"
  | "robot"
  | "leon"
  | "ballena"
  | "bomberos"
  | "castillo";

export type RegionShape =
  | { type: "path"; d: string }
  | { type: "circle"; cx: number; cy: number; r: number }
  | { type: "ellipse"; cx: number; cy: number; rx: number; ry: number }
  | { type: "rect"; x: number; y: number; width: number; height: number; rx?: number }
  | { type: "polygon"; points: string };

export interface ColoringRegion {
  id: string;
  label: string;
  shape: RegionShape;
  suggestedHex: string;
}

export interface ColoringDetail {
  type: "path" | "circle";
  d?: string;
  cx?: number;
  cy?: number;
  r?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}

export interface ColoringTemplate {
  id: ColoringTemplateId;
  title: string;
  emoji: string;
  difficulty: 1 | 2 | 3;
  regions: ColoringRegion[];
  details?: ColoringDetail[];
}

export const COLORING_TEMPLATES: Record<ColoringTemplateId, ColoringTemplate> = {
  sol: {
    id: "sol",
    title: "Sol Feliz",
    emoji: "☀️",
    difficulty: 1,
    regions: [
      { id: "cielo", label: "cielo", suggestedHex: "#38BDF8", shape: { type: "rect", x: 16, y: 16, width: 568, height: 388, rx: 28 } },
      { id: "rayo_arriba", label: "rayo arriba", suggestedHex: "#F97316", shape: { type: "polygon", points: "300,32 274,98 326,98" } },
      { id: "rayo_abajo", label: "rayo abajo", suggestedHex: "#F97316", shape: { type: "polygon", points: "300,388 274,322 326,322" } },
      { id: "rayo_izq", label: "rayo izquierdo", suggestedHex: "#F97316", shape: { type: "polygon", points: "118,210 186,184 186,236" } },
      { id: "rayo_der", label: "rayo derecho", suggestedHex: "#F97316", shape: { type: "polygon", points: "482,210 414,184 414,236" } },
      { id: "cara", label: "sol", suggestedHex: "#FACC15", shape: { type: "circle", cx: 300, cy: 210, r: 96 } },
      { id: "nube_izq", label: "nube", suggestedHex: "#E0F2FE", shape: { type: "path", d: "M58 345 H192 C214 345 228 328 228 308 C228 288 212 274 192 276 C184 252 162 238 136 238 C108 238 84 256 78 280 C56 280 38 296 38 316 C38 334 46 345 58 345 Z" } },
    ],
    details: [
      { type: "circle", cx: 266, cy: 194, r: 9, fill: "#1E293B" },
      { type: "circle", cx: 334, cy: 194, r: 9, fill: "#1E293B" },
      { type: "circle", cx: 262, cy: 190, r: 3, fill: "#FFFFFF" },
      { type: "circle", cx: 330, cy: 190, r: 3, fill: "#FFFFFF" },
      { type: "circle", cx: 244, cy: 222, r: 12, fill: "rgba(244,63,94,0.35)" },
      { type: "circle", cx: 356, cy: 222, r: 12, fill: "rgba(244,63,94,0.35)" },
      { type: "path", d: "M264 232 Q300 268 336 232", stroke: "#1E293B", strokeWidth: 7 },
    ],
  },

  casa: {
    id: "casa",
    title: "Casita",
    emoji: "🏠",
    difficulty: 1,
    regions: [
      { id: "cielo", label: "cielo", suggestedHex: "#38BDF8", shape: { type: "rect", x: 16, y: 16, width: 568, height: 300, rx: 24 } },
      { id: "cesped", label: "césped", suggestedHex: "#22C55E", shape: { type: "rect", x: 16, y: 310, width: 568, height: 94, rx: 20 } },
      { id: "chimenea", label: "chimenea", suggestedHex: "#A16207", shape: { type: "rect", x: 374, y: 74, width: 46, height: 84, rx: 8 } },
      { id: "tejado", label: "tejado", suggestedHex: "#EF4444", shape: { type: "polygon", points: "130,192 300,58 470,192" } },
      { id: "pared", label: "pared", suggestedHex: "#FDE047", shape: { type: "rect", x: 168, y: 192, width: 264, height: 178, rx: 10 } },
      { id: "puerta", label: "puerta", suggestedHex: "#B45309", shape: { type: "rect", x: 264, y: 264, width: 72, height: 106, rx: 14 } },
      { id: "vent_izq", label: "ventana", suggestedHex: "#93C5FD", shape: { type: "rect", x: 192, y: 222, width: 54, height: 54, rx: 10 } },
      { id: "vent_der", label: "ventana", suggestedHex: "#93C5FD", shape: { type: "rect", x: 354, y: 222, width: 54, height: 54, rx: 10 } },
    ],
    details: [
      { type: "circle", cx: 320, cy: 320, r: 6, fill: "#FACC15", stroke: "#1E293B", strokeWidth: 3 },
      { type: "path", d: "M219 222 V276 M192 249 H246 M381 222 V276 M354 249 H408", stroke: "#1E293B", strokeWidth: 4 },
    ],
  },

  mariposa: {
    id: "mariposa",
    title: "Mariposa",
    emoji: "🦋",
    difficulty: 1,
    regions: [
      { id: "ala_sup_izq", label: "ala izquierda", suggestedHex: "#EC4899", shape: { type: "path", d: "M286 175 C215 62 84 82 96 184 C106 244 205 248 286 226 Z" } },
      { id: "ala_sup_der", label: "ala derecha", suggestedHex: "#EC4899", shape: { type: "path", d: "M314 175 C385 62 516 82 504 184 C494 244 395 248 314 226 Z" } },
      { id: "ala_inf_izq", label: "ala baja izquierda", suggestedHex: "#A855F7", shape: { type: "path", d: "M286 232 C196 238 128 312 174 364 C216 396 270 350 286 286 Z" } },
      { id: "ala_inf_der", label: "ala baja derecha", suggestedHex: "#A855F7", shape: { type: "path", d: "M314 232 C404 238 472 312 426 364 C384 396 330 350 314 286 Z" } },
      { id: "lunar_izq", label: "lunar", suggestedHex: "#FACC15", shape: { type: "circle", cx: 184, cy: 162, r: 34 } },
      { id: "lunar_der", label: "lunar", suggestedHex: "#FACC15", shape: { type: "circle", cx: 416, cy: 162, r: 34 } },
      { id: "cuerpo", label: "cuerpo", suggestedHex: "#F97316", shape: { type: "rect", x: 280, y: 124, width: 40, height: 204, rx: 20 } },
      { id: "cabeza", label: "cabeza", suggestedHex: "#FACC15", shape: { type: "circle", cx: 300, cy: 108, r: 34 } },
    ],
    details: [
      { type: "path", d: "M286 78 Q254 34 226 44 M314 78 Q346 34 374 44", stroke: "#1E293B", strokeWidth: 6 },
      { type: "circle", cx: 224, cy: 44, r: 8, fill: "#F97316", stroke: "#1E293B", strokeWidth: 4 },
      { type: "circle", cx: 376, cy: 44, r: 8, fill: "#F97316", stroke: "#1E293B", strokeWidth: 4 },
      { type: "circle", cx: 288, cy: 102, r: 5, fill: "#1E293B" },
      { type: "circle", cx: 312, cy: 102, r: 5, fill: "#1E293B" },
      { type: "path", d: "M288 120 Q300 130 312 120", stroke: "#1E293B", strokeWidth: 4 },
    ],
  },

  pez: {
    id: "pez",
    title: "Pez Feliz",
    emoji: "🐠",
    difficulty: 1,
    regions: [
      { id: "agua", label: "mar", suggestedHex: "#38BDF8", shape: { type: "rect", x: 16, y: 16, width: 568, height: 388, rx: 28 } },
      { id: "cola", label: "cola", suggestedHex: "#F97316", shape: { type: "polygon", points: "400,210 530,118 530,302" } },
      { id: "aleta_top", label: "aleta", suggestedHex: "#FACC15", shape: { type: "path", d: "M220 124 Q285 44 352 132 Z" } },
      { id: "aleta_bot", label: "aleta abajo", suggestedHex: "#FACC15", shape: { type: "path", d: "M248 296 Q295 362 340 290 Z" } },
      { id: "cuerpo", label: "cuerpo", suggestedHex: "#FB923C", shape: { type: "ellipse", cx: 270, cy: 210, rx: 148, ry: 96 } },
      { id: "franja1", label: "franja", suggestedHex: "#FACC15", shape: { type: "rect", x: 248, y: 118, width: 42, height: 184, rx: 16 } },
      { id: "franja2", label: "franja", suggestedHex: "#EF4444", shape: { type: "rect", x: 318, y: 128, width: 38, height: 164, rx: 16 } },
      { id: "burbuja", label: "burbuja", suggestedHex: "#E0F2FE", shape: { type: "circle", cx: 92, cy: 118, r: 28 } },
    ],
    details: [
      { type: "circle", cx: 184, cy: 188, r: 16, fill: "#FFFFFF", stroke: "#1E293B", strokeWidth: 5 },
      { type: "circle", cx: 180, cy: 188, r: 8, fill: "#1E293B" },
      { type: "path", d: "M138 230 Q168 252 198 232", stroke: "#1E293B", strokeWidth: 6 },
    ],
  },

  flor: {
    id: "flor",
    title: "Flor Mágica",
    emoji: "🌸",
    difficulty: 1,
    regions: [
      { id: "tallo", label: "tallo", suggestedHex: "#22C55E", shape: { type: "rect", x: 286, y: 215, width: 28, height: 175, rx: 12 } },
      { id: "hoja_izq", label: "hoja izquierda", suggestedHex: "#84CC16", shape: { type: "path", d: "M286 320 Q206 276 184 328 Q232 368 286 344 Z" } },
      { id: "hoja_der", label: "hoja derecha", suggestedHex: "#84CC16", shape: { type: "path", d: "M314 300 Q394 256 416 308 Q368 348 314 324 Z" } },
      { id: "petalo_1", label: "pétalo", suggestedHex: "#EC4899", shape: { type: "circle", cx: 300, cy: 84, r: 48 } },
      { id: "petalo_2", label: "pétalo", suggestedHex: "#F472B6", shape: { type: "circle", cx: 378, cy: 140, r: 48 } },
      { id: "petalo_3", label: "pétalo", suggestedHex: "#EC4899", shape: { type: "circle", cx: 348, cy: 224, r: 48 } },
      { id: "petalo_4", label: "pétalo", suggestedHex: "#F472B6", shape: { type: "circle", cx: 252, cy: 224, r: 48 } },
      { id: "petalo_5", label: "pétalo", suggestedHex: "#EC4899", shape: { type: "circle", cx: 222, cy: 140, r: 48 } },
      { id: "centro", label: "centro", suggestedHex: "#FACC15", shape: { type: "circle", cx: 300, cy: 162, r: 52 } },
    ],
    details: [
      { type: "circle", cx: 282, cy: 152, r: 6, fill: "#1E293B" },
      { type: "circle", cx: 318, cy: 152, r: 6, fill: "#1E293B" },
      { type: "path", d: "M278 176 Q300 198 322 176", stroke: "#1E293B", strokeWidth: 5 },
    ],
  },

  helado: {
    id: "helado",
    title: "Helado Rico",
    emoji: "🍦",
    difficulty: 1,
    regions: [
      { id: "cono", label: "cono", suggestedHex: "#D97706", shape: { type: "polygon", points: "212,220 388,220 300,396" } },
      { id: "bola_izq", label: "bola izquierda", suggestedHex: "#EC4899", shape: { type: "circle", cx: 244, cy: 184, r: 62 } },
      { id: "bola_der", label: "bola derecha", suggestedHex: "#38BDF8", shape: { type: "circle", cx: 356, cy: 184, r: 62 } },
      { id: "bola_arriba", label: "bola arriba", suggestedHex: "#FACC15", shape: { type: "circle", cx: 300, cy: 116, r: 64 } },
      { id: "cereza", label: "cereza", suggestedHex: "#EF4444", shape: { type: "circle", cx: 300, cy: 46, r: 24 } },
      { id: "estrella_izq", label: "estrella", suggestedHex: "#A855F7", shape: { type: "polygon", points: "120,100 132,126 160,130 140,148 145,176 120,162 95,176 100,148 80,130 108,126" } },
      { id: "estrella_der", label: "estrella", suggestedHex: "#22C55E", shape: { type: "polygon", points: "480,100 492,126 520,130 500,148 505,176 480,162 455,176 460,148 440,130 468,126" } },
    ],
    details: [
      { type: "path", d: "M240 250 L328 338 M268 225 L350 307 M332 225 L262 295 M360 252 L286 326", stroke: "#1E293B", strokeWidth: 4 },
      { type: "circle", cx: 284, cy: 112, r: 6, fill: "#1E293B" },
      { type: "circle", cx: 316, cy: 112, r: 6, fill: "#1E293B" },
      { type: "path", d: "M284 134 Q300 148 316 134", stroke: "#1E293B", strokeWidth: 5 },
    ],
  },

  coche: {
    id: "coche",
    title: "Coche Veloz",
    emoji: "🚗",
    difficulty: 2,
    regions: [
      { id: "cuerpo", label: "carrocería", suggestedHex: "#EF4444", shape: { type: "path", d: "M88 292 H512 C532 292 536 258 528 232 C518 198 476 190 436 190 L382 114 H214 L164 190 C122 190 82 210 78 248 C74 274 78 292 88 292 Z" } },
      { id: "vent_izq", label: "ventana", suggestedHex: "#93C5FD", shape: { type: "polygon", points: "224,132 292,132 292,190 184,190" } },
      { id: "vent_der", label: "ventana", suggestedHex: "#93C5FD", shape: { type: "polygon", points: "308,132 372,132 414,190 308,190" } },
      { id: "franja", label: "franja", suggestedHex: "#FACC15", shape: { type: "rect", x: 108, y: 224, width: 384, height: 26, rx: 12 } },
      { id: "faro", label: "faro", suggestedHex: "#FDE047", shape: { type: "ellipse", cx: 506, cy: 236, rx: 20, ry: 16 } },
      { id: "rueda_izq", label: "rueda", suggestedHex: "#334155", shape: { type: "circle", cx: 186, cy: 298, r: 52 } },
      { id: "llanta_izq", label: "llanta", suggestedHex: "#E2E8F0", shape: { type: "circle", cx: 186, cy: 298, r: 24 } },
      { id: "rueda_der", label: "rueda", suggestedHex: "#334155", shape: { type: "circle", cx: 416, cy: 298, r: 52 } },
      { id: "llanta_der", label: "llanta", suggestedHex: "#E2E8F0", shape: { type: "circle", cx: 416, cy: 298, r: 24 } },
    ],
  },

  globo: {
    id: "globo",
    title: "Globo Mágico",
    emoji: "🎈",
    difficulty: 2,
    regions: [
      { id: "cielo", label: "cielo", suggestedHex: "#BAE6FD", shape: { type: "rect", x: 16, y: 16, width: 568, height: 388, rx: 28 } },
      { id: "globo_izq", label: "lado izquierdo", suggestedHex: "#EF4444", shape: { type: "path", d: "M300 42 C202 42 146 112 146 184 C146 244 214 282 256 306 H274 C236 226 232 122 300 42 Z" } },
      { id: "globo_centro", label: "centro", suggestedHex: "#FACC15", shape: { type: "path", d: "M300 42 C232 122 236 226 274 306 H326 C364 226 368 122 300 42 Z" } },
      { id: "globo_der", label: "lado derecho", suggestedHex: "#3B82F6", shape: { type: "path", d: "M300 42 C368 122 364 226 326 306 H344 C386 282 454 244 454 184 C454 112 398 42 300 42 Z" } },
      { id: "cesta", label: "cesta", suggestedHex: "#B45309", shape: { type: "rect", x: 254, y: 332, width: 92, height: 56, rx: 12 } },
      { id: "nube_izq", label: "nube", suggestedHex: "#FFFFFF", shape: { type: "ellipse", cx: 92, cy: 130, rx: 56, ry: 32 } },
      { id: "nube_der", label: "nube", suggestedHex: "#FFFFFF", shape: { type: "ellipse", cx: 506, cy: 248, rx: 58, ry: 34 } },
    ],
    details: [
      { type: "path", d: "M272 306 L272 332 M328 306 L328 332", stroke: "#1E293B", strokeWidth: 6 },
    ],
  },

  arcoiris: {
    id: "arcoiris",
    title: "Arcoíris",
    emoji: "🌈",
    difficulty: 2,
    regions: [
      { id: "cielo", label: "cielo", suggestedHex: "#E0F2FE", shape: { type: "rect", x: 16, y: 16, width: 568, height: 388, rx: 28 } },
      { id: "arco_1", label: "arco grande", suggestedHex: "#EF4444", shape: { type: "path", d: "M84 328 A216 216 0 0 1 516 328 H476 A176 176 0 0 0 124 328 Z" } },
      { id: "arco_2", label: "arco segundo", suggestedHex: "#F97316", shape: { type: "path", d: "M124 328 A176 176 0 0 1 476 328 H436 A136 136 0 0 0 164 328 Z" } },
      { id: "arco_3", label: "arco tercero", suggestedHex: "#FACC15", shape: { type: "path", d: "M164 328 A136 136 0 0 1 436 328 H396 A96 96 0 0 0 204 328 Z" } },
      { id: "arco_4", label: "arco pequeño", suggestedHex: "#22C55E", shape: { type: "path", d: "M204 328 A96 96 0 0 1 396 328 H356 A56 56 0 0 0 244 328 Z" } },
      { id: "nube_izq", label: "nube izquierda", suggestedHex: "#FFFFFF", shape: { type: "path", d: "M64 366 H204 C226 366 238 348 238 328 C238 308 220 296 200 298 C192 274 170 262 146 262 C118 262 96 280 90 302 C68 302 48 318 48 338 C48 356 56 366 64 366 Z" } },
      { id: "nube_der", label: "nube derecha", suggestedHex: "#FFFFFF", shape: { type: "path", d: "M396 366 H536 C558 366 570 348 570 328 C570 308 552 296 532 298 C524 274 502 262 478 262 C450 262 428 280 422 302 C400 302 380 318 380 338 C380 356 388 366 396 366 Z" } },
      { id: "sol", label: "sol", suggestedHex: "#FACC15", shape: { type: "circle", cx: 510, cy: 92, r: 44 } },
    ],
  },

  tarta: {
    id: "tarta",
    title: "Tarta Fiesta",
    emoji: "🎂",
    difficulty: 2,
    regions: [
      { id: "plato", label: "plato", suggestedHex: "#93C5FD", shape: { type: "ellipse", cx: 300, cy: 364, rx: 196, ry: 28 } },
      { id: "piso_abajo", label: "piso grande", suggestedHex: "#F472B6", shape: { type: "rect", x: 146, y: 242, width: 308, height: 118, rx: 18 } },
      { id: "crema_abajo", label: "crema", suggestedHex: "#FEF08A", shape: { type: "path", d: "M146 242 H454 V276 Q418 296 384 276 Q350 296 316 276 Q282 296 248 276 Q214 296 180 276 Q162 288 146 274 Z" } },
      { id: "piso_arriba", label: "piso arriba", suggestedHex: "#38BDF8", shape: { type: "rect", x: 196, y: 152, width: 208, height: 92, rx: 16 } },
      { id: "crema_arriba", label: "crema arriba", suggestedHex: "#FFFFFF", shape: { type: "path", d: "M196 152 H404 V182 Q370 198 336 182 Q300 198 264 182 Q230 198 196 182 Z" } },
      { id: "vela_1", label: "vela", suggestedHex: "#EF4444", shape: { type: "rect", x: 230, y: 88, width: 24, height: 66, rx: 6 } },
      { id: "vela_2", label: "vela", suggestedHex: "#22C55E", shape: { type: "rect", x: 288, y: 80, width: 24, height: 74, rx: 6 } },
      { id: "vela_3", label: "vela", suggestedHex: "#A855F7", shape: { type: "rect", x: 346, y: 88, width: 24, height: 66, rx: 6 } },
      { id: "llama_2", label: "llamas", suggestedHex: "#FACC15", shape: { type: "path", d: "M242 42 Q262 66 242 84 Q222 66 242 42 Z M300 32 Q322 58 300 76 Q278 58 300 32 Z M358 42 Q378 66 358 84 Q338 66 358 42 Z" } },
    ],
  },

  tortuga: {
    id: "tortuga",
    title: "Tortuguita",
    emoji: "🐢",
    difficulty: 2,
    regions: [
      { id: "cabeza", label: "cabeza", suggestedHex: "#84CC16", shape: { type: "circle", cx: 472, cy: 230, r: 52 } },
      { id: "pata_izq", label: "pata", suggestedHex: "#4ADE80", shape: { type: "rect", x: 168, y: 274, width: 58, height: 78, rx: 24 } },
      { id: "pata_der", label: "pata", suggestedHex: "#4ADE80", shape: { type: "rect", x: 348, y: 274, width: 58, height: 78, rx: 24 } },
      { id: "cola", label: "cola", suggestedHex: "#84CC16", shape: { type: "polygon", points: "136,262 78,284 142,298" } },
      { id: "caparazon", label: "caparazón", suggestedHex: "#15803D", shape: { type: "path", d: "M132 282 C132 146 218 100 296 100 C374 100 448 152 448 282 Z" } },
      { id: "placa_1", label: "placa", suggestedHex: "#FACC15", shape: { type: "circle", cx: 292, cy: 164, r: 42 } },
      { id: "placa_2", label: "placa", suggestedHex: "#FB923C", shape: { type: "circle", cx: 204, cy: 222, r: 38 } },
      { id: "placa_3", label: "placa", suggestedHex: "#FB923C", shape: { type: "circle", cx: 380, cy: 222, r: 38 } },
      { id: "placa_4", label: "placa", suggestedHex: "#38BDF8", shape: { type: "circle", cx: 292, cy: 246, r: 32 } },
    ],
    details: [
      { type: "circle", cx: 488, cy: 218, r: 7, fill: "#1E293B" },
      { type: "path", d: "M466 250 Q488 264 508 248", stroke: "#1E293B", strokeWidth: 5 },
    ],
  },

  barco: {
    id: "barco",
    title: "Velero",
    emoji: "⛵",
    difficulty: 2,
    regions: [
      { id: "cielo", label: "cielo", suggestedHex: "#BAE6FD", shape: { type: "rect", x: 16, y: 16, width: 568, height: 300, rx: 24 } },
      { id: "mar", label: "mar", suggestedHex: "#0284C7", shape: { type: "rect", x: 16, y: 310, width: 568, height: 94, rx: 20 } },
      { id: "sol", label: "sol", suggestedHex: "#FACC15", shape: { type: "circle", cx: 102, cy: 92, r: 44 } },
      { id: "casco", label: "casco", suggestedHex: "#B45309", shape: { type: "path", d: "M118 262 H482 L434 344 H166 Z" } },
      { id: "franja", label: "franja", suggestedHex: "#EF4444", shape: { type: "rect", x: 146, y: 280, width: 308, height: 24, rx: 8 } },
      { id: "vela_grande", label: "vela grande", suggestedHex: "#FFFFFF", shape: { type: "polygon", points: "304,68 456,246 304,246" } },
      { id: "vela_peq", label: "vela pequeña", suggestedHex: "#FDE047", shape: { type: "polygon", points: "286,104 166,246 286,246" } },
      { id: "bandera", label: "bandera", suggestedHex: "#EC4899", shape: { type: "polygon", points: "295,40 364,58 295,76" } },
    ],
    details: [
      { type: "path", d: "M295 40 V262", stroke: "#1E293B", strokeWidth: 8 },
    ],
  },

  cohete: {
    id: "cohete",
    title: "Cohete",
    emoji: "🚀",
    difficulty: 3,
    regions: [
      { id: "espacio", label: "espacio", suggestedHex: "#312E81", shape: { type: "rect", x: 16, y: 16, width: 568, height: 388, rx: 28 } },
      { id: "planeta", label: "planeta", suggestedHex: "#A855F7", shape: { type: "circle", cx: 112, cy: 112, r: 44 } },
      { id: "estrella", label: "estrella", suggestedHex: "#FACC15", shape: { type: "polygon", points: "492,70 504,98 534,102 512,122 518,152 492,136 466,152 472,122 450,102 480,98" } },
      { id: "aleta_izq", label: "aleta", suggestedHex: "#EF4444", shape: { type: "polygon", points: "238,216 156,304 238,292" } },
      { id: "aleta_der", label: "aleta", suggestedHex: "#EF4444", shape: { type: "polygon", points: "362,216 444,304 362,292" } },
      { id: "fuego", label: "fuego", suggestedHex: "#F97316", shape: { type: "path", d: "M252 292 Q300 402 348 292 Z" } },
      { id: "fuego_int", label: "fuego interior", suggestedHex: "#FACC15", shape: { type: "path", d: "M272 292 Q300 356 328 292 Z" } },
      { id: "cuerpo", label: "cohete", suggestedHex: "#F8FAFC", shape: { type: "path", d: "M300 44 C362 104 374 198 364 292 H236 C226 198 238 104 300 44 Z" } },
      { id: "punta", label: "punta", suggestedHex: "#EF4444", shape: { type: "path", d: "M300 44 C332 76 346 106 352 126 H248 C254 106 268 76 300 44 Z" } },
      { id: "ventana", label: "ventana", suggestedHex: "#38BDF8", shape: { type: "circle", cx: 300, cy: 194, r: 42 } },
    ],
  },

  dino: {
    id: "dino",
    title: "Dinosaurio",
    emoji: "🦕",
    difficulty: 3,
    regions: [
      { id: "cielo", label: "cielo", suggestedHex: "#BAE6FD", shape: { type: "rect", x: 16, y: 16, width: 568, height: 320, rx: 24 } },
      { id: "suelo", label: "suelo", suggestedHex: "#84CC16", shape: { type: "rect", x: 16, y: 330, width: 568, height: 74, rx: 18 } },
      { id: "placa_1", label: "placa", suggestedHex: "#F97316", shape: { type: "polygon", points: "224,190 250,144 276,184" } },
      { id: "placa_2", label: "placa", suggestedHex: "#FACC15", shape: { type: "polygon", points: "280,180 308,136 332,174" } },
      { id: "placa_3", label: "placa", suggestedHex: "#F97316", shape: { type: "polygon", points: "174,234 190,192 220,214" } },
      { id: "cuerpo", label: "dinosaurio", suggestedHex: "#22C55E", shape: { type: "path", d: "M88 320 Q152 324 198 274 Q206 184 298 180 Q342 180 364 134 Q384 68 444 68 C488 68 510 96 510 126 C510 154 484 168 442 168 Q414 168 400 220 Q408 286 382 322 V372 H326 V324 H254 V372 H198 V320 Z" } },
      { id: "barriga", label: "barriga", suggestedHex: "#FEF08A", shape: { type: "ellipse", cx: 300, cy: 274, rx: 64, ry: 40 } },
      { id: "mancha_1", label: "mancha", suggestedHex: "#15803D", shape: { type: "circle", cx: 244, cy: 234, r: 22 } },
      { id: "mancha_2", label: "mancha", suggestedHex: "#15803D", shape: { type: "circle", cx: 344, cy: 218, r: 18 } },
    ],
    details: [
      { type: "circle", cx: 454, cy: 106, r: 9, fill: "#1E293B" },
      { type: "circle", cx: 450, cy: 102, r: 3, fill: "#FFFFFF" },
      { type: "path", d: "M452 142 Q478 152 498 136", stroke: "#1E293B", strokeWidth: 5 },
    ],
  },

  tren: {
    id: "tren",
    title: "Tren Chú-Chú",
    emoji: "🚂",
    difficulty: 3,
    regions: [
      { id: "humo_1", label: "humo", suggestedHex: "#E2E8F0", shape: { type: "circle", cx: 170, cy: 84, r: 28 } },
      { id: "humo_2", label: "humo", suggestedHex: "#E2E8F0", shape: { type: "circle", cx: 226, cy: 58, r: 24 } },
      { id: "chimenea", label: "chimenea", suggestedHex: "#334155", shape: { type: "rect", x: 146, y: 120, width: 52, height: 78, rx: 10 } },
      { id: "caldera", label: "caldera", suggestedHex: "#EF4444", shape: { type: "rect", x: 112, y: 192, width: 224, height: 132, rx: 20 } },
      { id: "cabina", label: "cabina", suggestedHex: "#3B82F6", shape: { type: "rect", x: 332, y: 118, width: 154, height: 206, rx: 18 } },
      { id: "techo", label: "techo", suggestedHex: "#FACC15", shape: { type: "rect", x: 316, y: 98, width: 186, height: 28, rx: 12 } },
      { id: "ventana", label: "ventana", suggestedHex: "#BAE6FD", shape: { type: "rect", x: 364, y: 148, width: 92, height: 72, rx: 12 } },
      { id: "parachoques", label: "parachoques", suggestedHex: "#F97316", shape: { type: "polygon", points: "112,262 66,326 112,326" } },
      { id: "rueda_1", label: "rueda", suggestedHex: "#FACC15", shape: { type: "circle", cx: 178, cy: 338, r: 42 } },
      { id: "rueda_2", label: "rueda", suggestedHex: "#FACC15", shape: { type: "circle", cx: 284, cy: 338, r: 42 } },
      { id: "rueda_3", label: "rueda", suggestedHex: "#F97316", shape: { type: "circle", cx: 416, cy: 334, r: 48 } },
    ],
  },

  robot: {
    id: "robot",
    title: "Robot Amigo",
    emoji: "🤖",
    difficulty: 3,
    regions: [
      { id: "antena", label: "antena", suggestedHex: "#EF4444", shape: { type: "circle", cx: 300, cy: 40, r: 22 } },
      { id: "cabeza", label: "cabeza", suggestedHex: "#38BDF8", shape: { type: "rect", x: 202, y: 78, width: 196, height: 124, rx: 28 } },
      { id: "ojo_izq", label: "ojo", suggestedHex: "#FACC15", shape: { type: "circle", cx: 254, cy: 132, r: 24 } },
      { id: "ojo_der", label: "ojo", suggestedHex: "#FACC15", shape: { type: "circle", cx: 346, cy: 132, r: 24 } },
      { id: "brazo_izq", label: "brazo", suggestedHex: "#94A3B8", shape: { type: "rect", x: 96, y: 236, width: 88, height: 38, rx: 16 } },
      { id: "brazo_der", label: "brazo", suggestedHex: "#94A3B8", shape: { type: "rect", x: 416, y: 236, width: 88, height: 38, rx: 16 } },
      { id: "cuerpo", label: "cuerpo", suggestedHex: "#3B82F6", shape: { type: "rect", x: 180, y: 214, width: 240, height: 134, rx: 24 } },
      { id: "pantalla", label: "pantalla", suggestedHex: "#4ADE80", shape: { type: "rect", x: 226, y: 244, width: 148, height: 74, rx: 14 } },
      { id: "pierna_izq", label: "pierna", suggestedHex: "#F97316", shape: { type: "rect", x: 216, y: 348, width: 58, height: 54, rx: 14 } },
      { id: "pierna_der", label: "pierna", suggestedHex: "#F97316", shape: { type: "rect", x: 326, y: 348, width: 58, height: 54, rx: 14 } },
    ],
    details: [
      { type: "path", d: "M300 62 V78 M262 174 H338", stroke: "#1E293B", strokeWidth: 6 },
      { type: "circle", cx: 254, cy: 132, r: 8, fill: "#1E293B" },
      { type: "circle", cx: 346, cy: 132, r: 8, fill: "#1E293B" },
    ],
  },

  leon: {
    id: "leon",
    title: "León Feliz",
    emoji: "🦁",
    difficulty: 2,
    regions: [
      { id: "cuerpo", label: "cuerpo", suggestedHex: "#FACC15", shape: { type: "ellipse", cx: 300, cy: 324, rx: 108, ry: 72 } },
      { id: "melena", label: "melena", suggestedHex: "#EA580C", shape: { type: "circle", cx: 300, cy: 174, r: 122 } },
      { id: "oreja_izq", label: "oreja", suggestedHex: "#FACC15", shape: { type: "circle", cx: 204, cy: 84, r: 34 } },
      { id: "oreja_der", label: "oreja", suggestedHex: "#FACC15", shape: { type: "circle", cx: 396, cy: 84, r: 34 } },
      { id: "cara", label: "cara", suggestedHex: "#FDE047", shape: { type: "circle", cx: 300, cy: 174, r: 84 } },
      { id: "hocico", label: "hocico", suggestedHex: "#FEF9C3", shape: { type: "ellipse", cx: 300, cy: 204, rx: 42, ry: 28 } },
      { id: "pata_izq", label: "pata", suggestedHex: "#F59E0B", shape: { type: "circle", cx: 224, cy: 368, r: 34 } },
      { id: "pata_der", label: "pata", suggestedHex: "#F59E0B", shape: { type: "circle", cx: 376, cy: 368, r: 34 } },
      { id: "pompon", label: "cola", suggestedHex: "#EA580C", shape: { type: "circle", cx: 468, cy: 274, r: 28 } },
    ],
    details: [
      { type: "path", d: "M404 328 Q456 320 462 296", stroke: "#1E293B", strokeWidth: 7 },
      { type: "circle", cx: 268, cy: 158, r: 8, fill: "#1E293B" },
      { type: "circle", cx: 332, cy: 158, r: 8, fill: "#1E293B" },
      { type: "path", d: "M288 190 L312 190 L300 206 Z", fill: "#1E293B" },
      { type: "path", d: "M280 216 Q300 232 320 216", stroke: "#1E293B", strokeWidth: 5 },
    ],
  },

  ballena: {
    id: "ballena",
    title: "Ballena Azul",
    emoji: "🐳",
    difficulty: 2,
    regions: [
      { id: "cielo", label: "cielo", suggestedHex: "#BAE6FD", shape: { type: "rect", x: 16, y: 16, width: 568, height: 290, rx: 24 } },
      { id: "mar", label: "mar", suggestedHex: "#0284C7", shape: { type: "rect", x: 16, y: 300, width: 568, height: 104, rx: 20 } },
      { id: "sol", label: "sol", suggestedHex: "#FACC15", shape: { type: "circle", cx: 506, cy: 86, r: 42 } },
      { id: "chorro_izq", label: "agua", suggestedHex: "#38BDF8", shape: { type: "path", d: "M270 156 Q246 72 194 94 Q224 128 264 162 Z" } },
      { id: "chorro_der", label: "agua", suggestedHex: "#38BDF8", shape: { type: "path", d: "M282 156 Q306 72 358 94 Q328 128 288 162 Z" } },
      { id: "cola", label: "cola", suggestedHex: "#2563EB", shape: { type: "path", d: "M440 242 Q508 176 534 218 Q494 252 464 268 Q514 294 522 332 Q462 324 436 276 Z" } },
      { id: "cuerpo", label: "ballena", suggestedHex: "#3B82F6", shape: { type: "path", d: "M102 276 C102 174 202 146 312 146 C404 146 462 196 462 276 C462 320 404 344 276 344 C156 344 102 318 102 276 Z" } },
      { id: "barriga", label: "barriga", suggestedHex: "#E0F2FE", shape: { type: "path", d: "M118 292 H344 C332 328 286 344 226 344 C162 344 124 322 118 292 Z" } },
      { id: "aleta", label: "aleta", suggestedHex: "#1D4ED8", shape: { type: "ellipse", cx: 298, cy: 294, rx: 46, ry: 22 } },
    ],
    details: [
      { type: "circle", cx: 184, cy: 236, r: 9, fill: "#1E293B" },
      { type: "circle", cx: 180, cy: 232, r: 3, fill: "#FFFFFF" },
      { type: "path", d: "M112 278 Q166 298 214 278", stroke: "#1E293B", strokeWidth: 5 },
    ],
  },

  bomberos: {
    id: "bomberos",
    title: "Bomberos",
    emoji: "🚒",
    difficulty: 3,
    regions: [
      { id: "sirena", label: "sirena", suggestedHex: "#38BDF8", shape: { type: "rect", x: 422, y: 100, width: 42, height: 34, rx: 12 } },
      { id: "escalera", label: "escalera", suggestedHex: "#FACC15", shape: { type: "rect", x: 104, y: 112, width: 256, height: 42, rx: 10 } },
      { id: "caja", label: "camión", suggestedHex: "#EF4444", shape: { type: "rect", x: 96, y: 154, width: 274, height: 152, rx: 16 } },
      { id: "cabina", label: "cabina", suggestedHex: "#DC2626", shape: { type: "path", d: "M370 132 H488 C514 132 526 164 526 206 V306 H370 Z" } },
      { id: "ventana", label: "ventana", suggestedHex: "#BAE6FD", shape: { type: "rect", x: 396, y: 158, width: 102, height: 74, rx: 12 } },
      { id: "panel", label: "panel", suggestedHex: "#E2E8F0", shape: { type: "rect", x: 132, y: 188, width: 196, height: 80, rx: 12 } },
      { id: "rueda_1", label: "rueda", suggestedHex: "#334155", shape: { type: "circle", cx: 182, cy: 312, r: 50 } },
      { id: "llanta_1", label: "llanta", suggestedHex: "#FACC15", shape: { type: "circle", cx: 182, cy: 312, r: 22 } },
      { id: "rueda_2", label: "rueda", suggestedHex: "#334155", shape: { type: "circle", cx: 438, cy: 312, r: 50 } },
      { id: "llanta_2", label: "llanta", suggestedHex: "#FACC15", shape: { type: "circle", cx: 438, cy: 312, r: 22 } },
    ],
    details: [
      { type: "path", d: "M154 112 V154 M206 112 V154 M258 112 V154 M310 112 V154", stroke: "#1E293B", strokeWidth: 5 },
    ],
  },

  castillo: {
    id: "castillo",
    title: "Castillo Real",
    emoji: "🏰",
    difficulty: 3,
    regions: [
      { id: "cielo", label: "cielo", suggestedHex: "#BAE6FD", shape: { type: "rect", x: 16, y: 16, width: 568, height: 320, rx: 24 } },
      { id: "cesped", label: "césped", suggestedHex: "#22C55E", shape: { type: "rect", x: 16, y: 332, width: 568, height: 72, rx: 18 } },
      { id: "torre_izq", label: "torre izquierda", suggestedHex: "#FDE047", shape: { type: "rect", x: 108, y: 164, width: 92, height: 196, rx: 8 } },
      { id: "torre_der", label: "torre derecha", suggestedHex: "#FDE047", shape: { type: "rect", x: 400, y: 164, width: 92, height: 196, rx: 8 } },
      { id: "muralla", label: "muralla", suggestedHex: "#FEF08A", shape: { type: "rect", x: 200, y: 204, width: 200, height: 156, rx: 8 } },
      { id: "tejado_izq", label: "tejado", suggestedHex: "#A855F7", shape: { type: "polygon", points: "96,164 154,74 212,164" } },
      { id: "tejado_der", label: "tejado", suggestedHex: "#A855F7", shape: { type: "polygon", points: "388,164 446,74 504,164" } },
      { id: "tejado_cen", label: "tejado central", suggestedHex: "#EC4899", shape: { type: "polygon", points: "240,204 300,104 360,204" } },
      { id: "puerta", label: "puerta", suggestedHex: "#B45309", shape: { type: "path", d: "M260 360 V294 A40 40 0 0 1 340 294 V360 Z" } },
      { id: "bandera_izq", label: "bandera", suggestedHex: "#EF4444", shape: { type: "polygon", points: "154,36 206,52 154,68" } },
      { id: "bandera_cen", label: "bandera", suggestedHex: "#FACC15", shape: { type: "polygon", points: "300,66 352,82 300,98" } },
      { id: "bandera_der", label: "bandera", suggestedHex: "#EF4444", shape: { type: "polygon", points: "446,36 498,52 446,68" } },
    ],
    details: [
      { type: "path", d: "M154 36 V74 M300 66 V104 M446 36 V74", stroke: "#1E293B", strokeWidth: 5 },
    ],
  },
};

export const COLORING_TEMPLATE_ORDER: ColoringTemplateId[] = [
  "sol",
  "casa",
  "mariposa",
  "pez",
  "flor",
  "helado",
  "coche",
  "globo",
  "arcoiris",
  "tarta",
  "tortuga",
  "barco",
  "leon",
  "ballena",
  "cohete",
  "dino",
  "tren",
  "robot",
  "bomberos",
  "castillo",
];
