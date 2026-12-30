"use client";

import type { PuzzleSceneId } from "@/lib/extraLevels";

interface PuzzleSceneSvgProps {
  sceneId: PuzzleSceneId;
  viewBox?: string;
  className?: string;
}

/**
 * 12 escenas vectoriales coloridas en espacio 600x400.
 * Permiten recortar cualquier pieza de puzzle con nitidez perfecta mediante viewBox.
 */
export function PuzzleSceneSvg({
  sceneId,
  viewBox = "0 0 600 400",
  className = "w-full h-full",
}: PuzzleSceneSvgProps) {
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      {sceneId === "granja" && (
        <g>
          <rect width="600" height="255" fill="#7DD3FC" />
          <rect y="255" width="600" height="145" fill="#4ADE80" />
          <circle cx="95" cy="76" r="46" fill="#FDE047" stroke="#F59E0B" strokeWidth="6" />
          <ellipse cx="470" cy="68" rx="64" ry="26" fill="#FFFFFF" />
          <polygon points="180,190 310,85 440,190" fill="#EF4444" stroke="#991B1B" strokeWidth="6" />
          <rect x="205" y="190" width="210" height="135" fill="#DC2626" stroke="#991B1B" strokeWidth="6" />
          <rect x="275" y="235" width="70" height="90" rx="8" fill="#FEF3C7" stroke="#78350F" strokeWidth="5" />
          <line x1="275" y1="235" x2="345" y2="325" stroke="#78350F" strokeWidth="4" />
          <line x1="345" y1="235" x2="275" y2="325" stroke="#78350F" strokeWidth="4" />
          <circle cx="115" cy="312" r="42" fill="#FFFFFF" stroke="#1E293B" strokeWidth="5" />
          <circle cx="102" cy="300" r="9" fill="#1E293B" />
          <circle cx="132" cy="302" r="6" fill="#1E293B" />
          <ellipse cx="115" cy="330" rx="22" ry="14" fill="#FBCFE8" />
          <circle cx="495" cy="318" r="34" fill="#FACC15" stroke="#B45309" strokeWidth="5" />
          <polygon points="525,316 548,322 525,328" fill="#F97316" />
        </g>
      )}

      {sceneId === "espacio" && (
        <g>
          <rect width="600" height="400" fill="#1E1B4B" />
          <circle cx="90" cy="80" r="44" fill="#FDE047" />
          <circle cx="108" cy="70" r="36" fill="#1E1B4B" />
          <circle cx="495" cy="105" r="48" fill="#A855F7" stroke="#E9D5FF" strokeWidth="5" />
          <ellipse cx="495" cy="105" rx="82" ry="18" fill="none" stroke="#FACC15" strokeWidth="8" transform="rotate(-18 495 105)" />
          <circle cx="140" cy="310" r="38" fill="#38BDF8" />
          <circle cx="480" cy="320" r="10" fill="#FEF08A" />
          <circle cx="205" cy="75" r="8" fill="#FFFFFF" />
          <circle cx="385" cy="60" r="7" fill="#FDE047" />
          <circle cx="75" cy="215" r="6" fill="#FFFFFF" />
          <path d="M300 62 C355 118 364 198 354 275 H246 C236 198 245 118 300 62 Z" fill="#F8FAFC" stroke="#334155" strokeWidth="6" />
          <path d="M300 62 C330 92 342 118 346 136 H254 C258 118 270 92 300 62 Z" fill="#EF4444" />
          <polygon points="246,215 182,285 246,275" fill="#EF4444" stroke="#991B1B" strokeWidth="5" />
          <polygon points="354,215 418,285 354,275" fill="#EF4444" stroke="#991B1B" strokeWidth="5" />
          <circle cx="300" cy="188" r="34" fill="#38BDF8" stroke="#1D4ED8" strokeWidth="7" />
          <path d="M262 278 Q300 374 338 278 Z" fill="#F97316" />
          <path d="M278 278 Q300 335 322 278 Z" fill="#FACC15" />
        </g>
      )}

      {sceneId === "dinos" && (
        <g>
          <rect width="600" height="270" fill="#BAE6FD" />
          <rect y="270" width="600" height="130" fill="#84CC16" />
          <polygon points="410,275 495,95 585,275" fill="#78350F" />
          <polygon points="472,145 495,95 518,145" fill="#EF4444" />
          <circle cx="495" cy="75" r="24" fill="#F97316" />
          <circle cx="95" cy="72" r="42" fill="#FACC15" />
          <path d="M75 315 Q130 322 175 270 Q188 182 280 176 Q326 176 346 128 Q366 70 418 70 C455 70 472 95 472 120 C472 146 448 160 412 160 Q388 160 376 212 Q382 272 355 308 V365 H302 V315 H232 V365 H182 V315 Z" fill="#22C55E" stroke="#14532D" strokeWidth="6" />
          <ellipse cx="280" cy="264" rx="56" ry="34" fill="#FEF08A" />
          <circle cx="426" cy="102" r="8" fill="#1E293B" />
          <polygon points="216,184 240,145 262,180" fill="#F97316" />
          <polygon points="274,174 298,136 318,172" fill="#FACC15" />
          <ellipse cx="520" cy="336" rx="30" ry="38" fill="#FEF9C3" stroke="#B45309" strokeWidth="5" />
        </g>
      )}

      {sceneId === "oceano" && (
        <g>
          <rect width="600" height="400" fill="#0284C7" />
          <rect y="330" width="600" height="70" fill="#FDE68A" />
          <circle cx="110" cy="95" r="20" fill="#BAE6FD" opacity="0.7" />
          <circle cx="155" cy="60" r="14" fill="#BAE6FD" opacity="0.7" />
          <path d="M95 245 C95 148 195 122 300 122 C388 122 442 168 442 245 C442 288 388 310 266 310 C150 310 95 286 95 245 Z" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="6" />
          <path d="M114 260 H332 C320 296 276 310 218 310 C156 310 120 288 114 260 Z" fill="#E0F2FE" />
          <path d="M425 218 Q498 148 525 190 Q482 225 452 242 Q502 268 510 308 Q450 298 422 252 Z" fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="6" />
          <circle cx="176" cy="206" r="10" fill="#0F172A" />
          <path d="M115 248 Q162 270 205 248" fill="none" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="485" cy="82" rx="46" ry="28" fill="#FB923C" stroke="#9A3412" strokeWidth="5" />
          <polygon points="528,82 566,56 566,108" fill="#FACC15" stroke="#9A3412" strokeWidth="5" />
          <circle cx="88" cy="355" r="24" fill="#EC4899" />
          <circle cx="480" cy="355" r="26" fill="#EF4444" />
        </g>
      )}

      {sceneId === "castillo" && (
        <g>
          <rect width="600" height="295" fill="#C4B5FD" />
          <rect y="295" width="600" height="105" fill="#4ADE80" />
          <circle cx="96" cy="76" r="42" fill="#FDE047" />
          <rect x="115" y="155" width="88" height="185" fill="#FEF08A" stroke="#A16207" strokeWidth="5" />
          <rect x="397" y="155" width="88" height="185" fill="#FEF08A" stroke="#A16207" strokeWidth="5" />
          <rect x="203" y="195" width="194" height="145" fill="#FDE047" stroke="#A16207" strokeWidth="5" />
          <polygon points="102,155 159,68 216,155" fill="#9333EA" stroke="#581C87" strokeWidth="5" />
          <polygon points="384,155 441,68 498,155" fill="#9333EA" stroke="#581C87" strokeWidth="5" />
          <polygon points="242,195 300,98 358,195" fill="#EC4899" stroke="#9D174D" strokeWidth="5" />
          <path d="M262 340 V278 A38 38 0 0 1 338 278 V340 Z" fill="#B45309" stroke="#78350F" strokeWidth="5" />
          <polygon points="159,34 212,50 159,66" fill="#EF4444" />
          <polygon points="300,62 355,78 300,94" fill="#FACC15" />
          <polygon points="441,34 494,50 441,66" fill="#EF4444" />
        </g>
      )}

      {sceneId === "tren" && (
        <g>
          <rect width="600" height="295" fill="#BAE6FD" />
          <rect y="295" width="600" height="105" fill="#86EFAC" />
          <rect y="346" width="600" height="18" fill="#64748B" />
          <circle cx="155" cy="74" r="32" fill="#FFFFFF" />
          <circle cx="215" cy="52" r="24" fill="#FFFFFF" />
          <rect x="132" y="116" width="52" height="76" rx="8" fill="#334155" />
          <rect x="102" y="188" width="224" height="128" rx="18" fill="#EF4444" stroke="#991B1B" strokeWidth="6" />
          <rect x="324" y="116" width="160" height="200" rx="16" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="6" />
          <rect x="308" y="96" width="192" height="28" rx="10" fill="#FACC15" stroke="#B45309" strokeWidth="5" />
          <rect x="356" y="146" width="96" height="70" rx="10" fill="#E0F2FE" stroke="#1E3A8A" strokeWidth="5" />
          <circle cx="168" cy="322" r="40" fill="#FACC15" stroke="#1E293B" strokeWidth="7" />
          <circle cx="275" cy="322" r="40" fill="#FACC15" stroke="#1E293B" strokeWidth="7" />
          <circle cx="412" cy="316" r="48" fill="#F97316" stroke="#1E293B" strokeWidth="7" />
        </g>
      )}

      {sceneId === "selva" && (
        <g>
          <rect width="600" height="260" fill="#FEF08A" />
          <rect y="260" width="600" height="140" fill="#22C55E" />
          <rect x="46" y="120" width="44" height="200" fill="#92400E" />
          <circle cx="68" cy="100" r="68" fill="#16A34A" />
          <rect x="506" y="110" width="44" height="210" fill="#92400E" />
          <circle cx="528" cy="96" r="70" fill="#15803D" />
          <circle cx="300" cy="200" r="106" fill="#EA580C" stroke="#9A3412" strokeWidth="6" />
          <circle cx="300" cy="200" r="74" fill="#FACC15" stroke="#B45309" strokeWidth="5" />
          <circle cx="270" cy="186" r="9" fill="#1E293B" />
          <circle cx="330" cy="186" r="9" fill="#1E293B" />
          <polygon points="286,214 314,214 300,232" fill="#1E293B" />
          <ellipse cx="300" cy="332" rx="92" ry="52" fill="#F59E0B" stroke="#9A3412" strokeWidth="5" />
        </g>
      )}

      {sceneId === "playa" && (
        <g>
          <rect width="600" height="210" fill="#7DD3FC" />
          <rect y="210" width="600" height="110" fill="#0284C7" />
          <rect y="310" width="600" height="90" fill="#FDE68A" />
          <circle cx="505" cy="76" r="46" fill="#FACC15" />
          <path d="M135 235 H455 L412 298 H178 Z" fill="#B45309" stroke="#78350F" strokeWidth="5" />
          <line x1="295" y1="68" x2="295" y2="235" stroke="#1E293B" strokeWidth="8" />
          <polygon points="300,76 435,222 300,222" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="4" />
          <polygon points="290,104 180,222 290,222" fill="#EF4444" stroke="#991B1B" strokeWidth="4" />
          <circle cx="115" cy="348" r="32" fill="#EF4444" />
          <circle cx="115" cy="348" r="14" fill="#FDE047" />
        </g>
      )}

      {sceneId === "ciudad" && (
        <g>
          <rect width="600" height="270" fill="#93C5FD" />
          <rect y="270" width="600" height="130" fill="#475569" />
          <rect y="330" width="600" height="12" fill="#FACC15" />
          <rect x="42" y="75" width="110" height="200" fill="#A855F7" stroke="#581C87" strokeWidth="5" />
          <rect x="448" y="95" width="115" height="180" fill="#10B981" stroke="#065F46" strokeWidth="5" />
          <rect x="135" y="160" width="230" height="135" rx="14" fill="#EF4444" stroke="#991B1B" strokeWidth="6" />
          <path d="M365 140 H468 C490 140 502 170 502 208 V295 H365 Z" fill="#DC2626" stroke="#991B1B" strokeWidth="6" />
          <rect x="386" y="162" width="90" height="65" rx="10" fill="#BAE6FD" />
          <rect x="148" y="120" width="210" height="36" rx="8" fill="#FACC15" stroke="#B45309" strokeWidth="4" />
          <circle cx="205" cy="300" r="44" fill="#1E293B" />
          <circle cx="205" cy="300" r="20" fill="#FACC15" />
          <circle cx="430" cy="300" r="44" fill="#1E293B" />
          <circle cx="430" cy="300" r="20" fill="#FACC15" />
        </g>
      )}

      {sceneId === "invierno" && (
        <g>
          <rect width="600" height="295" fill="#BAE6FD" />
          <rect y="295" width="600" height="105" fill="#F8FAFC" />
          <polygon points="40,295 145,110 250,295" fill="#10B981" stroke="#065F46" strokeWidth="5" />
          <polygon points="390,295 485,120 580,295" fill="#059669" stroke="#065F46" strokeWidth="5" />
          <circle cx="300" cy="296" r="66" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="6" />
          <circle cx="300" cy="198" r="50" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="6" />
          <circle cx="300" cy="122" r="38" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="6" />
          <rect x="260" y="152" width="80" height="18" rx="9" fill="#EF4444" />
          <path d="M268 96 Q300 44 332 96 Z" fill="#EF4444" />
          <circle cx="300" cy="58" r="11" fill="#FFFFFF" />
          <polygon points="300,122 332,128 300,134" fill="#F97316" />
          <circle cx="286" cy="114" r="5" fill="#1E293B" />
          <circle cx="314" cy="114" r="5" fill="#1E293B" />
        </g>
      )}

      {sceneId === "circo" && (
        <g>
          <rect width="600" height="285" fill="#FDE68A" />
          <rect y="285" width="600" height="115" fill="#4ADE80" />
          <polygon points="105,205 300,56 495,205" fill="#EF4444" stroke="#991B1B" strokeWidth="6" />
          <polygon points="210,205 300,56 390,205" fill="#FFFFFF" />
          <rect x="132" y="205" width="336" height="145" fill="#F8FAFC" stroke="#991B1B" strokeWidth="6" />
          <rect x="192" y="205" width="56" height="145" fill="#EF4444" />
          <rect x="352" y="205" width="56" height="145" fill="#EF4444" />
          <path d="M260 350 V268 A40 40 0 0 1 340 268 V350 Z" fill="#7C3AED" />
          <circle cx="92" cy="110" r="36" fill="#EC4899" />
          <circle cx="512" cy="115" r="36" fill="#38BDF8" />
          <polygon points="300,20 348,38 300,56" fill="#FACC15" />
        </g>
      )}

      {sceneId === "arcoiris" && (
        <g>
          <rect width="600" height="300" fill="#E0F2FE" />
          <rect y="300" width="600" height="100" fill="#4ADE80" />
          <path d="M72 308 A228 228 0 0 1 528 308" fill="none" stroke="#EF4444" strokeWidth="26" />
          <path d="M98 308 A202 202 0 0 1 502 308" fill="none" stroke="#F97316" strokeWidth="26" />
          <path d="M124 308 A176 176 0 0 1 476 308" fill="none" stroke="#FACC15" strokeWidth="26" />
          <path d="M150 308 A150 150 0 0 1 450 308" fill="none" stroke="#22C55E" strokeWidth="26" />
          <path d="M176 308 A124 124 0 0 1 424 308" fill="none" stroke="#3B82F6" strokeWidth="26" />
          <path d="M202 308 A98 98 0 0 1 398 308" fill="none" stroke="#A855F7" strokeWidth="26" />
          <circle cx="106" cy="306" r="46" fill="#FFFFFF" />
          <circle cx="152" cy="316" r="36" fill="#FFFFFF" />
          <circle cx="494" cy="306" r="46" fill="#FFFFFF" />
          <circle cx="448" cy="316" r="36" fill="#FFFFFF" />
          <circle cx="515" cy="76" r="40" fill="#FACC15" />
          <circle cx="300" cy="346" r="24" fill="#EC4899" />
          <circle cx="300" cy="346" r="10" fill="#FACC15" />
        </g>
      )}
    </svg>
  );
}
