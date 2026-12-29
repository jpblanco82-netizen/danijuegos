export const STARS_PER_STICKER = 10;

export interface StickerDef {
  id: string;
  number: number;
  starsRequired: number;
  emoji: string;
  name: string;
  phrase: string;
  gradient: string;
  borderColor: string;
}

export const STICKERS: StickerDef[] = [
  { id: "dino-verde", number: 1, starsRequired: 10, emoji: "🦕", name: "Dino Verde", phrase: "¡Dino Verde! ¡El dinosaurio amigo de Dani!", gradient: "from-emerald-200 via-lime-200 to-green-300", borderColor: "border-emerald-400" },
  { id: "cohete", number: 2, starsRequired: 20, emoji: "🚀", name: "Cohete", phrase: "¡Cohete espacial! ¡Rumbo a la luna!", gradient: "from-indigo-200 via-sky-200 to-blue-300", borderColor: "border-indigo-400" },
  { id: "leon", number: 3, starsRequired: 30, emoji: "🦁", name: "León Valiente", phrase: "¡León valiente! ¡El rey de la selva!", gradient: "from-amber-200 via-yellow-200 to-orange-300", borderColor: "border-amber-400" },
  { id: "bomberos", number: 4, starsRequired: 40, emoji: "🚒", name: "Bomberos", phrase: "¡Camión de bomberos! ¡Nino, nino, al rescate!", gradient: "from-rose-200 via-red-200 to-orange-200", borderColor: "border-rose-400" },
  { id: "muneco", number: 5, starsRequired: 50, emoji: "⛄", name: "Muñeco de Nieve", phrase: "¡Muñeco de nieve! ¡Campeón del invierno!", gradient: "from-cyan-200 via-sky-100 to-blue-200", borderColor: "border-sky-400" },
  { id: "unicornio", number: 6, starsRequired: 60, emoji: "🦄", name: "Unicornio", phrase: "¡Unicornio mágico lleno de colores!", gradient: "from-pink-200 via-fuchsia-200 to-purple-200", borderColor: "border-pink-400" },
  { id: "ballena", number: 7, starsRequired: 70, emoji: "🐳", name: "Ballena Azul", phrase: "¡Ballena saltarina chapoteando en el mar!", gradient: "from-sky-200 via-cyan-200 to-blue-300", borderColor: "border-cyan-500" },
  { id: "robot", number: 8, starsRequired: 80, emoji: "🤖", name: "Robot Listo", phrase: "¡Bip, bop! ¡Robot súper inteligente!", gradient: "from-slate-200 via-sky-200 to-indigo-200", borderColor: "border-blue-400" },
  { id: "mariposa", number: 9, starsRequired: 90, emoji: "🦋", name: "Mariposa", phrase: "¡Mariposa arcoíris volando muy alto!", gradient: "from-violet-200 via-pink-200 to-sky-200", borderColor: "border-violet-400" },
  { id: "corona", number: 10, starsRequired: 100, emoji: "👑", name: "Corona Real", phrase: "¡Corona de campeón! ¡Cien estrellas conseguidas!", gradient: "from-yellow-200 via-amber-200 to-yellow-300", borderColor: "border-amber-500" },
  { id: "trex", number: 11, starsRequired: 110, emoji: "🦖", name: "Tiranosaurio", phrase: "¡Grrr! ¡El tiranosaurio más simpático!", gradient: "from-lime-200 via-emerald-200 to-teal-300", borderColor: "border-teal-500" },
  { id: "tren", number: 12, starsRequired: 120, emoji: "🚂", name: "Tren Chú-Chú", phrase: "¡Chú, chú! ¡Todos al tren de la diversión!", gradient: "from-red-200 via-amber-200 to-yellow-200", borderColor: "border-red-400" },
  { id: "panda", number: 13, starsRequired: 130, emoji: "🐼", name: "Oso Panda", phrase: "¡Oso panda! ¡Un abrazo gigante!", gradient: "from-emerald-100 via-slate-100 to-lime-200", borderColor: "border-emerald-400" },
  { id: "ovni", number: 14, starsRequired: 140, emoji: "🛸", name: "Platillo Volante", phrase: "¡Platillo volante llegado de las estrellas!", gradient: "from-purple-200 via-indigo-200 to-cyan-200", borderColor: "border-purple-400" },
  { id: "castillo", number: 15, starsRequired: 150, emoji: "🏰", name: "Castillo Mágico", phrase: "¡Un castillo mágico de cuentos!", gradient: "from-fuchsia-200 via-purple-200 to-amber-200", borderColor: "border-fuchsia-400" },
  { id: "delfin", number: 16, starsRequired: 160, emoji: "🐬", name: "Delfín", phrase: "¡Delfín acróbata saltando las olas!", gradient: "from-cyan-200 via-sky-200 to-indigo-200", borderColor: "border-sky-500" },
  { id: "guitarra", number: 17, starsRequired: 170, emoji: "🎸", name: "Estrella Rock", phrase: "¡Qué gran músico eres con la guitarra!", gradient: "from-orange-200 via-rose-200 to-amber-200", borderColor: "border-orange-500" },
  { id: "zorro", number: 18, starsRequired: 180, emoji: "🦊", name: "Zorrito", phrase: "¡Zorrito astuto, rápido y divertido!", gradient: "from-orange-200 via-amber-200 to-yellow-200", borderColor: "border-orange-400" },
  { id: "helicoptero", number: 19, starsRequired: 190, emoji: "🚁", name: "Helicóptero", phrase: "¡Helicóptero veloz volando entre nubes!", gradient: "from-sky-200 via-blue-200 to-emerald-200", borderColor: "border-blue-500" },
  { id: "trofeo", number: 20, starsRequired: 200, emoji: "🏆", name: "Trofeo de Oro", phrase: "¡Trofeo de oro por doscientas estrellas!", gradient: "from-amber-200 via-yellow-300 to-orange-200", borderColor: "border-amber-500" },
  { id: "pulpo", number: 21, starsRequired: 210, emoji: "🐙", name: "Pulpo Bailarín", phrase: "¡Pulpo bailarín con ocho brazos!", gradient: "from-pink-200 via-rose-200 to-purple-200", borderColor: "border-rose-400" },
  { id: "tortuga", number: 22, starsRequired: 220, emoji: "🐢", name: "Tortuguita", phrase: "¡Tortuguita feliz siempre sonriendo!", gradient: "from-lime-200 via-green-200 to-emerald-200", borderColor: "border-green-500" },
  { id: "globo", number: 23, starsRequired: 230, emoji: "🎈", name: "Globo Gigante", phrase: "¡Globo gigante subiendo por el cielo!", gradient: "from-rose-200 via-pink-200 to-sky-200", borderColor: "border-pink-500" },
  { id: "perrito", number: 24, starsRequired: 240, emoji: "🐶", name: "Perrito Feliz", phrase: "¡Guau, guau! ¡Qué alegría jugar contigo!", gradient: "from-amber-100 via-yellow-200 to-orange-200", borderColor: "border-amber-400" },
  { id: "arcoiris", number: 25, starsRequired: 250, emoji: "🌈", name: "Arcoíris", phrase: "¡Arcoíris brillante de todos los colores!", gradient: "from-rose-200 via-yellow-200 to-sky-200", borderColor: "border-sky-400" },
  { id: "pinguino", number: 26, starsRequired: 260, emoji: "🐧", name: "Pingüino", phrase: "¡Pingüino patinador en el hielo!", gradient: "from-sky-100 via-cyan-200 to-indigo-200", borderColor: "border-cyan-500" },
  { id: "carreras", number: 27, starsRequired: 270, emoji: "🏎️", name: "Coche Rápido", phrase: "¡Brum, brum! ¡A toda velocidad!", gradient: "from-red-200 via-orange-200 to-yellow-200", borderColor: "border-red-500" },
  { id: "buho", number: 28, starsRequired: 280, emoji: "🦉", name: "Búho Sabio", phrase: "¡Búho sabio! ¡Cada día aprendes más!", gradient: "from-amber-200 via-stone-200 to-sky-200", borderColor: "border-amber-500" },
  { id: "dragon", number: 29, starsRequired: 290, emoji: "🐉", name: "Dragón Amigo", phrase: "¡Dragón amistoso guardián de las estrellas!", gradient: "from-emerald-200 via-teal-200 to-amber-200", borderColor: "border-emerald-500" },
  { id: "super-estrella", number: 30, starsRequired: 300, emoji: "🌟", name: "Súper Estrella", phrase: "¡Súper estrella! ¡Has completado toda la colección!", gradient: "from-yellow-200 via-amber-300 to-pink-200", borderColor: "border-yellow-500" },
];

export function getUnlockedStickers(stars: number): StickerDef[] {
  return STICKERS.filter((s) => stars >= s.starsRequired);
}

export function getUnseenStickers(
  stars: number,
  seenStickerIds: string[]
): StickerDef[] {
  const seen = new Set(seenStickerIds);
  return STICKERS.filter((s) => stars >= s.starsRequired && !seen.has(s.id));
}

export function getNextStickerInfo(stars: number): {
  nextSticker: StickerDef | null;
  currentStepStars: number;
  remaining: number;
} {
  const nextSticker = STICKERS.find((s) => stars < s.starsRequired) ?? null;
  if (!nextSticker) {
    return { nextSticker: null, currentStepStars: STARS_PER_STICKER, remaining: 0 };
  }
  const prevThreshold = nextSticker.starsRequired - STARS_PER_STICKER;
  const currentStepStars = Math.max(0, stars - prevThreshold);
  const remaining = Math.max(0, nextSticker.starsRequired - stars);
  return { nextSticker, currentStepStars, remaining };
}
