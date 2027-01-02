export type CameraFilterId =
  | "normal"
  | "warm"
  | "comic"
  | "pastel"
  | "retro"
  | "bw";

export interface CameraFilterSpec {
  id: CameraFilterId;
  name: string;
  emoji: string;
  cssFilter: string;
  swatchClass: string;
}

export const CAMERA_FILTERS: CameraFilterSpec[] = [
  { id: "normal", name: "Normal", emoji: "✨", cssFilter: "none", swatchClass: "from-sky-300 to-blue-400" },
  { id: "warm", name: "Sol Dorado", emoji: "☀️", cssFilter: "saturate(1.35) contrast(1.06) sepia(0.18) brightness(1.05)", swatchClass: "from-amber-300 to-orange-500" },
  { id: "comic", name: "Cómic Pop", emoji: "🎨", cssFilter: "saturate(1.85) contrast(1.22) brightness(1.04)", swatchClass: "from-pink-400 to-fuchsia-600" },
  { id: "pastel", name: "Mágico", emoji: "🌈", cssFilter: "saturate(1.25) brightness(1.1) hue-rotate(-14deg)", swatchClass: "from-violet-300 to-pink-400" },
  { id: "retro", name: "Retro", emoji: "🎞️", cssFilter: "sepia(0.45) contrast(1.08) saturate(1.15)", swatchClass: "from-yellow-600 to-amber-700" },
  { id: "bw", name: "Cine", emoji: "🎬", cssFilter: "grayscale(1) contrast(1.22)", swatchClass: "from-slate-500 to-slate-800" },
];

export interface VinylStickerSpec {
  id: string;
  name: string;
  emoji: string;
}

export const VINYL_STICKERS: VinylStickerSpec[] = [
  { id: "star", name: "Estrella", emoji: "⭐" },
  { id: "heart", name: "Corazón", emoji: "❤️" },
  { id: "paw", name: "Huella Dino", emoji: "🐾" },
  { id: "rainbow", name: "Arcoíris", emoji: "🌈" },
  { id: "bolt", name: "Rayo Súper", emoji: "⚡" },
  { id: "rocket", name: "Cohete", emoji: "🚀" },
  { id: "crown", name: "Corona", emoji: "👑" },
  { id: "medal", name: "Campeón", emoji: "🏆" },
];

/** Convierte markup SVG a data URL seguro para <img> y canvas.drawImage */
export function svgToDataUrl(svgMarkup: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
}

export function loadSvgImage(svgMarkup: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = svgToDataUrl(svgMarkup);
  });
}

/* ============================================================================
 * 1. CRIATURAS ILUSTRADAS EN CAPAS PARA SAFARI EN CASA (SVG 200x200)
 * ========================================================================== */

