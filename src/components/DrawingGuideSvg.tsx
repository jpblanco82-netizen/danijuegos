"use client";

export type GuideKind =
  | "sol"
  | "corazon"
  | "nube"
  | "arbol"
  | "flor"
  | "casa"
  | "mariposa"
  | "coche"
  | "cohete"
  | "arcoiris"
  | "estrella"
  | "pez"
  | "barco"
  | "helado"
  | "corona"
  | "globo"
  | "dino"
  | "tren"
  | "robot"
  | "castillo";

interface DrawingGuideSvgProps {
  kind: GuideKind;
}

export function DrawingGuideSvg({ kind }: DrawingGuideSvgProps) {
  const strokeProps = {
    fill: "none",
    stroke: "#CBD5E1",
    strokeWidth: 7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeDasharray: "14 12",
  };

  return (
    <svg
      viewBox="0 0 600 420"
      className="pointer-events-none absolute inset-0 w-full h-full p-6 sm:p-10 opacity-75"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      {kind === "sol" && (
        <g {...strokeProps}>
          <circle cx="300" cy="210" r="88" />
          <line x1="300" y1="55" x2="300" y2="96" />
          <line x1="300" y1="324" x2="300" y2="365" />
          <line x1="145" y1="210" x2="186" y2="210" />
          <line x1="414" y1="210" x2="455" y2="210" />
          <line x1="190" y1="100" x2="220" y2="130" />
          <line x1="380" y1="290" x2="410" y2="320" />
          <line x1="410" y1="100" x2="380" y2="130" />
          <line x1="220" y1="290" x2="190" y2="320" />
          <path d="M266 226 Q300 256 334 226" strokeDasharray="none" />
          <circle cx="272" cy="192" r="6" fill="#CBD5E1" stroke="none" />
          <circle cx="328" cy="192" r="6" fill="#CBD5E1" stroke="none" />
        </g>
      )}

      {kind === "corazon" && (
        <path
          {...strokeProps}
          d="M300 355 C210 295 135 235 135 155 C135 100 180 65 230 65 C265 65 290 88 300 112 C310 88 335 65 370 65 C420 65 465 100 465 155 C465 235 390 295 300 355 Z"
        />
      )}

      {kind === "nube" && (
        <g {...strokeProps}>
          <path d="M180 235 H425 C462 235 486 208 486 176 C486 144 460 120 428 122 C416 82 378 58 334 58 C288 58 250 86 240 124 C232 120 220 118 208 118 C166 118 134 148 134 182 C134 214 155 235 180 235 Z" />
          <line x1="210" y1="275" x2="196" y2="330" />
          <line x1="275" y1="275" x2="261" y2="330" />
          <line x1="340" y1="275" x2="326" y2="330" />
          <line x1="405" y1="275" x2="391" y2="330" />
        </g>
      )}

      {kind === "arbol" && (
        <g {...strokeProps}>
          <rect x="262" y="235" width="76" height="140" rx="18" />
          <circle cx="300" cy="145" r="95" />
          <circle cx="220" cy="195" r="65" />
          <circle cx="380" cy="195" r="65" />
        </g>
      )}

      {kind === "flor" && (
        <g {...strokeProps}>
          <line x1="300" y1="225" x2="300" y2="385" />
          <path d="M300 320 Q365 295 375 335 Q335 355 300 330" />
          <circle cx="300" cy="165" r="42" />
          <circle cx="300" cy="88" r="42" />
          <circle cx="368" cy="135" r="42" />
          <circle cx="348" cy="212" r="42" />
          <circle cx="252" cy="212" r="42" />
          <circle cx="232" cy="135" r="42" />
        </g>
      )}

      {kind === "casa" && (
        <g {...strokeProps}>
          <polygon points="145,195 300,65 455,195" />
          <rect x="175" y="195" width="250" height="175" rx="12" />
          <rect x="268" y="268" width="64" height="102" rx="10" />
          <rect x="200" y="225" width="48" height="48" rx="8" />
          <rect x="352" y="225" width="48" height="48" rx="8" />
        </g>
      )}

      {kind === "mariposa" && (
        <g {...strokeProps}>
          <rect x="285" y="125" width="30" height="190" rx="15" />
          <path d="M285 160 C215 70 110 90 120 175 C128 225 215 235 285 215" />
          <path d="M315 160 C385 70 490 90 480 175 C472 225 385 235 315 215" />
          <path d="M285 225 C210 235 145 295 180 345 C215 375 268 335 285 280" />
          <path d="M315 225 C390 235 455 295 420 345 C385 375 332 335 315 280" />
          <path d="M292 125 Q265 80 245 84" />
          <path d="M308 125 Q335 80 355 84" />
        </g>
      )}

      {kind === "coche" && (
        <g {...strokeProps}>
          <path d="M105 285 H495 C510 285 515 260 510 235 C502 200 465 190 430 190 L380 125 H225 L175 190 C135 190 100 208 95 245 C92 268 96 285 105 285 Z" />
          <circle cx="195" cy="295" r="46" />
          <circle cx="410" cy="295" r="46" />
          <line x1="300" y1="125" x2="300" y2="195" />
        </g>
      )}

      {kind === "cohete" && (
        <g {...strokeProps}>
          <path d="M300 45 C360 105 375 200 365 290 H235 C225 200 240 105 300 45 Z" />
          <circle cx="300" cy="175" r="36" />
          <path d="M235 230 L170 295 L235 290" />
          <path d="M365 230 L430 295 L365 290" />
          <path d="M265 295 Q300 385 335 295" />
        </g>
      )}

      {kind === "arcoiris" && (
        <g {...strokeProps}>
          <path d="M90 325 A210 210 0 0 1 510 325" />
          <path d="M135 325 A165 165 0 0 1 465 325" />
          <path d="M180 325 A120 120 0 0 1 420 325" />
          <path d="M225 325 A75 75 0 0 1 375 325" />
          <circle cx="105" cy="330" r="38" />
          <circle cx="495" cy="330" r="38" />
          <circle cx="485" cy="90" r="38" />
        </g>
      )}

      {kind === "estrella" && (
        <polygon
          {...strokeProps}
          points="300,45 348,150 465,164 378,244 402,360 300,302 198,360 222,244 135,164 252,150"
        />
      )}

      {kind === "pez" && (
        <g {...strokeProps}>
          <ellipse cx="275" cy="210" rx="145" ry="92" />
          <polygon points="415,210 510,130 510,290" />
          <circle cx="195" cy="185" r="14" />
          <path d="M145 228 Q175 245 205 228" />
          <path d="M275 118 Q315 70 345 125" />
        </g>
      )}

      {kind === "barco" && (
        <g {...strokeProps}>
          <path d="M115 270 H485 L435 350 H165 Z" />
          <line x1="300" y1="75" x2="300" y2="270" />
          <polygon points="300,85 430,245 300,245" />
          <polygon points="285,115 185,245 285,245" />
          <path d="M90 375 Q160 350 230 375 T370 375 T510 375" />
        </g>
      )}

      {kind === "helado" && (
        <g {...strokeProps}>
          <polygon points="220,215 380,215 300,385" />
          <circle cx="255" cy="175" r="55" />
          <circle cx="345" cy="175" r="55" />
          <circle cx="300" cy="115" r="55" />
          <circle cx="300" cy="52" r="16" />
        </g>
      )}

      {kind === "corona" && (
        <g {...strokeProps}>
          <polygon points="120,310 140,120 230,210 300,90 370,210 460,120 480,310" />
          <rect x="120" y="310" width="360" height="45" rx="14" />
          <circle cx="300" cy="245" r="22" />
          <circle cx="205" cy="255" r="16" />
          <circle cx="395" cy="255" r="16" />
        </g>
      )}

      {kind === "globo" && (
        <g {...strokeProps}>
          <path d="M300 50 C395 50 445 115 445 185 C445 245 375 285 340 305 H260 C225 285 155 245 155 185 C155 115 205 50 300 50 Z" />
          <path d="M250 62 Q220 185 270 305" />
          <path d="M350 62 Q380 185 330 305" />
          <rect x="255" y="325" width="90" height="55" rx="12" />
          <line x1="270" y1="305" x2="270" y2="325" />
          <line x1="330" y1="305" x2="330" y2="325" />
        </g>
      )}

      {kind === "dino" && (
        <g {...strokeProps}>
          <path d="M110 315 Q165 320 210 275 Q215 190 300 185 Q340 185 360 140 Q380 75 435 75 C475 75 495 100 495 128 C495 152 470 165 435 165 Q410 165 395 215 Q405 280 375 315 V370 H325 V320 H255 V370 H205 V315 Z" />
          <circle cx="445" cy="108" r="9" />
          <polygon points="240,188 260,152 280,185" />
          <polygon points="292,182 312,145 330,178" />
        </g>
      )}

      {kind === "tren" && (
        <g {...strokeProps}>
          <rect x="115" y="195" width="215" height="125" rx="18" />
          <rect x="330" y="125" width="145" height="195" rx="18" />
          <rect x="360" y="155" width="85" height="65" rx="10" />
          <rect x="155" y="125" width="48" height="70" rx="10" />
          <circle cx="180" cy="335" r="36" />
          <circle cx="290" cy="335" r="36" />
          <circle cx="415" cy="335" r="42" />
          <circle cx="175" cy="85" r="24" />
          <circle cx="220" cy="62" r="20" />
        </g>
      )}

      {kind === "robot" && (
        <g {...strokeProps}>
          <rect x="205" y="85" width="190" height="120" rx="28" />
          <line x1="300" y1="45" x2="300" y2="85" />
          <circle cx="300" cy="36" r="12" />
          <circle cx="255" cy="138" r="18" />
          <circle cx="345" cy="138" r="18" />
          <rect x="255" y="172" width="90" height="16" rx="8" />
          <rect x="180" y="218" width="240" height="145" rx="24" />
          <rect x="245" y="255" width="110" height="65" rx="12" />
          <line x1="180" y1="265" x2="115" y2="295" />
          <line x1="420" y1="265" x2="485" y2="295" />
        </g>
      )}

      {kind === "castillo" && (
        <g {...strokeProps}>
          <rect x="120" y="165" width="85" height="205" rx="8" />
          <rect x="395" y="165" width="85" height="205" rx="8" />
          <rect x="205" y="205" width="190" height="165" rx="8" />
          <polygon points="110,165 162,85 215,165" />
          <polygon points="385,165 438,85 490,165" />
          <polygon points="250,205 300,115 350,205" />
          <path d="M265 370 V305 A35 35 0 0 1 335 305 V370" />
        </g>
      )}
    </svg>
  );
}
