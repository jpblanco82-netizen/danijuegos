import type { GameId } from "@/lib/storage";

export type GameCategoryId = "aventura" | "logica" | "aprender" | "arte";

export interface GameCategoryMeta {
  id: GameCategoryId;
  emoji: string;
  label: string;
  shortLabel: string;
  speech: string;
  activeGradient: string;
  activeBorderBottom: string;
  chipBg: string;
  gameIds: GameId[];
}

export const GAME_CATEGORIES: GameCategoryMeta[] = [
  {
    id: "aventura",
    emoji: "🎢",
    label: "Aventura y Física",
    shortLabel: "Aventura",
    speech: "¡Juegos de aventura y física!",
    activeGradient: "from-cyan-400 via-sky-500 to-blue-500",
    activeBorderBottom: "border-b-blue-700",
    chipBg: "bg-sky-50 border-sky-200 text-sky-800",
    gameIds: ["aventura", "nieve", "tobogan", "laberinto", "puzzle", "topos", "safari"],
  },
  {
    id: "logica",
    emoji: "🧠",
    label: "Lógica y Ojo",
    shortLabel: "Lógica",
    speech: "¡Juegos de lógica y observación!",
    activeGradient: "from-violet-400 via-purple-500 to-fuchsia-500",
    activeBorderBottom: "border-b-purple-700",
    chipBg: "bg-purple-50 border-purple-200 text-purple-800",
    gameIds: [
      "memory",
      "intruso",
      "sombras",
      "series",
      "clasificar",
      "formas",
      "buscar",
    ],
  },
  {
    id: "aprender",
    emoji: "🔢",
    label: "Números y Letras",
    shortLabel: "Aprender",
    speech: "¡Juegos de números y letras!",
    activeGradient: "from-lime-400 via-emerald-500 to-green-600",
    activeBorderBottom: "border-b-emerald-800",
    chipBg: "bg-emerald-50 border-emerald-200 text-emerald-800",
    gameIds: ["contar", "sumas", "ordenar", "letras", "burbujas"],
  },
  {
    id: "arte",
    emoji: "🎨",
    label: "Arte y Música",
    shortLabel: "Arte",
    speech: "¡Juegos de arte y música!",
    activeGradient: "from-pink-400 via-rose-500 to-orange-400",
    activeBorderBottom: "border-b-rose-700",
    chipBg: "bg-rose-50 border-rose-200 text-rose-800",
    gameIds: ["colorear", "pizarra", "xilofono", "eco", "fotomaton", "unicornio"],
  },
];

export function getCategoryForGame(gameId: GameId): GameCategoryId {
  const found = GAME_CATEGORIES.find((cat) => cat.gameIds.includes(gameId));
  return found ? found.id : "aventura";
}
