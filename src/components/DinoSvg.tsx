"use client";

export type DinoKind =
  | "trex"
  | "triceratops"
  | "brachiosaurus"
  | "stegosaurus"
  | "pterodactyl"
  | "ankylosaurus";

interface DinoSvgProps {
  kind: DinoKind;
  className?: string;
}

export function DinoSvg({ kind, className = "w-20 h-20" }: DinoSvgProps) {
  switch (kind) {
    case "trex":
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          {/* T-Rex verde alegre */}
          <path d="M18 82 Q34 86 46 74 L48 92 Q28 96 14 86 Z" fill="#16A34A" />
          <ellipse cx="58" cy="72" rx="22" ry="20" fill="#22C55E" />
          <ellipse cx="64" cy="76" rx="12" ry="13" fill="#BBF7D0" />
          <rect x="48" y="84" width="11" height="20" rx="5" fill="#16A34A" />
          <rect x="64" y="84" width="11" height="20" rx="5" fill="#16A34A" />
          {/* Cabeza grande */}
          <rect x="52" y="24" width="48" height="32" rx="14" fill="#22C55E" />
          <rect x="74" y="44" width="22" height="10" rx="4" fill="#16A34A" />
          {/* Dientecitos */}
          <polygon points="78,44 82,44 80,50" fill="#FFFFFF" />
          <polygon points="86,44 90,44 88,50" fill="#FFFFFF" />
          {/* Ojo */}
          <circle cx="72" cy="35" r="5" fill="#FFFFFF" />
          <circle cx="73.5" cy="35" r="2.6" fill="#0F172A" />
          {/* Bracito corto */}
          <path d="M74 68 L86 73" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" />
          {/* Manchas */}
          <circle cx="48" cy="64" r="4" fill="#15803D" />
          <circle cx="56" cy="56" r="3.5" fill="#15803D" />
        </svg>
      );
    case "triceratops":
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          {/* Triceratops naranja */}
          <ellipse cx="52" cy="74" rx="28" ry="19" fill="#F97316" />
          <rect x="32" y="84" width="11" height="20" rx="5" fill="#EA580C" />
          <rect x="62" y="84" width="11" height="20" rx="5" fill="#EA580C" />
          {/* Cola */}
          <path d="M26 76 Q14 78 10 86 Q20 88 30 82 Z" fill="#EA580C" />
          {/* Volante / cresta */}
          <circle cx="74" cy="54" r="22" fill="#FB923C" stroke="#EA580C" strokeWidth="4" />
          {/* Cabeza */}
          <ellipse cx="86" cy="60" rx="18" ry="14" fill="#F97316" />
          {/* 3 cuernos */}
          <polygon points="84,46 98,32 92,50" fill="#FEF3C7" />
          <polygon points="75,44 86,30 82,48" fill="#FEF3C7" />
          <polygon points="99,55 110,48 102,60" fill="#FEF3C7" />
          {/* Ojo y sonrisa */}
          <circle cx="84" cy="56" r="4.5" fill="#FFFFFF" />
          <circle cx="85.5" cy="56" r="2.4" fill="#0F172A" />
          <path d="M88 66 Q94 70 98 66" fill="none" stroke="#7C2D12" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "brachiosaurus":
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          {/* Braquiosaurio azul cuello largo */}
          <path d="M26 84 Q12 88 10 96 Q24 96 34 90 Z" fill="#2563EB" />
          <ellipse cx="52" cy="80" rx="24" ry="17" fill="#3B82F6" />
          <rect x="35" y="88" width="11" height="18" rx="5" fill="#2563EB" />
          <rect x="60" y="86" width="11" height="20" rx="5" fill="#2563EB" />
          {/* Cuello largo */}
          <path d="M66 76 Q74 44 80 28" fill="none" stroke="#3B82F6" strokeWidth="16" strokeLinecap="round" />
          {/* Cabeza */}
          <ellipse cx="88" cy="28" rx="15" ry="11" fill="#3B82F6" />
          <circle cx="90" cy="26" r="4.2" fill="#FFFFFF" />
          <circle cx="91.5" cy="26" r="2.2" fill="#0F172A" />
          <path d="M92 33 Q96 36 100 33" fill="none" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" />
          {/* Manchas */}
          <circle cx="46" cy="76" r="4.5" fill="#93C5FD" />
          <circle cx="58" cy="82" r="3.5" fill="#93C5FD" />
          <circle cx="71" cy="54" r="3" fill="#93C5FD" />
        </svg>
      );
    case "stegosaurus":
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          {/* Placas dorsales amarillas */}
          <polygon points="34,58 42,38 50,56" fill="#FACC15" />
          <polygon points="48,52 58,32 68,52" fill="#FACC15" />
          <polygon points="66,56 76,40 82,60" fill="#FACC15" />
          {/* Cuerpo morado */}
          <ellipse cx="58" cy="74" rx="28" ry="20" fill="#9333EA" />
          {/* Cola con pinchos */}
          <path d="M32 76 L12 84 L34 84 Z" fill="#7E22CE" />
          <polygon points="18,78 14,68 23,77" fill="#FACC15" />
          <polygon points="24,76 22,66 29,75" fill="#FACC15" />
          {/* Patas */}
          <rect x="40" y="86" width="11" height="18" rx="5" fill="#7E22CE" />
          <rect x="66" y="86" width="11" height="18" rx="5" fill="#7E22CE" />
          {/* Cabeza */}
          <ellipse cx="94" cy="72" rx="14" ry="11" fill="#A855F7" />
          <circle cx="96" cy="69" r="4" fill="#FFFFFF" />
          <circle cx="97.5" cy="69" r="2" fill="#0F172A" />
          <path d="M96 77 Q100 80 104 77" fill="none" stroke="#3B0764" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "pterodactyl":
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          {/* Alas grandes amarillas/doradas */}
          <path d="M60 62 L10 34 Q24 68 48 72 Z" fill="#F59E0B" />
          <path d="M60 62 L110 34 Q96 68 72 72 Z" fill="#F59E0B" />
          {/* Cuerpo */}
          <ellipse cx="60" cy="68" rx="14" ry="18" fill="#FBBF24" />
          {/* Cresta + cabeza */}
          <polygon points="44,44 64,46 56,56" fill="#D97706" />
          <circle cx="62" cy="50" r="12" fill="#FBBF24" />
          {/* Pico */}
          <polygon points="72,46 102,54 72,58" fill="#EA580C" />
          {/* Ojo */}
          <circle cx="64" cy="48" r="4.2" fill="#FFFFFF" />
          <circle cx="65.5" cy="48" r="2.2" fill="#0F172A" />
          {/* Patitas */}
          <path d="M54 84 L50 96 M66 84 L70 96" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case "ankylosaurus":
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          {/* Pinchos del caparazón */}
          <polygon points="38,56 44,42 50,56" fill="#FDE047" />
          <polygon points="52,52 60,38 68,52" fill="#FDE047" />
          <polygon points="68,56 76,42 82,56" fill="#FDE047" />
          {/* Caparazón rojo */}
          <path d="M28 82 Q28 48 60 48 Q92 48 92 82 Z" fill="#EF4444" />
          <rect x="28" y="76" width="64" height="10" rx="5" fill="#DC2626" />
          {/* Cola con maza */}
          <path d="M30 80 L14 82" stroke="#DC2626" strokeWidth="7" strokeLinecap="round" />
          <circle cx="13" cy="82" r="8" fill="#B91C1C" />
          {/* Patas */}
          <rect x="38" y="84" width="12" height="18" rx="5" fill="#B91C1C" />
          <rect x="68" y="84" width="12" height="18" rx="5" fill="#B91C1C" />
          {/* Cabeza */}
          <ellipse cx="98" cy="76" rx="13" ry="11" fill="#F87171" />
          <circle cx="100" cy="73" r="4" fill="#FFFFFF" />
          <circle cx="101.5" cy="73" r="2" fill="#0F172A" />
          <path d="M98 81 Q103 84 107 81" fill="none" stroke="#7F1D1D" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
  }
}