export function getSafariCreatureSvg(creatureId: string): string {
  const wrap = (inner: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${inner}</svg>`;

  switch (creatureId) {
    case "dino-verde":
      return wrap(`
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4ADE80"/><stop offset="100%" stop-color="#15803D"/></linearGradient>
          <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#DCFCE7"/><stop offset="100%" stop-color="#86EFAC"/></linearGradient>
        </defs>
        <ellipse cx="102" cy="182" rx="58" ry="12" fill="rgba(15,23,42,0.28)"/>
        <path d="M22 135 Q48 148 72 122 L76 154 Q40 164 16 142 Z" fill="#16A34A" stroke="#14532D" stroke-width="4" stroke-linejoin="round"/>
        <ellipse cx="94" cy="126" rx="38" ry="34" fill="url(#g)" stroke="#14532D" stroke-width="4"/>
        <ellipse cx="104" cy="132" rx="22" ry="24" fill="url(#b)"/>
        <rect x="74" y="148" width="20" height="32" rx="9" fill="#16A34A" stroke="#14532D" stroke-width="4"/>
        <rect x="104" y="148" width="20" height="32" rx="9" fill="#16A34A" stroke="#14532D" stroke-width="4"/>
        <path d="M84 42 Q88 32 98 40 Q106 30 116 40" fill="none" stroke="#FACC15" stroke-width="8" stroke-linecap="round"/>
        <rect x="82" y="38" width="84" height="56" rx="24" fill="url(#g)" stroke="#14532D" stroke-width="4"/>
        <rect x="118" y="72" width="44" height="18" rx="8" fill="#15803D" stroke="#14532D" stroke-width="3.5"/>
        <polygon points="126,72 134,72 130,83" fill="#FFFFFF"/>
        <polygon points="139,72 147,72 143,83" fill="#FFFFFF"/>
        <polygon points="151,72 158,72 155,81" fill="#FFFFFF"/>
        <circle cx="116" cy="58" r="11" fill="#FFFFFF" stroke="#14532D" stroke-width="3"/>
        <circle cx="119" cy="58" r="5.5" fill="#0F172A"/>
        <circle cx="117" cy="55" r="2.5" fill="#FFFFFF"/>
        <ellipse cx="102" cy="70" rx="8" ry="5" fill="#FB7185" opacity="0.55"/>
        <circle cx="152" cy="54" r="3.5" fill="#14532D"/>
        <path d="M122 118 L142 126" stroke="#15803D" stroke-width="10" stroke-linecap="round"/>
        <circle cx="76" cy="112" r="7" fill="#15803D" opacity="0.55"/>
        <circle cx="88" cy="100" r="5.5" fill="#15803D" opacity="0.55"/>
      `);

    case "dino-cuello":
      return wrap(`
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#60A5FA"/><stop offset="100%" stop-color="#2563EB"/></linearGradient>
        </defs>
        <ellipse cx="96" cy="182" rx="62" ry="12" fill="rgba(15,23,42,0.28)"/>
        <path d="M44 138 Q16 144 14 160 Q36 164 56 150 Z" fill="#2563EB" stroke="#1E3A8A" stroke-width="4" stroke-linejoin="round"/>
        <ellipse cx="86" cy="136" rx="44" ry="30" fill="url(#g)" stroke="#1E3A8A" stroke-width="4"/>
        <rect x="54" y="152" width="20" height="28" rx="9" fill="#2563EB" stroke="#1E3A8A" stroke-width="4"/>
        <rect x="100" y="150" width="20" height="30" rx="9" fill="#2563EB" stroke="#1E3A8A" stroke-width="4"/>
        <path d="M112 126 Q126 74 134 46" fill="none" stroke="#1E3A8A" stroke-width="32" stroke-linecap="round"/>
        <path d="M112 126 Q126 74 134 46" fill="none" stroke="url(#g)" stroke-width="24" stroke-linecap="round"/>
        <ellipse cx="148" cy="46" rx="28" ry="20" fill="url(#g)" stroke="#1E3A8A" stroke-width="4"/>
        <circle cx="152" cy="42" r="8.5" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="2.5"/>
        <circle cx="154" cy="42" r="4.5" fill="#0F172A"/>
        <circle cx="152.5" cy="40" r="2" fill="#FFFFFF"/>
        <path d="M150 56 Q160 62 168 55" fill="none" stroke="#1E3A8A" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="72" cy="128" r="9" fill="#BFDBFE" opacity="0.75"/>
        <circle cx="96" cy="140" r="7" fill="#BFDBFE" opacity="0.75"/>
        <circle cx="122" cy="88" r="6" fill="#BFDBFE" opacity="0.75"/>
      `);

    case "leon":
      return wrap(`
        <defs>
          <radialGradient id="mane" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#B45309"/></radialGradient>
          <linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient>
        </defs>
        <ellipse cx="100" cy="182" rx="58" ry="12" fill="rgba(15,23,42,0.28)"/>
        <path d="M138 148 Q174 134 176 108" fill="none" stroke="#D97706" stroke-width="8" stroke-linecap="round"/>
        <circle cx="176" cy="104" r="11" fill="#92400E"/>
        <ellipse cx="100" cy="142" rx="40" ry="30" fill="url(#body)" stroke="#92400E" stroke-width="4"/>
        <rect x="70" y="156" width="18" height="24" rx="8" fill="#F59E0B" stroke="#92400E" stroke-width="3.5"/>
        <rect x="112" y="156" width="18" height="24" rx="8" fill="#F59E0B" stroke="#92400E" stroke-width="3.5"/>
        <g fill="url(#mane)" stroke="#78350F" stroke-width="3.5">
          <circle cx="100" cy="36" r="22"/><circle cx="136" cy="48" r="22"/><circle cx="152" cy="84" r="22"/>
          <circle cx="136" cy="118" r="22"/><circle cx="100" cy="128" r="22"/><circle cx="64" cy="118" r="22"/>
          <circle cx="48" cy="84" r="22"/><circle cx="64" cy="48" r="22"/>
        </g>
        <circle cx="100" cy="84" r="44" fill="url(#body)" stroke="#92400E" stroke-width="4"/>
        <circle cx="66" cy="52" r="13" fill="#FBBF24" stroke="#92400E" stroke-width="3.5"/>
        <circle cx="134" cy="52" r="13" fill="#FBBF24" stroke="#92400E" stroke-width="3.5"/>
        <circle cx="83" cy="78" r="8.5" fill="#FFFFFF"/><circle cx="84.5" cy="78" r="5" fill="#0F172A"/><circle cx="82.5" cy="76" r="2" fill="#FFFFFF"/>
        <circle cx="117" cy="78" r="8.5" fill="#FFFFFF"/><circle cx="118.5" cy="78" r="5" fill="#0F172A"/><circle cx="116.5" cy="76" r="2" fill="#FFFFFF"/>
        <ellipse cx="100" cy="96" rx="18" ry="13" fill="#FEF3C7"/>
        <polygon points="92,90 108,90 100,100" fill="#78350F"/>
        <path d="M90 104 Q100 112 110 104" fill="none" stroke="#78350F" stroke-width="3.5" stroke-linecap="round"/>
      `);

    case "elefante":
      return wrap(`
        <defs><linearGradient id="el" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#93C5FD"/><stop offset="100%" stop-color="#60A5FA"/></linearGradient></defs>
        <ellipse cx="100" cy="182" rx="64" ry="12" fill="rgba(15,23,42,0.26)"/>
        <ellipse cx="46" cy="86" rx="34" ry="42" fill="#60A5FA" stroke="#1E40AF" stroke-width="4"/>
        <ellipse cx="48" cy="88" rx="22" ry="28" fill="#FBCFE8"/>
        <ellipse cx="154" cy="86" rx="34" ry="42" fill="#60A5FA" stroke="#1E40AF" stroke-width="4"/>
        <ellipse cx="152" cy="88" rx="22" ry="28" fill="#FBCFE8"/>
        <ellipse cx="100" cy="138" rx="44" ry="34" fill="url(#el)" stroke="#1E40AF" stroke-width="4"/>
        <rect x="64" y="154" width="22" height="26" rx="9" fill="#60A5FA" stroke="#1E40AF" stroke-width="4"/>
        <rect x="114" y="154" width="22" height="26" rx="9" fill="#60A5FA" stroke="#1E40AF" stroke-width="4"/>
        <circle cx="100" cy="84" r="44" fill="url(#el)" stroke="#1E40AF" stroke-width="4"/>
        <path d="M100 94 Q100 134 128 134 Q142 134 140 120" fill="none" stroke="#1E40AF" stroke-width="22" stroke-linecap="round"/>
        <path d="M100 94 Q100 134 128 134 Q142 134 140 120" fill="none" stroke="#93C5FD" stroke-width="15" stroke-linecap="round"/>
        <circle cx="82" cy="76" r="8.5" fill="#FFFFFF"/><circle cx="83" cy="76" r="5" fill="#0F172A"/><circle cx="81" cy="74" r="2" fill="#FFFFFF"/>
        <circle cx="118" cy="76" r="8.5" fill="#FFFFFF"/><circle cx="119" cy="76" r="5" fill="#0F172A"/><circle cx="117" cy="74" r="2" fill="#FFFFFF"/>
        <ellipse cx="70" cy="92" rx="8" ry="5" fill="#F472B6" opacity="0.5"/>
        <ellipse cx="130" cy="92" rx="8" ry="5" fill="#F472B6" opacity="0.5"/>
      `);

    case "cohete":
      return wrap(`
        <defs>
          <linearGradient id="rk" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#CBD5E1"/></linearGradient>
          <linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#EF4444"/></linearGradient>
        </defs>
        <path d="M80 144 Q100 198 120 144 Z" fill="url(#fl)" stroke="#EA580C" stroke-width="3"/>
        <path d="M64 118 L34 152 L68 144 Z" fill="#EF4444" stroke="#991B1B" stroke-width="4" stroke-linejoin="round"/>
        <path d="M136 118 L166 152 L132 144 Z" fill="#EF4444" stroke="#991B1B" stroke-width="4" stroke-linejoin="round"/>
        <path d="M100 18 C134 52 142 104 134 146 H66 C58 104 66 52 100 18 Z" fill="url(#rk)" stroke="#334155" stroke-width="4.5"/>
        <path d="M78 44 Q100 16 122 44 Z" fill="#EF4444"/>
        <circle cx="100" cy="88" r="24" fill="#38BDF8" stroke="#1E3A8A" stroke-width="6"/>
        <path d="M88 78 Q94 70 105 74" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
        <rect x="74" y="138" width="52" height="12" rx="6" fill="#475569"/>
      `);

    case "panda":
      return wrap(`
        <ellipse cx="100" cy="182" rx="56" ry="12" fill="rgba(15,23,42,0.26)"/>
        <circle cx="62" cy="46" r="18" fill="#1E293B"/><circle cx="138" cy="46" r="18" fill="#1E293B"/>
        <ellipse cx="100" cy="142" rx="44" ry="34" fill="#FFFFFF" stroke="#1E293B" stroke-width="4.5"/>
        <ellipse cx="64" cy="134" rx="16" ry="22" fill="#1E293B" transform="rotate(20 64 134)"/>
        <ellipse cx="136" cy="134" rx="16" ry="22" fill="#1E293B" transform="rotate(-20 136 134)"/>
        <ellipse cx="76" cy="170" rx="16" ry="12" fill="#1E293B"/><ellipse cx="124" cy="170" rx="16" ry="12" fill="#1E293B"/>
        <circle cx="100" cy="84" r="46" fill="#FFFFFF" stroke="#1E293B" stroke-width="4.5"/>
        <ellipse cx="80" cy="82" rx="15" ry="18" fill="#1E293B" transform="rotate(-14 80 82)"/>
        <ellipse cx="120" cy="82" rx="15" ry="18" fill="#1E293B" transform="rotate(14 120 82)"/>
        <circle cx="82" cy="79" r="5" fill="#FFFFFF"/><circle cx="83" cy="79" r="2.5" fill="#0F172A"/>
        <circle cx="118" cy="79" r="5" fill="#FFFFFF"/><circle cx="119" cy="79" r="2.5" fill="#0F172A"/>
        <ellipse cx="100" cy="96" rx="9" ry="6" fill="#1E293B"/>
        <path d="M90 105 Q100 114 110 105" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round"/>
        <ellipse cx="68" cy="98" rx="8" ry="5" fill="#FB7185" opacity="0.55"/>
        <ellipse cx="132" cy="98" rx="8" ry="5" fill="#FB7185" opacity="0.55"/>
      `);

    case "pulpo":
      return wrap(`
        <defs><linearGradient id="oc" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F472B6"/><stop offset="100%" stop-color="#9333EA"/></linearGradient></defs>
        <ellipse cx="100" cy="184" rx="60" ry="10" fill="rgba(15,23,42,0.22)"/>
        <g fill="none" stroke="#9333EA" stroke-width="18" stroke-linecap="round">
          <path d="M62 126 Q34 148 32 172"/><path d="M80 132 Q66 162 56 178"/>
          <path d="M120 132 Q134 162 144 178"/><path d="M138 126 Q166 148 168 172"/>
        </g>
        <g fill="none" stroke="#F472B6" stroke-width="10" stroke-linecap="round">
          <path d="M62 126 Q34 148 32 172"/><path d="M80 132 Q66 162 56 178"/>
          <path d="M120 132 Q134 162 144 178"/><path d="M138 126 Q166 148 168 172"/>
        </g>
        <circle cx="100" cy="84" r="52" fill="url(#oc)" stroke="#581C87" stroke-width="4.5"/>
        <ellipse cx="82" cy="54" rx="14" ry="8" fill="#FFFFFF" opacity="0.3" transform="rotate(-20 82 54)"/>
        <circle cx="80" cy="88" r="12" fill="#FFFFFF" stroke="#581C87" stroke-width="3"/><circle cx="82" cy="88" r="6" fill="#0F172A"/><circle cx="80" cy="85" r="2.5" fill="#FFFFFF"/>
        <circle cx="120" cy="88" r="12" fill="#FFFFFF" stroke="#581C87" stroke-width="3"/><circle cx="122" cy="88" r="6" fill="#0F172A"/><circle cx="120" cy="85" r="2.5" fill="#FFFFFF"/>
        <path d="M88 110 Q100 120 112 110" fill="none" stroke="#581C87" stroke-width="4" stroke-linecap="round"/>
      `);

    case "unicornio":
      return wrap(`
        <defs>
          <linearGradient id="horn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FEF08A"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient>
        </defs>
        <ellipse cx="100" cy="182" rx="56" ry="12" fill="rgba(15,23,42,0.24)"/>
        <path d="M56 72 Q26 98 44 134" fill="none" stroke="#F472B6" stroke-width="18" stroke-linecap="round"/>
        <path d="M62 84 Q36 108 52 140" fill="none" stroke="#38BDF8" stroke-width="14" stroke-linecap="round"/>
        <path d="M68 96 Q48 118 62 144" fill="none" stroke="#FACC15" stroke-width="12" stroke-linecap="round"/>
        <ellipse cx="96" cy="144" rx="40" ry="28" fill="#FFFFFF" stroke="#9333EA" stroke-width="4"/>
        <rect x="68" y="156" width="16" height="24" rx="7" fill="#FFFFFF" stroke="#9333EA" stroke-width="3.5"/>
        <rect x="112" y="156" width="16" height="24" rx="7" fill="#FFFFFF" stroke="#9333EA" stroke-width="3.5"/>
        <polygon points="94,14 114,56 84,56" fill="url(#horn)" stroke="#B45309" stroke-width="3.5" stroke-linejoin="round"/>
        <ellipse cx="110" cy="84" rx="44" ry="38" fill="#FFFFFF" stroke="#9333EA" stroke-width="4"/>
        <ellipse cx="140" cy="96" rx="22" ry="16" fill="#FCE7F3" stroke="#9333EA" stroke-width="3.5"/>
        <circle cx="104" cy="78" r="9.5" fill="#7C3AED"/><circle cx="105" cy="77" r="5" fill="#0F172A"/><circle cx="102" cy="74" r="3" fill="#FFFFFF"/>
        <path d="M132 102 Q142 108 150 101" fill="none" stroke="#9333EA" stroke-width="3.5" stroke-linecap="round"/>
        <text x="158" y="46" font-size="28">✨</text>
      `);

    default: {
      // Para el resto de criaturas: medallón ilustrado 3D brillante con sombra realista
      const emojiMap: Record<string, { emoji: string; c1: string; c2: string }> = {
        mono: { emoji: "🐵", c1: "#FDE68A", c2: "#F59E0B" },
        tigre: { emoji: "🐯", c1: "#FED7AA", c2: "#F97316" },
        rana: { emoji: "🐸", c1: "#BBF7D0", c2: "#22C55E" },
        delfin: { emoji: "🐬", c1: "#BAE6FD", c2: "#0284C7" },
        mariposa: { emoji: "🦋", c1: "#E9D5FF", c2: "#A855F7" },
        perro: { emoji: "🐶", c1: "#FEF08A", c2: "#EAB308" },
        gato: { emoji: "🐱", c1: "#FBCFE8", c2: "#EC4899" },
        tortuga: { emoji: "🐢", c1: "#A7F3D0", c2: "#10B981" },
        zorro: { emoji: "🦊", c1: "#FFEDD5", c2: "#EA580C" },
        dragon: { emoji: "🐉", c1: "#D9F99D", c2: "#16A34A" },
        ovni: { emoji: "🛸", c1: "#C7D2FE", c2: "#4F46E5" },
        pinguino: { emoji: "🐧", c1: "#E0F2FE", c2: "#0EA5E9" },
      };
      const spec = emojiMap[creatureId] ?? { emoji: "🦁", c1: "#FEF08A", c2: "#F59E0B" };
      return wrap(`
        <defs>
          <radialGradient id="bg" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="${spec.c1}"/><stop offset="100%" stop-color="${spec.c2}"/></radialGradient>
        </defs>
        <ellipse cx="100" cy="182" rx="54" ry="11" fill="rgba(15,23,42,0.28)"/>
        <circle cx="100" cy="96" r="76" fill="url(#bg)" stroke="#FFFFFF" stroke-width="10"/>
        <ellipse cx="76" cy="52" rx="28" ry="12" fill="#FFFFFF" opacity="0.4" transform="rotate(-22 76 52)"/>
        <text x="100" y="122" text-anchor="middle" font-size="94">${spec.emoji}</text>
      `);
    }
  }
}

/* ============================================================================
 * 2. DISFRACES / ACCESORIOS ILUSTRADOS DE ALTA CALIDAD PARA FOTOMATÓN (240x180)
 * ========================================================================== */

export function getPhotoPropSvg(propId: string): string {
  const wrap = (inner: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180">${inner}</svg>`;

  switch (propId) {
    case "corona":
      return wrap(`
        <defs>
          <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FEF08A"/><stop offset="50%" stop-color="#FACC15"/><stop offset="100%" stop-color="#D97706"/></linearGradient>
        </defs>
        <path d="M30 132 L22 52 L76 92 L120 26 L164 92 L218 52 L210 132 Z" fill="url(#gold)" stroke="#92400E" stroke-width="6" stroke-linejoin="round"/>
        <rect x="28" y="126" width="184" height="28" rx="12" fill="#F59E0B" stroke="#92400E" stroke-width="6"/>
        <circle cx="120" cy="24" r="11" fill="#FEF08A" stroke="#92400E" stroke-width="4"/>
        <circle cx="22" cy="50" r="9" fill="#FEF08A" stroke="#92400E" stroke-width="4"/>
        <circle cx="218" cy="50" r="9" fill="#FEF08A" stroke="#92400E" stroke-width="4"/>
        <ellipse cx="120" cy="100" rx="16" ry="18" fill="#EF4444" stroke="#FFFFFF" stroke-width="4"/>
        <circle cx="72" cy="108" r="11" fill="#38BDF8" stroke="#FFFFFF" stroke-width="3.5"/>
        <circle cx="168" cy="108" r="11" fill="#22C55E" stroke="#FFFFFF" stroke-width="3.5"/>
      `);

    case "gafas":
      return wrap(`
        <defs>
          <linearGradient id="lens" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38BDF8"/><stop offset="50%" stop-color="#6366F1"/><stop offset="100%" stop-color="#1E1B4B"/></linearGradient>
        </defs>
        <polygon points="62,24 76,58 112,62 84,86 92,122 62,104 32,122 40,86 12,62 48,58" fill="#FACC15" stroke="#EA580C" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="178,24 192,58 228,62 200,86 208,122 178,104 148,122 156,86 128,62 164,58" fill="#FACC15" stroke="#EA580C" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="62,38 72,62 98,65 78,82 84,108 62,95 40,108 46,82 26,65 52,62" fill="url(#lens)"/>
        <polygon points="178,38 188,62 214,65 194,82 200,108 178,95 156,108 162,82 142,65 168,62" fill="url(#lens)"/>
        <path d="M98 76 Q120 66 142 76" fill="none" stroke="#EA580C" stroke-width="9" stroke-linecap="round"/>
        <line x1="48" y1="68" x2="64" y2="54" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
        <line x1="164" y1="68" x2="180" y2="54" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
      `);

    case "sombrero":
      return wrap(`
        <defs>
          <linearGradient id="wiz" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6366F1"/><stop offset="100%" stop-color="#312E81"/></linearGradient>
        </defs>
        <ellipse cx="120" cy="144" rx="108" ry="22" fill="#312E81" stroke="#1E1B4B" stroke-width="5"/>
        <path d="M56 140 L114 16 Q126 10 138 26 L184 140 Z" fill="url(#wiz)" stroke="#1E1B4B" stroke-width="5" stroke-linejoin="round"/>
        <path d="M62 126 Q120 144 178 126 L182 140 Q120 158 58 140 Z" fill="#FACC15" stroke="#B45309" stroke-width="3"/>
        <text x="108" y="88" font-size="34">⭐</text>
        <text x="136" y="112" font-size="22">✨</text>
      `);

    case "conejo":
      return wrap(`
        <ellipse cx="78" cy="84" rx="28" ry="72" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="6" transform="rotate(-14 78 84)"/>
        <ellipse cx="78" cy="88" rx="15" ry="50" fill="#F9A8D4" transform="rotate(-14 78 88)"/>
        <ellipse cx="162" cy="84" rx="28" ry="72" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="6" transform="rotate(14 162 84)"/>
        <ellipse cx="162" cy="88" rx="15" ry="50" fill="#F9A8D4" transform="rotate(14 162 88)"/>
        <path d="M54 148 Q120 124 186 148" fill="none" stroke="#F472B6" stroke-width="14" stroke-linecap="round"/>
      `);

    case "pirata":
      return wrap(`
        <path d="M16 138 Q120 96 224 138 Q196 34 120 34 Q44 34 16 138 Z" fill="#1E293B" stroke="#0F172A" stroke-width="6" stroke-linejoin="round"/>
        <path d="M24 134 Q120 100 216 134" fill="none" stroke="#FACC15" stroke-width="8" stroke-linecap="round"/>
        <circle cx="120" cy="84" r="24" fill="#FFFFFF"/>
        <circle cx="111" cy="80" r="5.5" fill="#0F172A"/><circle cx="129" cy="80" r="5.5" fill="#0F172A"/>
        <rect x="111" y="96" width="18" height="8" rx="3" fill="#0F172A"/>
        <path d="M182 54 Q212 22 224 44 Q208 66 184 74 Z" fill="#EF4444" stroke="#991B1B" stroke-width="4"/>
      `);

    case "astronauta":
      return wrap(`
        <defs>
          <radialGradient id="vis" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.6"/><stop offset="100%" stop-color="#38BDF8" stop-opacity="0.25"/></radialGradient>
        </defs>
        <path d="M36 164 C24 114 42 24 120 24 C198 24 216 114 204 164 Z" fill="none" stroke="#FFFFFF" stroke-width="20"/>
        <path d="M36 164 C24 114 42 24 120 24 C198 24 216 114 204 164 Z" fill="url(#vis)" stroke="#94A3B8" stroke-width="5"/>
        <path d="M68 58 Q96 36 142 48" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity="0.85"/>
        <rect x="16" y="88" width="22" height="44" rx="10" fill="#EF4444" stroke="#FFFFFF" stroke-width="4"/>
        <rect x="202" y="88" width="22" height="44" rx="10" fill="#EF4444" stroke="#FFFFFF" stroke-width="4"/>
        <rect x="52" y="152" width="136" height="20" rx="10" fill="#3B82F6" stroke="#FFFFFF" stroke-width="4"/>
      `);

    case "dino":
      return getSafariCreatureSvg("dino-verde");

    case "bigote":
      return wrap(`
        <path d="M120 82 C96 42 36 52 24 98 C46 118 86 110 120 96 C154 110 194 118 216 98 C204 52 144 42 120 82 Z" fill="#451A03" stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round"/>
        <path d="M62 82 Q90 70 112 86" fill="none" stroke="#92400E" stroke-width="5" stroke-linecap="round" opacity="0.6"/>
        <path d="M178 82 Q150 70 128 86" fill="none" stroke="#92400E" stroke-width="5" stroke-linecap="round" opacity="0.6"/>
      `);

    case "estrella":
      return wrap(`
        <defs><linearGradient id="hero" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#EF4444"/><stop offset="50%" stop-color="#F97316"/><stop offset="100%" stop-color="#EF4444"/></linearGradient></defs>
        <path d="M22 84 C36 42 84 44 120 66 C156 44 204 42 218 84 C206 130 156 136 120 110 C84 136 34 130 22 84 Z" fill="url(#hero)" stroke="#FEF08A" stroke-width="6"/>
        <ellipse cx="76" cy="86" rx="26" ry="18" fill="#FFFFFF" stroke="#991B1B" stroke-width="4"/>
        <ellipse cx="164" cy="86" rx="26" ry="18" fill="#FFFFFF" stroke="#991B1B" stroke-width="4"/>
      `);

    default:
      return wrap(`
        <path d="M36 140 A84 84 0 0 1 204 140" fill="none" stroke="#EF4444" stroke-width="14" stroke-linecap="round"/>
        <path d="M50 140 A70 70 0 0 1 190 140" fill="none" stroke="#FACC15" stroke-width="14" stroke-linecap="round"/>
        <path d="M64 140 A56 56 0 0 1 176 140" fill="none" stroke="#22C55E" stroke-width="14" stroke-linecap="round"/>
        <path d="M78 140 A42 42 0 0 1 162 140" fill="none" stroke="#38BDF8" stroke-width="14" stroke-linecap="round"/>
        <circle cx="42" cy="144" r="24" fill="#FFFFFF" stroke="#BAE6FD" stroke-width="4"/>
        <circle cx="198" cy="144" r="24" fill="#FFFFFF" stroke="#BAE6FD" stroke-width="4"/>
      `);
  }
}

/* ============================================================================
 * 3. MARCOS DE ESTUDIO ILUSTRADOS A PANTALLA COMPLETA (SVG 800x600)
 * ========================================================================== */

export function getPhotoFrameSvg(frameId: string): string {
  const wrap = (inner: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="none">${inner}</svg>`;

  switch (frameId) {
    case "dinos":
      return wrap(`
        <rect x="10" y="10" width="780" height="580" rx="28" fill="none" stroke="#15803D" stroke-width="24"/>
        <rect x="22" y="22" width="756" height="556" rx="20" fill="none" stroke="#86EFAC" stroke-width="6" stroke-dasharray="18 12"/>
        <g fill="#22C55E" stroke="#14532D" stroke-width="4">
          <ellipse cx="42" cy="54" rx="52" ry="22" transform="rotate(28 42 54)"/>
          <ellipse cx="96" cy="24" rx="46" ry="18" transform="rotate(10 96 24)"/>
          <ellipse cx="758" cy="54" rx="52" ry="22" transform="rotate(-28 758 54)"/>
          <ellipse cx="704" cy="24" rx="46" ry="18" transform="rotate(-10 704 24)"/>
          <ellipse cx="46" cy="552" rx="56" ry="24" transform="rotate(-22 46 552)"/>
          <ellipse cx="754" cy="552" rx="56" ry="24" transform="rotate(22 754 552)"/>
        </g>
        <rect x="245" y="540" width="310" height="44" rx="22" fill="#FACC15" stroke="#14532D" stroke-width="5"/>
        <text x="400" y="570" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="24" fill="#14532D">🦕 DINO PARQUE DE DANI 🦖</text>
      `);

    case "espacio":
      return wrap(`
        <defs><linearGradient id="sp" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#312E81"/><stop offset="100%" stop-color="#1E1B4B"/></linearGradient></defs>
        <path d="M0 0 H800 V600 H0 Z M44 42 V528 H756 V42 Z" fill="url(#sp)" fill-rule="evenodd"/>
        <rect x="40" y="38" width="720" height="494" rx="26" fill="none" stroke="#38BDF8" stroke-width="8"/>
        <circle cx="80" cy="564" r="14" fill="#22C55E" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="122" cy="564" r="14" fill="#FACC15" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="164" cy="564" r="14" fill="#EF4444" stroke="#FFFFFF" stroke-width="3"/>
        <text x="420" y="574" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="26" fill="#E0F2FE">🚀 CAPITÁN DANI · NAVE ESPACIAL 🪐</text>
        <text x="26" y="34" font-size="26">⭐</text><text x="748" y="34" font-size="26">🌙</text>
      `);

    case "rey":
      return wrap(`
        <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FEF08A"/><stop offset="50%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#B45309"/></linearGradient></defs>
        <rect x="12" y="12" width="776" height="576" rx="30" fill="none" stroke="url(#rg)" stroke-width="28"/>
        <rect x="28" y="28" width="744" height="544" rx="22" fill="none" stroke="#FFFFFF" stroke-width="4"/>
        <circle cx="34" cy="34" r="14" fill="#EF4444" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="766" cy="34" r="14" fill="#EF4444" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="34" cy="566" r="14" fill="#38BDF8" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="766" cy="566" r="14" fill="#38BDF8" stroke="#FFFFFF" stroke-width="3"/>
        <rect x="255" y="542" width="290" height="44" rx="22" fill="#991B1B" stroke="#FEF08A" stroke-width="4"/>
        <text x="400" y="572" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="24" fill="#FEF08A">👑 REY DANI 👑</text>
      `);

    case "oceano":
      return wrap(`
        <rect x="10" y="10" width="780" height="580" rx="28" fill="none" stroke="#0284C7" stroke-width="24"/>
        <rect x="22" y="22" width="756" height="556" rx="20" fill="none" stroke="#7DD3FC" stroke-width="5"/>
        <circle cx="66" cy="480" r="18" fill="rgba(224,242,254,0.55)" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="94" cy="430" r="12" fill="rgba(224,242,254,0.55)" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="732" cy="470" r="20" fill="rgba(224,242,254,0.55)" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="700" cy="416" r="12" fill="rgba(224,242,254,0.55)" stroke="#FFFFFF" stroke-width="3"/>
        <rect x="235" y="542" width="330" height="44" rx="22" fill="#FACC15" stroke="#0369A1" stroke-width="5"/>
        <text x="400" y="572" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="24" fill="#0C4A6E">🐠 SUBMARINO DE DANI 🐳</text>
      `);

    case "fiesta":
      return wrap(`
        <rect x="10" y="10" width="780" height="580" rx="28" fill="none" stroke="#EC4899" stroke-width="22"/>
        <g stroke="#FFFFFF" stroke-width="3">
          <polygon points="30,18 96,18 63,76" fill="#EF4444"/>
          <polygon points="104,18 170,18 137,76" fill="#FACC15"/>
          <polygon points="178,18 244,18 211,76" fill="#22C55E"/>
          <polygon points="556,18 622,18 589,76" fill="#38BDF8"/>
          <polygon points="630,18 696,18 663,76" fill="#A855F7"/>
          <polygon points="704,18 770,18 737,76" fill="#F97316"/>
        </g>
        <rect x="245" y="542" width="310" height="44" rx="22" fill="#FFFFFF" stroke="#EC4899" stroke-width="5"/>
        <text x="400" y="572" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="24" fill="#BE185D">🎉 ¡FIESTA DE DANI! 🎈</text>
      `);

    case "selva":
      return wrap(`
        <rect x="10" y="10" width="780" height="580" rx="28" fill="none" stroke="#D97706" stroke-width="24"/>
        <rect x="22" y="22" width="756" height="556" rx="20" fill="none" stroke="#FEF08A" stroke-width="6" stroke-dasharray="14 14"/>
        <rect x="240" y="542" width="320" height="44" rx="22" fill="#16A34A" stroke="#FEF08A" stroke-width="4"/>
        <text x="400" y="572" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="24" fill="#FFFFFF">🦁 EXPLORADOR DANI 🌴</text>
      `);

    case "corazones":
      return wrap(`
        <path d="M0 0 H800 V600 H0 Z M34 32 V506 H766 V32 Z" fill="#FFFFFF" fill-rule="evenodd"/>
        <rect x="34" y="32" width="732" height="474" fill="none" stroke="#FB7185" stroke-width="6"/>
        <text x="400" y="566" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="30" fill="#E11D48">❤️ DANI · POLAROID ⭐</text>
        <text x="64" y="564" font-size="30">💖</text><text x="706" y="564" font-size="30">💖</text>
      `);

    default:
      // Arcoíris Polaroid Súper Dani
      return wrap(`
        <defs>
          <linearGradient id="rb" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#EF4444"/><stop offset="25%" stop-color="#FACC15"/>
            <stop offset="50%" stop-color="#22C55E"/><stop offset="75%" stop-color="#38BDF8"/>
            <stop offset="100%" stop-color="#A855F7"/>
          </linearGradient>
        </defs>
        <path d="M0 0 H800 V600 H0 Z M30 28 V514 H770 V28 Z" fill="#FFFFFF" fill-rule="evenodd"/>
        <rect x="26" y="24" width="748" height="494" rx="14" fill="none" stroke="url(#rb)" stroke-width="10"/>
        <text x="400" y="568" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="29" fill="#4F46E5">🌈 ¡SÚPER DANI! ⭐</text>
      `);
  }
}

/* ============================================================================
 * 4. PEGATINAS TIPO VINILO CON BORDE BLANCO TROQUELADO (120x120)
 * ========================================================================== */

export function getVinylStickerSvg(stickerId: string): string {
  const found = VINYL_STICKERS.find((s) => s.id === stickerId) ?? VINYL_STICKERS[0];
  const colorMap: Record<string, [string, string]> = {
    star: ["#FEF08A", "#F59E0B"],
    heart: ["#FDA4AF", "#E11D48"],
    paw: ["#BBF7D0", "#16A34A"],
    rainbow: ["#FBCFE8", "#8B5CF6"],
    bolt: ["#FDE047", "#EA580C"],
    rocket: ["#BAE6FD", "#2563EB"],
    crown: ["#FDE68A", "#D97706"],
    medal: ["#FDE047", "#CA8A04"],
  };
  const [c1, c2] = colorMap[found.id] ?? ["#FEF08A", "#F59E0B"];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs><linearGradient id="st" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
    <circle cx="60" cy="60" r="52" fill="#FFFFFF"/>
    <circle cx="60" cy="60" r="44" fill="url(#st)"/>
    <ellipse cx="46" cy="36" rx="18" ry="8" fill="#FFFFFF" opacity="0.4" transform="rotate(-24 46 36)"/>
    <text x="60" y="76" text-anchor="middle" font-size="48">${found.emoji}</text>
  </svg>`;
}
