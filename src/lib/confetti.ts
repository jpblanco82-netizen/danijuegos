import confetti from "canvas-confetti";

const KIDS_COLORS = [
  "#FF595E",
  "#FFCA3A",
  "#8AC926",
  "#1982C4",
  "#9B5DE5",
  "#FF924C",
  "#F15BB5",
];

/** Pequeña explosión de confeti en un punto concreto (ideal al acertar) */
export function burstConfettiAt(xRatio = 0.5, yRatio = 0.5): void {
  if (typeof window === "undefined") return;
  try {
    void confetti({
      particleCount: 42,
      spread: 68,
      startVelocity: 32,
      ticks: 90,
      origin: {
        x: Math.min(0.95, Math.max(0.05, xRatio)),
        y: Math.min(0.9, Math.max(0.1, yRatio)),
      },
      colors: KIDS_COLORS,
      disableForReducedMotion: true,
    });
  } catch {
    // Ignore canvas errors
  }
}

/** Gran celebración al completar un nivel o reto */
export function celebrateBig(): void {
  if (typeof window === "undefined") return;
  try {
    void confetti({
      particleCount: 70,
      angle: 60,
      spread: 65,
      origin: { x: 0.08, y: 0.72 },
      colors: KIDS_COLORS,
      disableForReducedMotion: true,
    });
    void confetti({
      particleCount: 70,
      angle: 120,
      spread: 65,
      origin: { x: 0.92, y: 0.72 },
      colors: KIDS_COLORS,
      disableForReducedMotion: true,
    });
    window.setTimeout(() => {
      void confetti({
        particleCount: 85,
        spread: 100,
        origin: { x: 0.5, y: 0.45 },
        colors: KIDS_COLORS,
        disableForReducedMotion: true,
      });
    }, 260);
  } catch {
    // Ignore
  }
}
