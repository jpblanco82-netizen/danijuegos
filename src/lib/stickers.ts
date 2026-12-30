export const STARS_PER_STICKER = 10;
export const TOTAL_STICKERS = 1000;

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

export interface StickerVolumeMeta {
  index: number;
  emoji: string;
  title: string;
  label: string;
  start: number;
  end: number;
  color: string;
}

export interface StickerPageMeta {
  index: number;
  volumeIndex: number;
  emoji: string;
  label: string;
  start: number;
  end: number;
}

export const STICKER_VOLUMES: StickerVolumeMeta[] = [
  { index: 0, emoji: "🦕", title: "Parque Mágico", label: "1–100", start: 1, end: 100, color: "from-emerald-400 to-teal-500 border-b-teal-700" },
  { index: 1, emoji: "🦁", title: "Safari Animal", label: "101–200", start: 101, end: 200, color: "from-amber-400 to-orange-500 border-b-orange-700" },
  { index: 2, emoji: "🚀", title: "Aventura Espacial", label: "201–300", start: 201, end: 300, color: "from-indigo-400 to-blue-600 border-b-indigo-800" },
  { index: 3, emoji: "🍓", title: "Dulces y Frutas", label: "301–400", start: 301, end: 400, color: "from-rose-400 to-pink-500 border-b-rose-700" },
  { index: 4, emoji: "🚂", title: "Súper Vehículos", label: "401–500", start: 401, end: 500, color: "from-sky-400 to-blue-500 border-b-blue-700" },
  { index: 5, emoji: "🌈", title: "Naturaleza Viva", label: "501–600", start: 501, end: 600, color: "from-lime-400 to-emerald-600 border-b-emerald-800" },
  { index: 6, emoji: "🎵", title: "Música y Arte", label: "601–700", start: 601, end: 700, color: "from-fuchsia-400 to-purple-500 border-b-purple-700" },
  { index: 7, emoji: "🐉", title: "Reino de Cuentos", label: "701–800", start: 701, end: 800, color: "from-violet-400 to-indigo-600 border-b-indigo-800" },
  { index: 8, emoji: "🐳", title: "Océano Profundo", label: "801–900", start: 801, end: 900, color: "from-cyan-400 to-sky-600 border-b-sky-800" },
  { index: 9, emoji: "👑", title: "Salón Legendario", label: "901–1000", start: 901, end: 1000, color: "from-yellow-400 via-amber-400 to-orange-500 border-b-amber-700" },
];

const PAGE_EMOJIS_BY_VOLUME: string[][] = [
  ["🦕", "🖍️", "🔤", "❄️", "👑"],
  ["🦁", "🐶", "🐘", "🦋", "🏆"],
  ["🚀", "🪐", "🛸", "☄️", "🌌"],
  ["🍓", "🍉", "🍦", "🎂", "🍭"],
  ["🚗", "🚒", "🚂", "✈️", "⛵"],
  ["🌻", "🌈", "⛄", "🏔️", "☀️"],
  ["🎵", "🎸", "🎨", "🧩", "🎪"],
  ["🦄", "🐉", "🏰", "🪄", "🛡️"],
  ["🐠", "🐬", "🐙", "🦀", "🐳"],
  ["💎", "⚡", "🦸", "🥇", "👑"],
];

export const STICKER_PAGES: StickerPageMeta[] = Array.from({ length: 50 }, (_, idx) => {
  const volumeIndex = Math.floor(idx / 5);
  const pageInVolume = idx % 5;
  const start = idx * 20 + 1;
  const end = start + 19;
  return {
    index: idx,
    volumeIndex,
    emoji: PAGE_EMOJIS_BY_VOLUME[volumeIndex]?.[pageInVolume] ?? "⭐",
    label: `${start}–${end}`,
    start,
    end,
  };
});

