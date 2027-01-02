"use client";

import type { UnicornAccessoryId } from "@/lib/unicornStorage";

export type UnicornMood =
  | "happy"
  | "eating"
  | "bathing"
  | "playing"
  | "sleeping"
  | "petted"
  | "hungry"
  | "muddy"
  | "sleepy";

interface UnicornPetSvgProps {
  mood: UnicornMood;
  accessory: UnicornAccessoryId;
  isDirty?: boolean;
  isSparkling?: boolean;
  className?: string;
}

export function UnicornPetSvg({
  mood,
  accessory,
  isDirty = false,
  isSparkling = false,
  className = "w-64 h-64 sm:w-76 sm:h-76",
}: UnicornPetSvgProps) {
  const isSleeping = mood === "sleeping";
  const isHappyClosed =
    mood === "petted" || mood === "bathing" || mood === "eating";
  const isJumping = mood === "playing" || mood === "petted";

  return (
    <svg
      viewBox="0 0 320 300"
      className={`${className} select-none overflow-visible ${
        isJumping
          ? "animate-dani-dance"
          : isSleeping
            ? "animate-pulse-soft"
            : "animate-float-slow"
      }`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="uniGlow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#F9A8D4" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="uniBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#FDF4FF" />
          <stop offset="100%" stopColor="#F3E8FF" />
        </linearGradient>

        <linearGradient id="uniHorn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>

        <linearGradient id="uniWing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FCE7F3" />
          <stop offset="50%" stopColor="#DDD6FE" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>

        <linearGradient id="uniHoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F472B6" />
          <stop offset="100%" stopColor="#C026D3" />
        </linearGradient>
      </defs>

      {/* Halo mágico suave */}
      <circle
        cx="162"
        cy="148"
        r="128"
        fill="url(#uniGlow)"
        opacity={isSleeping ? 0.35 : 0.9}
      />

      {/* Sombra realista bajo las patitas */}
      <ellipse
        cx="154"
        cy="274"
        rx={isJumping ? 54 : 74}
        ry={isJumping ? 10 : 14}
        fill="rgba(30, 41, 59, 0.18)"
      />

      {/* Cola arcoíris ondulada */}
      <g>
        <path
          d="M90 198 C44 196 28 234 52 252 C70 264 88 242 96 226"
          fill="none"
          stroke="#F472B6"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M88 206 C48 208 38 238 60 250"
          fill="none"
          stroke="#FACC15"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M90 214 C56 218 52 242 70 248"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="10"
          strokeLinecap="round"
        />
      </g>

      {/* Alas de hada (accesorio opcional) */}
      {accessory === "wings" && (
        <g>
          <path
            d="M118 164 C60 96 22 118 44 166 C56 190 92 192 118 182 Z"
            fill="url(#uniWing)"
            stroke="#A855F7"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M124 176 C84 160 60 192 84 214 C100 226 118 208 128 192 Z"
            fill="url(#uniWing)"
            stroke="#A855F7"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* Patitas traseras */}
      <rect x="104" y="216" width="26" height="52" rx="13" fill="#F3E8FF" stroke="#9333EA" strokeWidth="4" />
      <rect x="104" y="250" width="26" height="18" rx="8" fill="url(#uniHoof)" stroke="#9333EA" strokeWidth="3.5" />

      <rect x="172" y="216" width="26" height="52" rx="13" fill="#F3E8FF" stroke="#9333EA" strokeWidth="4" />
      <rect x="172" y="250" width="26" height="18" rx="8" fill="url(#uniHoof)" stroke="#9333EA" strokeWidth="3.5" />

      {/* Cuerpo regordete y tierno */}
      <ellipse
        cx="150"
        cy="196"
        rx="66"
        ry="48"
        fill="url(#uniBody)"
        stroke="#9333EA"
        strokeWidth="4.5"
      />

      {/* Patitas delanteras */}
      <rect x="122" y="220" width="26" height="52" rx="13" fill="url(#uniBody)" stroke="#9333EA" strokeWidth="4" />
      <rect x="122" y="254" width="26" height="18" rx="8" fill="url(#uniHoof)" stroke="#9333EA" strokeWidth="3.5" />

      <rect x="188" y="220" width="26" height="52" rx="13" fill="url(#uniBody)" stroke="#9333EA" strokeWidth="4" />
      <rect x="188" y="254" width="26" height="18" rx="8" fill="url(#uniHoof)" stroke="#9333EA" strokeWidth="3.5" />

      {/* Estrellita en la cadera */}
      <path
        d="M116 184 L120 193 L130 194 L122 200 L125 210 L116 204 L107 210 L110 200 L102 194 L112 193 Z"
        fill="#FACC15"
        stroke="#F59E0B"
        strokeWidth="2"
      />

      {/* Bufanda calentita (accesorio opcional) */}
      {accessory === "scarf" && (
        <g>
          <path
            d="M148 164 Q188 184 222 158 L216 178 Q184 200 144 182 Z"
            fill="#EF4444"
            stroke="#991B1B"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <rect
            x="170"
            y="174"
            width="22"
            height="42"
            rx="10"
            fill="#EF4444"
            stroke="#991B1B"
            strokeWidth="3.5"
          />
          <line x1="172" y1="194" x2="190" y2="194" stroke="#FEF08A" strokeWidth="5" />
          <line x1="172" y1="205" x2="190" y2="205" stroke="#FEF08A" strokeWidth="5" />
        </g>
      )}

      {/* Melena arcoíris detrás del cuello */}
      <path
        d="M148 92 C110 106 106 154 134 176"
        fill="none"
        stroke="#F472B6"
        strokeWidth="28"
        strokeLinecap="round"
      />
      <path
        d="M150 104 C120 118 118 156 140 174"
        fill="none"
        stroke="#A855F7"
        strokeWidth="20"
        strokeLinecap="round"
      />
      <path
        d="M154 116 C132 130 130 158 148 172"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="14"
        strokeLinecap="round"
      />

      {/* Oreja trasera */}
      <path
        d="M148 80 Q138 40 168 62 Z"
        fill="#FFFFFF"
        stroke="#9333EA"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M151 74 Q146 52 164 64 Z" fill="#FBCFE8" />

      {/* Cuerno dorado mágico en espiral */}
      <g>
        <polygon
          points="196,20 220,82 178,78"
          fill="url(#uniHorn)"
          stroke="#B45309"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <line x1="188" y1="62" x2="212" y2="54" stroke="#FEF9C3" strokeWidth="4" strokeLinecap="round" />
        <line x1="191" y1="45" x2="207" y2="40" stroke="#FEF9C3" strokeWidth="3.5" strokeLinecap="round" />
      </g>

      {/* Cabeza grande estilo Pixar */}
      <ellipse
        cx="192"
        cy="120"
        rx="58"
        ry="52"
        fill="url(#uniBody)"
        stroke="#9333EA"
        strokeWidth="4.5"
      />

      {/* Hocico rosado suave */}
      <ellipse
        cx="232"
        cy="134"
        rx="32"
        ry="24"
        fill="#FCE7F3"
        stroke="#9333EA"
        strokeWidth="4"
      />

      {/* Oreja delantera */}
      <path
        d="M156 88 Q144 48 180 68 Z"
        fill="#FFFFFF"
        stroke="#9333EA"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M160 80 Q153 58 174 70 Z" fill="#F9A8D4" />

      {/* Flequillo arcoíris */}
      <path
        d="M168 74 Q192 56 218 82 Q200 94 182 88 Z"
        fill="#F472B6"
        stroke="#9333EA"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M180 70 Q204 60 222 86 Q208 92 194 84 Z"
        fill="#38BDF8"
        stroke="#9333EA"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M172 78 Q186 70 202 86"
        fill="none"
        stroke="#FACC15"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Ojo grande súper expresivo */}
      {isSleeping ? (
        <path
          d="M174 120 Q190 132 206 120"
          fill="none"
          stroke="#4C1D95"
          strokeWidth="5"
          strokeLinecap="round"
        />
      ) : isHappyClosed ? (
        <path
          d="M174 122 Q190 104 206 122"
          fill="none"
          stroke="#4C1D95"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
      ) : (
        <g>
          <ellipse cx="190" cy="116" rx="15" ry="18" fill="#1E1B4B" />
          <ellipse cx="190" cy="119" rx="11" ry="12" fill="#7C3AED" />
          <circle cx="190" cy="116" r="7.5" fill="#0F172A" />
          <circle cx="185" cy="109" r="5" fill="#FFFFFF" />
          <circle cx="196" cy="122" r="2.5" fill="#FFFFFF" />
          {/* Pestañas tiernas */}
          <path d="M176 105 L170 100 M182 100 L178 94" stroke="#4C1D95" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {/* Mejilla sonrosada */}
      <ellipse cx="176" cy="142" rx="13" ry="8" fill="#FB7185" opacity="0.55" />

      {/* Nariz y boca según estado de ánimo */}
      <circle cx="240" cy="126" r="3.5" fill="#C026D3" opacity="0.7" />
      {mood === "eating" ? (
        <ellipse cx="236" cy="144" rx="11" ry="9" fill="#F43F5E" stroke="#881337" strokeWidth="3" />
      ) : mood === "hungry" || mood === "sleepy" ? (
        <circle cx="236" cy="144" r="6" fill="none" stroke="#86198F" strokeWidth="3.5" />
      ) : isSleeping ? (
        <path d="M228 144 Q236 148 244 144" fill="none" stroke="#86198F" strokeWidth="3.5" strokeLinecap="round" />
      ) : (
        <path d="M224 140 Q238 154 252 138" fill="none" stroke="#86198F" strokeWidth="4" strokeLinecap="round" />
      )}

      {/* Manchas juguetonas de barro si necesita baño */}
      {isDirty && (
        <g opacity="0.75">
          <ellipse cx="144" cy="204" rx="16" ry="11" fill="#A16207" />
          <circle cx="164" cy="188" r="7" fill="#A16207" />
          <ellipse cx="122" cy="240" rx="9" ry="6" fill="#92400E" />
          <circle cx="212" cy="148" r="6" fill="#A16207" />
        </g>
      )}

      {/* Accesorios equipables */}
      {accessory === "crown" && (
        <g transform="translate(154 34) rotate(-8)">
          <path
            d="M8 42 L4 14 L22 28 L36 6 L50 28 L68 14 L64 42 Z"
            fill="#FACC15"
            stroke="#92400E"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="36" cy="28" r="6" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="18" cy="31" r="4.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="54" cy="31" r="4.5" fill="#22C55E" stroke="#FFFFFF" strokeWidth="1.5" />
        </g>
      )}

      {accessory === "bow" && (
        <g transform="translate(148 56) rotate(-14)">
          <ellipse cx="14" cy="16" rx="16" ry="11" fill="#EC4899" stroke="#9D174D" strokeWidth="3" />
          <ellipse cx="44" cy="16" rx="16" ry="11" fill="#EC4899" stroke="#9D174D" strokeWidth="3" />
          <circle cx="29" cy="16" r="8" fill="#F472B6" stroke="#9D174D" strokeWidth="3" />
        </g>
      )}

      {accessory === "flower" && (
        <g transform="translate(150 64)">
          <circle cx="14" cy="4" r="9" fill="#F472B6" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="26" cy="12" r="9" fill="#F472B6" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="22" cy="24" r="9" fill="#F472B6" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="8" cy="24" r="9" fill="#F472B6" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="4" cy="12" r="9" fill="#F472B6" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="15" cy="15" r="7" fill="#FACC15" />
        </g>
      )}

      {accessory === "glasses" && (
        <g transform="translate(166 96)">
          <rect x="0" y="0" width="46" height="34" rx="14" fill="#38BDF8" fillOpacity="0.65" stroke="#EF4444" strokeWidth="5" />
          <line x1="10" y1="12" x2="22" y2="6" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
          <line x1="46" y1="14" x2="62" y2="14" stroke="#EF4444" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}

      {/* Destellos brillantes cuando está limpio o muy feliz */}
      {(isSparkling || mood === "petted" || mood === "playing") && (
        <g>
          <text x="64" y="96" fontSize="28">✨</text>
          <text x="252" y="76" fontSize="30">🌟</text>
          <text x="258" y="186" fontSize="24">💖</text>
        </g>
      )}

      {/* Zzz flotando al dormir */}
      {isSleeping && (
        <g fill="#FEF08A" fontWeight="900" fontFamily="system-ui, sans-serif">
          <text x="242" y="76" fontSize="28">Z</text>
          <text x="264" y="54" fontSize="22" opacity="0.85">z</text>
          <text x="278" y="38" fontSize="16" opacity="0.65">z</text>
        </g>
      )}
    </svg>
  );
}
