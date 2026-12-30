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

export interface StickerPageMeta {
  index: number;
  emoji: string;
  label: string;
  start: number;
  end: number;
}

export const STICKER_PAGES: StickerPageMeta[] = [
  { index: 0, emoji: "🦕", label: "1–20", start: 1, end: 20 },
  { index: 1, emoji: "🖍️", label: "21–40", start: 21, end: 40 },
  { index: 2, emoji: "🔤", label: "41–60", start: 41, end: 60 },
  { index: 3, emoji: "❄️", label: "61–80", start: 61, end: 80 },
  { index: 4, emoji: "👑", label: "81–100", start: 81, end: 100 },
];

const EXTRA_STICKERS_RAW: Array<[string, string, string, string, string, string]> = [
  // Página 2 continuación (31–40): Colorear, Puzzles, Sombras y Laberinto
  ["crayola", "🖍️", "Crayón Mágico", "¡Crayón mágico para colorear mil dibujos!", "from-pink-200 via-rose-200 to-amber-200", "border-pink-400"],
  ["paleta-arte", "🎨", "Paleta Artista", "¡Qué gran artista eres pintando colores!", "from-amber-200 via-pink-200 to-sky-200", "border-rose-400"],
  ["pieza-puzzle", "🧩", "Pieza Maestra", "¡Encajas todos los puzzles a la primera!", "from-emerald-200 via-teal-200 to-sky-200", "border-teal-500"],
  ["huella-sombra", "🐾", "Detective Sombras", "¡Ninguna sombra se te escapa!", "from-indigo-200 via-violet-200 to-purple-200", "border-indigo-400"],
  ["conejito-lab", "🐰", "Conejo Saltarín", "¡El conejito más rápido del laberinto!", "from-lime-200 via-emerald-200 to-yellow-200", "border-emerald-400"],
  ["zanahoria-oro", "🥕", "Zanahoria Feliz", "¡Premio delicioso al final del camino!", "from-orange-200 via-amber-200 to-lime-200", "border-orange-500"],
  ["mariposa-azul", "🩵", "Corazón Celeste", "¡Un corazón brillante lleno de alegría!", "from-sky-200 via-cyan-200 to-blue-200", "border-sky-400"],
  ["burbuja-magica", "🫧", "Súper Burbuja", "¡Pop, pop! ¡Experto explotando burbujas!", "from-cyan-100 via-sky-200 to-indigo-200", "border-cyan-500"],
  ["lupa-detective", "🔍", "Súper Lupa", "¡Encuentras siempre el dibujo diferente!", "from-violet-200 via-purple-200 to-pink-200", "border-purple-500"],
  ["medalla-400", "🏅", "Medalla Brillante", "¡Cuatrocientas estrellas! ¡Eres imparable!", "from-yellow-200 via-amber-300 to-orange-200", "border-amber-500"],

  // Página 3 (41–60): Letras, Series, Ordenar, Contar y Música
  ["abecedario", "🔤", "Súper Letras", "¡Ya conoces un montón de letras!", "from-yellow-200 via-amber-200 to-rose-200", "border-rose-400"],
  ["libro-cuentos", "📖", "Libro Mágico", "¡Lleno de palabras y aventuras!", "from-sky-200 via-indigo-200 to-violet-200", "border-indigo-400"],
  ["lapiz-genio", "✏️", "Lápiz Genio", "¡Dibuja puentes y letras como un campeón!", "from-amber-200 via-yellow-200 to-emerald-200", "border-amber-500"],
  ["regla-orden", "📏", "Regla del Orden", "¡Ordenas de pequeño a grande genial!", "from-cyan-200 via-teal-200 to-emerald-200", "border-teal-500"],
  ["numeros-123", "🔢", "Genio Números", "¡Uno, dos, tres! ¡Qué bien cuentas!", "from-lime-200 via-green-200 to-teal-200", "border-green-500"],
  ["nota-musical", "🎵", "Nota Alegre", "¡Tus melodías suenan preciosas!", "from-amber-200 via-orange-200 to-pink-200", "border-orange-400"],
  ["tambor-fiesta", "🥁", "Tambor Ritmo", "¡Pum, pum, pum! ¡A llevar el ritmo!", "from-rose-200 via-red-200 to-amber-200", "border-red-400"],
  ["trompeta-oro", "🎺", "Trompeta Real", "¡Fanfarria musical para el campeón!", "from-yellow-200 via-amber-300 to-orange-200", "border-amber-500"],
  ["violin-dulce", "🎻", "Violín Mágico", "¡Música suave para las estrellas!", "from-orange-200 via-amber-200 to-rose-200", "border-orange-500"],
  ["corona-500", "🎖️", "Insignia 500", "¡Quinientas estrellas! ¡Mitad del gran álbum!", "from-amber-300 via-yellow-200 to-pink-200", "border-amber-500"],
  ["pollito-contar", "🐥", "Pollito Pío", "¡Pío, pío! ¡Cuenta conmigo!", "from-yellow-200 via-lime-200 to-amber-200", "border-yellow-500"],
  ["manzana-serie", "🍎", "Manzana Roja", "¡Primera pieza de tu trenecito de series!", "from-rose-200 via-red-200 to-pink-200", "border-red-500"],
  ["platano-serie", "🍌", "Plátano Feliz", "¡Energía amarilla para jugar sin parar!", "from-yellow-200 via-amber-200 to-lime-200", "border-yellow-500"],
  ["fresa-dulce", "🍓", "Fresa Dulce", "¡Qué fruta tan rica y brillante!", "from-pink-200 via-rose-200 to-red-200", "border-rose-500"],
  ["sandia-verano", "🍉", "Sandía Fresca", "¡Verde por fuera y roja por dentro!", "from-emerald-200 via-lime-200 to-rose-200", "border-emerald-500"],
  ["helado-triple", "🍦", "Helado Triple", "¡Tres bolas de sabores mágicos!", "from-pink-200 via-yellow-100 to-sky-200", "border-pink-400"],
  ["tarta-fiesta", "🎂", "Tarta Fiesta", "¡A celebrar tantos niveles superados!", "from-fuchsia-200 via-pink-200 to-amber-200", "border-fuchsia-400"],
  ["donut-chispas", "🍩", "Donut Chispas", "¡Lleno de virutas de colores!", "from-rose-200 via-pink-200 to-orange-200", "border-pink-500"],
  ["carpa-circo", "🎪", "Gran Circo", "¡Que empiece la función más divertida!", "from-red-200 via-yellow-200 to-sky-200", "border-red-500"],
  ["regalo-600", "🎁", "Regalo Sorpresa", "¡Seiscientas estrellas! ¡Sorpresa gigante!", "from-purple-200 via-pink-200 to-amber-200", "border-purple-500"],

  // Página 4 (61–80): Invierno, Naturaleza, Océano y Espacio
  ["copo-nieve", "❄️", "Copo Cristal", "¡Un copito mágico del parque de nieve!", "from-sky-100 via-cyan-200 to-blue-200", "border-sky-400"],
  ["trineo-hielo", "🛷", "Trineo Veloz", "¡A deslizarse por los toboganes de hielo!", "from-cyan-200 via-sky-200 to-rose-200", "border-sky-500"],
  ["montana-nevada", "🏔️", "Pico Nevado", "¡En lo más alto de las montañas!", "from-slate-200 via-sky-200 to-indigo-200", "border-sky-500"],
  ["abeja-zumbona", "🐝", "Abejita Miel", "¡Bzz, bzz! ¡Volando hasta las flores!", "from-yellow-200 via-amber-200 to-lime-200", "border-amber-500"],
  ["girasol-sol", "🌻", "Girasol Alegre", "¡Siempre mirando hacia el sol!", "from-yellow-200 via-amber-200 to-emerald-200", "border-amber-400"],
  ["mariquita-suerte", "🐞", "Mariquita Suerte", "¡Trae mucha suerte en cada juego!", "from-rose-200 via-red-200 to-lime-200", "border-red-500"],
  ["caracol-paseo", "🐌", "Caracol Viajero", "¡Con su casita a cuestas!", "from-amber-200 via-lime-200 to-emerald-200", "border-lime-500"],
  ["elefante-amigo", "🐘", "Elefante Trompa", "¡Un amigo gigante con gran memoria!", "from-sky-200 via-slate-200 to-indigo-200", "border-sky-500"],
  ["jirafa-alta", "🦒", "Jirafa Alta", "¡Llega hasta las nubes con su cuello!", "from-amber-200 via-yellow-200 to-orange-200", "border-amber-500"],
  ["cangrejo-playa", "🦀", "Cangrejo Playa", "¡Pinza, pinza, bailando en la arena!", "from-orange-200 via-rose-200 to-amber-200", "border-rose-500"],
  ["medusa-luz", "🪼", "Medusa Luminosa", "¡Brilla en el fondo del océano!", "from-fuchsia-200 via-sky-200 to-cyan-200", "border-cyan-500"],
  ["estrella-mar", "🪸", "Arrecife Coral", "¡Colores preciosos bajo el mar!", "from-rose-200 via-orange-200 to-cyan-200", "border-rose-400"],
  ["velero-azul", "⛵", "Velero Aventurero", "¡Navegando por mares tranquilos!", "from-sky-200 via-blue-200 to-amber-200", "border-blue-500"],
  ["planeta-anillos", "🪐", "Planeta Saturno", "¡Con anillos girando sin parar!", "from-purple-200 via-amber-200 to-indigo-200", "border-purple-500"],
  ["luna-sonriente", "🌙", "Luna Dulce", "¡Iluminando los sueños de las estrellas!", "from-indigo-200 via-violet-200 to-yellow-200", "border-indigo-500"],
  ["sol-brillante", "☀️", "Sol Radiante", "¡Lleno de luz y energía!", "from-yellow-200 via-amber-300 to-orange-200", "border-amber-500"],
  ["cometa-veloz", "☄️", "Cometa Fugaz", "¡Pide un deseo al verlo pasar!", "from-orange-200 via-amber-200 to-indigo-200", "border-orange-500"],
  ["astronauta", "🧑‍🚀", "Astronauta Dani", "¡Explorando todos los planetas!", "from-sky-200 via-indigo-200 to-slate-200", "border-indigo-500"],
  ["tractor-campo", "🚜", "Tractor Fuerte", "¡Trabajando alegre en la granja!", "from-lime-200 via-green-200 to-yellow-200", "border-green-500"],
  ["estrella-800", "💫", "Órbita Dorada", "¡Ochocientas estrellas! ¡Eres asombroso!", "from-amber-200 via-indigo-200 to-yellow-200", "border-indigo-500"],

  // Página 5 (81–100): Súper Campeón Legendario
  ["avion-nubes", "✈️", "Avión Viajero", "¡Volando por encima de las nubes!", "from-sky-200 via-cyan-200 to-indigo-200", "border-sky-500"],
  ["barco-pirata", "🏴‍☠️", "Tesoro Pirata", "¡Buscando cofres llenos de estrellas!", "from-amber-200 via-slate-200 to-orange-200", "border-amber-600"],
  ["volcan-dino", "🌋", "Volcán Dino", "¡Aventura prehistórica gigante!", "from-orange-200 via-red-200 to-amber-200", "border-red-500"],
  ["huevo-sorpresa", "🥚", "Huevo Dino", "¡Dentro hay un bebé dinosaurio!", "from-yellow-100 via-lime-200 to-emerald-200", "border-emerald-500"],
  ["koala-abrazo", "🐨", "Koala Dormilón", "¡Abrazado a su arbolito favorito!", "from-slate-200 via-emerald-100 to-sky-200", "border-slate-400"],
  ["tigre-veloz", "🐯", "Tigre Rayado", "¡Salta y ruge con alegría!", "from-orange-200 via-amber-300 to-yellow-200", "border-orange-500"],
  ["gatito-miau", "🐱", "Gatito Miau", "¡Miau, miau! ¡Qué suave y juguetón!", "from-pink-200 via-amber-100 to-rose-200", "border-pink-400"],
  ["vaquita-mu", "🐮", "Vaquita Mu", "¡Muuu! ¡La amiga más simpática de la granja!", "from-slate-100 via-emerald-100 to-amber-200", "border-emerald-400"],
  ["pato-cuac", "🦆", "Patito Cuac", "¡Cuac, cuac! ¡Nadando en el estanque!", "from-emerald-200 via-yellow-200 to-sky-200", "border-teal-500"],
  ["varita-hada", "🪄", "Varita Mágica", "¡Abracadabra! ¡Lluvia de estrellas!", "from-fuchsia-200 via-purple-200 to-yellow-200", "border-fuchsia-500"],
  ["diamante-azul", "💎", "Diamante Azul", "¡Una joya brillante de campeón!", "from-cyan-200 via-sky-300 to-indigo-200", "border-cyan-500"],
  ["rayo-super", "⚡", "Súper Rayo", "¡Rápido como el viento!", "from-yellow-200 via-amber-300 to-sky-200", "border-amber-500"],
  ["fuegos-artif", "🎆", "Fuegos Mágicos", "¡Fiesta gigante en el cielo!", "from-indigo-200 via-fuchsia-200 to-amber-200", "border-fuchsia-500"],
  ["globos-fiesta", "🎉", "Súper Fiesta", "¡Confeti y alegría por todas partes!", "from-pink-200 via-yellow-200 to-emerald-200", "border-rose-500"],
  ["escudo-heroe", "🛡️", "Escudo Héroe", "¡El súper héroe de los juegos!", "from-sky-200 via-blue-300 to-amber-200", "border-blue-500"],
  ["capa-heroe", "🦸", "Súper Campeón", "¡Vuelas con tus poderes de imaginación!", "from-rose-200 via-sky-200 to-yellow-200", "border-rose-500"],
  ["copa-platino", "🥇", "Medalla Número 1", "¡Número uno en todos los juegos!", "from-yellow-200 via-amber-300 to-yellow-300", "border-amber-500"],
  ["estrella-galaxia", "🌌", "Galaxia Mágica", "¡Un universo entero de estrellas!", "from-indigo-300 via-purple-300 to-pink-200", "border-purple-600"],
  ["corona-diamante", "💠", "Cristal Real", "¡Solo falta una pegatina para el gran final!", "from-cyan-200 via-blue-200 to-fuchsia-200", "border-blue-500"],
  ["leyenda-1000", "👑", "Leyenda 1000 ⭐", "¡Mil estrellas! ¡Has completado las cien pegatinas de campeón!", "from-yellow-300 via-amber-300 to-pink-300", "border-amber-600"],
];

const BASE_STICKERS: StickerDef[] = [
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
  { id: "super-estrella", number: 30, starsRequired: 300, emoji: "🌟", name: "Súper Estrella", phrase: "¡Súper estrella por trescientas estrellas!", gradient: "from-yellow-200 via-amber-300 to-pink-200", borderColor: "border-yellow-500" },
];

export const STICKERS: StickerDef[] = [
  ...BASE_STICKERS,
  ...EXTRA_STICKERS_RAW.map(([id, emoji, name, phrase, gradient, borderColor], idx) => {
    const number = BASE_STICKERS.length + idx + 1;
    return {
      id,
      number,
      starsRequired: number * STARS_PER_STICKER,
      emoji,
      name,
      phrase,
      gradient,
      borderColor,
    };
  }),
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