/* ============================================================================
 * TOMO 1 (1–100): PEGATINAS ORIGINALES CONSERVADAS CON SUS MISMOS IDs
 * ========================================================================== */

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
  ["corona-500", "🎖️", "Insignia 500", "¡Quinientas estrellas! ¡Mitad del primer tomo!", "from-amber-300 via-yellow-200 to-pink-200", "border-amber-500"],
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

  // Página 5 (81–100): Súper Campeón del Primer Tomo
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
  ["corona-diamante", "💠", "Cristal Real", "¡Una gema brillante para el primer tomo!", "from-cyan-200 via-blue-200 to-fuchsia-200", "border-blue-500"],
  ["leyenda-1000", "👑", "Corona Tomo 1", "¡Mil estrellas! ¡Primer tomo de cien pegatinas completado!", "from-yellow-300 via-amber-300 to-pink-300", "border-amber-600"],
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

const FIRST_100_STICKERS: StickerDef[] = [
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

/* ============================================================================
 * TOMOS 2 AL 10 (101–1000): 900 NUEVAS PEGATINAS EN 9 COLECCIONES TEMÁTICAS
 * ========================================================================== */

interface ThemeSeed {
  emoji: string;
  name: string;
  phrase: string;
}

const EDITION_STYLES: Array<{
  suffix: string;
  phraseBoost: string;
  gradient: string;
  borderColor: string;
}> = [
  {
    suffix: "",
    phraseBoost: "¡Qué pegatina tan genial!",
    gradient: "from-sky-100 via-emerald-100 to-amber-100",
    borderColor: "border-emerald-400",
  },
  {
    suffix: " Brillante",
    phraseBoost: "¡Brilla un montón en tu álbum!",
    gradient: "from-yellow-200 via-amber-200 to-orange-200",
    borderColor: "border-amber-500",
  },
  {
    suffix: " Arcoíris",
    phraseBoost: "¡Llena de colores mágicos!",
    gradient: "from-pink-200 via-yellow-200 to-sky-200",
    borderColor: "border-pink-400",
  },
  {
    suffix: " Cristal",
    phraseBoost: "¡Edición cristal súper especial!",
    gradient: "from-cyan-200 via-sky-200 to-indigo-200",
    borderColor: "border-cyan-500",
  },
  {
    suffix: " Real",
    phraseBoost: "¡Edición real de gran campeón!",
    gradient: "from-fuchsia-200 via-purple-200 to-amber-200",
    borderColor: "border-purple-500",
  },
];

// 9 tomos (2..10), cada uno con 20 pegatinas base x 5 ediciones = 100 pegatinas por tomo (900 nuevas)
const VOLUME_SEEDS: ThemeSeed[][] = [
  // Tomo 2 (101–200): Safari Animal
  [
    { emoji: "🦁", name: "León Safari", phrase: "¡Ruge con alegría el rey del safari!" },
    { emoji: "🐯", name: "Tigre Saltarín", phrase: "¡Qué rápido salta este tigre simpático!" },
    { emoji: "🐘", name: "Elefante Feliz", phrase: "¡Ducha de agua con su gran trompa!" },
    { emoji: "🦒", name: "Jirafa Nube", phrase: "¡Saluda a las nubes desde lo más alto!" },
    { emoji: "🦓", name: "Cebra Veloz", phrase: "¡Rayas blancas y negras corriendo libre!" },
    { emoji: "🦛", name: "Hipopótamo", phrase: "¡Chapotea contento en el río!" },
    { emoji: "🦏", name: "Rinoceronte", phrase: "¡Fuerte y muy buen amigo!" },
    { emoji: "🦘", name: "Canguro Salto", phrase: "¡Boing, boing! ¡Salta súper lejos!" },
    { emoji: "🦥", name: "Perezoso", phrase: "¡Se echa una siesta en su ramita!" },
    { emoji: "🐒", name: "Monito Travieso", phrase: "¡Colgando de liana en liana!" },
    { emoji: "🦜", name: "Loro Colores", phrase: "¡Repite tu nombre con mucha gracia!" },
    { emoji: "🦩", name: "Flamenco Rosa", phrase: "¡Hace equilibrio sobre una patita!" },
    { emoji: "🦚", name: "Pavo Real", phrase: "¡Abre su cola llena de colores!" },
    { emoji: "🦔", name: "Erizo Bolita", phrase: "¡Pequeñito y muy curioso!" },
    { emoji: "🐿️", name: "Ardilla Listilla", phrase: "¡Guarda bellotas en su árbol!" },
    { emoji: "🦌", name: "Ciervo Bosque", phrase: "¡Corre ligero por el bosque!" },
    { emoji: "🐺", name: "Lobito Luna", phrase: "¡Aúlla bajito a las estrellas!" },
    { emoji: "🦝", name: "Mapache Jugón", phrase: "¡Le encanta descubrir tesoros!" },
    { emoji: "🦙", name: "Llama Alegre", phrase: "¡Suave y siempre sonriendo!" },
    { emoji: "🐪", name: "Camello Dunas", phrase: "¡Viaja por la arena dorada!" },
  ],
  // Tomo 3 (201–300): Aventura Espacial
  [
    { emoji: "🚀", name: "Cohete Turbo", phrase: "¡Tres, dos, uno, despegue!" },
    { emoji: "🛸", name: "Nave Ovni", phrase: "¡Volando entre constelaciones!" },
    { emoji: "🪐", name: "Saturno Anillos", phrase: "¡Sus anillos giran como un hula hoop!" },
    { emoji: "🌍", name: "Planeta Tierra", phrase: "¡Nuestro precioso hogar azul!" },
    { emoji: "🌕", name: "Luna Llena", phrase: "¡Brilla enorme en la noche!" },
    { emoji: "🌙", name: "Media Luna", phrase: "¡Parece un tobogán en el cielo!" },
    { emoji: "⭐", name: "Estrella Guía", phrase: "¡Ilumina el camino de los astronautas!" },
    { emoji: "🌟", name: "Estrella Fugaz", phrase: "¡Pide un deseo mágico!" },
    { emoji: "☄️", name: "Cometa Luz", phrase: "¡Deja una cola luminosa!" },
    { emoji: "🌌", name: "Vía Láctea", phrase: "¡Millones de estrellas juntas!" },
    { emoji: "🧑‍🚀", name: "Capitán Espacial", phrase: "¡Explorando nuevos mundos!" },
    { emoji: "🤖", name: "Robot Cósmico", phrase: "¡Bip, bop! ¡Ayudante de la nave!" },
    { emoji: "👾", name: "Marcianito", phrase: "¡Un amigo simpático del espacio!" },
    { emoji: "🛰️", name: "Satélite", phrase: "¡Da vueltas saludando desde arriba!" },
    { emoji: "🔭", name: "Telescopio", phrase: "¡Mira qué cerca se ven los planetas!" },
    { emoji: "💫", name: "Órbita Feliz", phrase: "¡Girando y bailando sin gravedad!" },
    { emoji: "✨", name: "Polvo Estelar", phrase: "¡Chispas brillantes por todas partes!" },
    { emoji: "☀️", name: "Sol Dorado", phrase: "¡La estrella más grande y calentita!" },
    { emoji: "🌠", name: "Lluvia Estrellas", phrase: "¡Un espectáculo precioso en el cielo!" },
    { emoji: "🛸", name: "Flota Galáctica", phrase: "¡Misión espacial superada!" },
  ],
  // Tomo 4 (301–400): Dulces y Frutas
  [
    { emoji: "🍓", name: "Fresa Roja", phrase: "¡Dulce y fresquita para merendar!" },
    { emoji: "🍉", name: "Sandía Jugosa", phrase: "¡Qué rica en los días de sol!" },
    { emoji: "🍎", name: "Manzana Cruji", phrase: "¡Crujiente y llena de vitaminas!" },
    { emoji: "🍌", name: "Plátano Energía", phrase: "¡Te da fuerza para jugar mucho!" },
    { emoji: "🍇", name: "Racimo Uvas", phrase: "¡Bolitas moradas riquísimas!" },
    { emoji: "🍍", name: "Piña Tropical", phrase: "¡Con su corona verde de reina!" },
    { emoji: "🍒", name: "Cerezas Dobles", phrase: "¡Dos cerecitas inseparables!" },
    { emoji: "🍑", name: "Melocotón", phrase: "¡Suavecito como un peluche!" },
    { emoji: "🥝", name: "Kiwi Verde", phrase: "¡Verde brillante por dentro!" },
    { emoji: "🍊", name: "Naranja Zumo", phrase: "¡Sabor alegre de primavera!" },
    { emoji: "🍦", name: "Cucurucho", phrase: "¡Qué fresquito este helado!" },
    { emoji: "🍨", name: "Copa Helado", phrase: "¡Con sirope y bolitas de colores!" },
    { emoji: "🧁", name: "Magdalena", phrase: "¡Con crema rosa por encima!" },
    { emoji: "🎂", name: "Tarta Velas", phrase: "¡A soplar y pedir un deseo!" },
    { emoji: "🍩", name: "Donut Rosa", phrase: "¡Redondito con chispas dulces!" },
    { emoji: "🍪", name: "Galleta Choco", phrase: "¡Recién salida del horno!" },
    { emoji: "🍭", name: "Piruleta Espiral", phrase: "¡De todos los colores del arcoíris!" },
    { emoji: "🍬", name: "Caramelo", phrase: "¡Envuelto en papel brillante!" },
    { emoji: "🥞", name: "Tortitas Miel", phrase: "¡Desayuno de súper campeones!" },
    { emoji: "🍕", name: "Pizza Fiesta", phrase: "¡Porción gigante para celebrar!" },
  ],
  // Tomo 5 (401–500): Súper Vehículos
  [
    { emoji: "🚗", name: "Coche Rojo", phrase: "¡Pi, pi! ¡De paseo por la ciudad!" },
    { emoji: "🚙", name: "Todoterreno", phrase: "¡Sube montañas sin esfuerzo!" },
    { emoji: "🚕", name: "Taxi Amarillo", phrase: "¡Siempre listo para llevar amigos!" },
    { emoji: "🚌", name: "Autobús Cole", phrase: "¡Todos a bordo cantando!" },
    { emoji: "🚒", name: "Camión Bomberos", phrase: "¡Nino, nino! ¡Al rescate!" },
    { emoji: "🚑", name: "Ambulancia", phrase: "¡Ayudando siempre con cariño!" },
    { emoji: "🚓", name: "Coche Policía", phrase: "¡Cuidando el parque de juegos!" },
    { emoji: "🚜", name: "Tractor Granja", phrase: "¡Ruedas enormes por el campo!" },
    { emoji: "🚚", name: "Camión Carga", phrase: "¡Trae cajas llenas de juguetes!" },
    { emoji: "🏎️", name: "Fórmula Uno", phrase: "¡Zuuuuum! ¡Campeón del circuito!" },
    { emoji: "🚂", name: "Locomotora", phrase: "¡Chú, chú! ¡A todo vapor!" },
    { emoji: "🚄", name: "Tren Bala", phrase: "¡Veloz como un rayo por las vías!" },
    { emoji: "✈️", name: "Avión Alas", phrase: "¡Volando entre nubes de algodón!" },
    { emoji: "🚁", name: "Helicóptero", phrase: "¡Sus hélices giran sin parar!" },
    { emoji: "⛵", name: "Barco Vela", phrase: "¡El viento empuja sus velas!" },
    { emoji: "🚤", name: "Lancha Rápida", phrase: "¡Saltando sobre las olitas!" },
    { emoji: "🚢", name: "Gran Crucero", phrase: "¡Un barco gigante en el océano!" },
    { emoji: "🚲", name: "Bicicleta", phrase: "¡A pedalear por el parque!" },
    { emoji: "🛴", name: "Patinete", phrase: "¡Deslizando con mucho equilibrio!" },
    { emoji: "🎈", name: "Globo Viajero", phrase: "¡Subiendo suave por el cielo azul!" },
  ],
  // Tomo 6 (501–600): Naturaleza Viva
  [
    { emoji: "🌻", name: "Girasol Feliz", phrase: "¡Siempre sonriendo al sol!" },
    { emoji: "🌸", name: "Flor Cerezo", phrase: "¡Pétalos rosas bailando al viento!" },
    { emoji: "🌺", name: "Flor Tropical", phrase: "¡Colores alegres de verano!" },
    { emoji: "🌷", name: "Tulipán", phrase: "¡Crece alto en el jardín!" },
    { emoji: "🌳", name: "Árbol Gigante", phrase: "¡Da sombra fresquita en el parque!" },
    { emoji: "🌲", name: "Pino Bosque", phrase: "¡Verde todo el año!" },
    { emoji: "🌴", name: "Palmera Playa", phrase: "¡Se mece con la brisa del mar!" },
    { emoji: "🍀", name: "Trébol Suerte", phrase: "¡Cuatro hojitas de buena suerte!" },
    { emoji: "🍄", name: "Seta Mágica", phrase: "¡Casita de los duendes del bosque!" },
    { emoji: "🌈", name: "Arcoíris Doble", phrase: "¡Siete colores pintando el cielo!" },
    { emoji: "⛄", name: "Muñeco Feliz", phrase: "¡Con su nariz de zanahoria!" },
    { emoji: "❄️", name: "Estrella Nieve", phrase: "¡Cada copito es único y precioso!" },
    { emoji: "🏔️", name: "Montaña Alta", phrase: "¡Con nieve blanca en la cima!" },
    { emoji: "🌋", name: "Volcán Isla", phrase: "¡Una isla de aventuras increíbles!" },
    { emoji: "🏝️", name: "Isla Tesoro", phrase: "¡Arena dorada y agua cristalina!" },
    { emoji: "🦋", name: "Mariposa Azul", phrase: "¡Aletea suave de flor en flor!" },
    { emoji: "🐝", name: "Abeja Obrera", phrase: "¡Hace miel dulce cada mañana!" },
    { emoji: "🐞", name: "Mariquita Roja", phrase: "¡Con sus puntitos negros!" },
    { emoji: "🐌", name: "Caracol Jardín", phrase: "¡Despacito pero siempre llega!" },
    { emoji: "🌤️", name: "Sol y Nube", phrase: "¡Un día perfecto para jugar!" },
  ],
  // Tomo 7 (601–700): Música y Arte
  [
    { emoji: "🎵", name: "Nota Bailona", phrase: "¡La música alegra el corazón!" },
    { emoji: "🎶", name: "Melodía Feliz", phrase: "¡Una canción inventada por ti!" },
    { emoji: "🎸", name: "Guitarra Pop", phrase: "¡A dar un súper concierto!" },
    { emoji: "🎹", name: "Piano Teclas", phrase: "¡Do, re, mi, fa, sol, la, si!" },
    { emoji: "🥁", name: "Batería Ritmo", phrase: "¡Redoble de tambores!" },
    { emoji: "🎺", name: "Trompeta Oro", phrase: "¡Suena como una gran fiesta!" },
    { emoji: "🎻", name: "Violín Clásico", phrase: "¡Notas suaves y elegantes!" },
    { emoji: "🎷", name: "Saxofón Jazz", phrase: "¡Qué ritmo tan divertido!" },
    { emoji: "🎤", name: "Micrófono", phrase: "¡A cantar a todo volumen!" },
    { emoji: "🎧", name: "Auriculares", phrase: "¡Escuchando el eco musical!" },
    { emoji: "🎨", name: "Paleta Colores", phrase: "¡Mezcla colores y crea magia!" },
    { emoji: "🖍️", name: "Crayón Color", phrase: "¡Listo para pintar el mundo!" },
    { emoji: "🖌️", name: "Pincel Fino", phrase: "¡Trazos de auténtico artista!" },
    { emoji: "🧩", name: "Puzzle Mágico", phrase: "¡Todas las piezas en su sitio!" },
    { emoji: "🪁", name: "Cometa Viento", phrase: "¡Vuela muy alto en el parque!" },
    { emoji: "⚽", name: "Balón Gol", phrase: "¡Gooool! ¡Qué gran jugada!" },
    { emoji: "🏀", name: "Canasta", phrase: "¡Triple directo al aro!" },
    { emoji: "🎪", name: "Carpa Circo", phrase: "¡Aplausos para la gran función!" },
    { emoji: "🎭", name: "Teatro Risas", phrase: "¡Cuentos e historias divertidas!" },
    { emoji: "🎡", name: "Noria Gigante", phrase: "¡Desde arriba se ve todo el parque!" },
  ],
  // Tomo 8 (701–800): Reino de Cuentos
  [
    { emoji: "🦄", name: "Unicornio Luz", phrase: "¡Galopa sobre el arcoíris!" },
    { emoji: "🐉", name: "Dragón Verde", phrase: "¡Echa chispas de colores!" },
    { emoji: "🏰", name: "Castillo Nubes", phrase: "¡Un reino lleno de aventuras!" },
    { emoji: "👑", name: "Corona Dorada", phrase: "¡Brilla en la cabeza del campeón!" },
    { emoji: "🪄", name: "Varita Estelar", phrase: "¡Puf! ¡Magia por todas partes!" },
    { emoji: "🧙", name: "Mago Sabio", phrase: "¡Conoce mil trucos divertidos!" },
    { emoji: "🧚", name: "Hada Bosque", phrase: "¡Alitas brillantes como el sol!" },
    { emoji: "🧜", name: "Sirena Mar", phrase: "¡Canta canciones bajo las olas!" },
    { emoji: "🦸", name: "Súper Héroe", phrase: "¡Siempre listo para ayudar!" },
    { emoji: "🛡️", name: "Escudo Real", phrase: "¡Protege todas tus estrellas!" },
    { emoji: "⚔️", name: "Espada Luz", phrase: "¡De los caballeros valientes!" },
    { emoji: "🗝️", name: "Llave Mágica", phrase: "¡Abre cofres de cuentos!" },
    { emoji: "📖", name: "Cuento Dorado", phrase: "¡Érase una vez un gran campeón!" },
    { emoji: "🔮", name: "Bola Cristal", phrase: "¡Ve un futuro lleno de diversión!" },
    { emoji: "🧞", name: "Genio Lámpara", phrase: "¡Tres deseos de pura alegría!" },
    { emoji: "🦕", name: "Dino Cuento", phrase: "¡Un dinosaurio amigo de los reyes!" },
    { emoji: "🦖", name: "Rey Dino", phrase: "¡El guardián del valle mágico!" },
    { emoji: "🥚", name: "Huevo Dragón", phrase: "¡Sorpresa mágica en camino!" },
    { emoji: "💎", name: "Gema Reino", phrase: "¡El tesoro del castillo!" },
    { emoji: "🎆", name: "Fiesta Real", phrase: "¡Fuegos artificiales en el palacio!" },
  ],
  // Tomo 9 (801–900): Océano Profundo
  [
    { emoji: "🐳", name: "Ballena Gigante", phrase: "¡Lanza un chorrito de agua al cielo!" },
    { emoji: "🐋", name: "Ballena Azul", phrase: "¡Nada tranquila por el océano!" },
    { emoji: "🐬", name: "Delfín Saltarín", phrase: "¡Hace piruetas sobre las olas!" },
    { emoji: "🐠", name: "Pez Tropical", phrase: "¡Rayas amarillas y azules!" },
    { emoji: "🐟", name: "Pez Veloz", phrase: "¡Glu, glu, nadando en equipo!" },
    { emoji: "🐡", name: "Pez Globo", phrase: "¡Se infla como una pelotita!" },
    { emoji: "🦈", name: "Tiburón Amigo", phrase: "¡Un tiburón simpático y sonriente!" },
    { emoji: "🐙", name: "Pulpo Artista", phrase: "¡Pinta con sus ocho bracitos!" },
    { emoji: "🦑", name: "Calamar", phrase: "¡Nada rápido como un cohete marino!" },
    { emoji: "🦀", name: "Cangrejo Rojo", phrase: "¡Camina de ladito por la arena!" },
    { emoji: "🦞", name: "Langosta", phrase: "¡Exploradora del fondo del mar!" },
    { emoji: "🦐", name: "Gamba Saltarina", phrase: "¡Pequeñita y muy ágil!" },
    { emoji: "🐢", name: "Tortuga Marina", phrase: "¡Viaja por todos los mares!" },
    { emoji: "🪼", name: "Medusa Neón", phrase: "¡Baila flotando con su luz!" },
    { emoji: "🪸", name: "Coral Vivo", phrase: "¡Un jardín de colores bajo el agua!" },
    { emoji: "🐚", name: "Caracola Mar", phrase: "¡Si la escuchas oyes las olas!" },
    { emoji: "🦭", name: "Foca Aplauso", phrase: "¡Aplaude feliz con sus aletas!" },
    { emoji: "🐧", name: "Pingüino Buceo", phrase: "¡Nada rapidísimo bajo el hielo!" },
    { emoji: "⚓", name: "Ancla Capitán", phrase: "¡Parada en la bahía secreta!" },
    { emoji: "🌊", name: "Ola Gigante", phrase: "¡Surfeando con mucha alegría!" },
  ],
  // Tomo 10 (901–1000): Salón Legendario
  [
    { emoji: "🏆", name: "Trofeo Leyenda", phrase: "¡Solo para los mejores jugadores!" },
    { emoji: "🥇", name: "Oro Supremo", phrase: "¡Primer puesto en diversión!" },
    { emoji: "🏅", name: "Medalla Honor", phrase: "¡Premio al esfuerzo y la sonrisa!" },
    { emoji: "🎖️", name: "Insignia Estelar", phrase: "¡Un logro digno de aplausos!" },
    { emoji: "💎", name: "Diamante Puro", phrase: "¡Resplandece como mil soles!" },
    { emoji: "💠", name: "Cristal Mágico", phrase: "¡Brillo azul del salón real!" },
    { emoji: "⚡", name: "Rayo Maestro", phrase: "¡Energía imparable en cada reto!" },
    { emoji: "🔥", name: "Chispa Campeón", phrase: "¡Qué racha tan espectacular!" },
    { emoji: "🌟", name: "Estrella Suprema", phrase: "¡La más brillante de todas!" },
    { emoji: "💫", name: "Cometa Real", phrase: "¡Cruza todo el universo de juegos!" },
    { emoji: "🌈", name: "Puente Estelar", phrase: "¡Une todos los mundos mágicos!" },
    { emoji: "🚀", name: "Cohete Leyenda", phrase: "¡Llegando hasta el infinito!" },
    { emoji: "🦕", name: "Dino Dorado", phrase: "¡El dinosaurio más legendario!" },
    { emoji: "🦁", name: "León Dorado", phrase: "¡Valiente, listo y campeón!" },
    { emoji: "🦄", name: "Unicornio Real", phrase: "¡Guardián del salón de pegatinas!" },
    { emoji: "🐉", name: "Dragón Estelar", phrase: "¡Vuela entre galaxias brillantes!" },
    { emoji: "🦸", name: "Súper Dani", phrase: "¡El héroe de todos los juegos!" },
    { emoji: "🎉", name: "Gran Confeti", phrase: "¡Fiesta histórica en el parque!" },
    { emoji: "🌌", name: "Universo Dani", phrase: "¡Todo el universo lleno de estrellas!" },
    { emoji: "👑", name: "Gran Corona", phrase: "¡Campeón absoluto del gran álbum!" },
  ],
];

const EXTRA_900_STICKERS: StickerDef[] = Array.from({ length: 900 }, (_, i) => {
  const number = 101 + i;
  const volumeOffset = Math.floor(i / 100); // 0..8 (Tomos 2..10)
  const volumeNum = volumeOffset + 2; // 2..10
  const posInVolume = i % 100; // 0..99
  const editionIdx = Math.floor(posInVolume / 20); // 0..4 (5 páginas por tomo)
  const seedIdx = posInVolume % 20;

  const seeds = VOLUME_SEEDS[volumeOffset];
  const seed = seeds[seedIdx];
  const edition = EDITION_STYLES[editionIdx];

  const isVolumeFinal = number % 100 === 0;
  const isGrandFinal = number === TOTAL_STICKERS;

  const name = isGrandFinal
    ? "Súper Leyenda 1000"
    : isVolumeFinal
      ? `Corona Tomo ${volumeNum}`
      : `${seed.name}${edition.suffix}`;

  const phrase = isGrandFinal
    ? "¡Diez mil estrellas! ¡Has completado las mil pegatinas de súper campeón!"
    : isVolumeFinal
      ? `¡Increíble! ¡Has completado el tomo ${volumeNum} con ${number} pegatinas!`
      : `${seed.phrase} ${edition.phraseBoost}`;

  return {
    id: `vol${volumeNum}-s${number}`,
    number,
    starsRequired: number * STARS_PER_STICKER,
    emoji: isGrandFinal ? "👑" : isVolumeFinal ? "🏆" : seed.emoji,
    name,
    phrase,
    gradient: isGrandFinal
      ? "from-yellow-300 via-amber-300 to-fuchsia-300"
      : isVolumeFinal
        ? "from-yellow-200 via-amber-300 to-orange-200"
        : edition.gradient,
    borderColor: isGrandFinal
      ? "border-amber-600"
      : isVolumeFinal
        ? "border-amber-500"
        : edition.borderColor,
  };
});

export const STICKERS: StickerDef[] = [
  ...FIRST_100_STICKERS,
  ...EXTRA_900_STICKERS,
];

export function getUnlockedStickers(stars: number): StickerDef[] {
  const count = Math.min(STICKERS.length, Math.max(0, Math.floor(stars / STARS_PER_STICKER)));
  return STICKERS.slice(0, count);
}

export function getUnseenStickers(
  stars: number,
  seenStickerIds: string[]
): StickerDef[] {
  const count = Math.min(STICKERS.length, Math.max(0, Math.floor(stars / STARS_PER_STICKER)));
  if (count === 0) return [];
  const seen = new Set(seenStickerIds);
  const result: StickerDef[] = [];
  for (let i = 0; i < count; i++) {
    if (!seen.has(STICKERS[i].id)) {
      result.push(STICKERS[i]);
    }
  }
  return result;
}

export function getNextStickerInfo(stars: number): {
  nextSticker: StickerDef | null;
  currentStepStars: number;
  remaining: number;
} {
  const unlockedCount = Math.max(0, Math.floor(stars / STARS_PER_STICKER));
  if (unlockedCount >= STICKERS.length) {
    return { nextSticker: null, currentStepStars: STARS_PER_STICKER, remaining: 0 };
  }
  const nextSticker = STICKERS[unlockedCount];
  const prevThreshold = nextSticker.starsRequired - STARS_PER_STICKER;
  const currentStepStars = Math.max(0, stars - prevThreshold);
  const remaining = Math.max(0, nextSticker.starsRequired - stars);
  return { nextSticker, currentStepStars, remaining };
}
