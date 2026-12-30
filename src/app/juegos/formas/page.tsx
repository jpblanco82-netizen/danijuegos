"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import {
  FORMAS_LEVELS,
  type FormasLevelConfig,
  type GeoShapeKind,
  type ShapeSlotSpec,
} from "@/lib/moreLevels";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playColorNote,
  playGentleTryAgain,
  playTap,
  playVictory,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt, celebrateBig } from "@/lib/confetti";

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function renderGeoShape(
  shape: GeoShapeKind,
  cx: number,
  cy: number,
  size: number,
  fill: string,
  stroke: string,
  dashed = false
) {
  const r = size / 2;
  const props = {
    fill,
    stroke,
    strokeWidth: dashed ? 5 : 5,
    strokeDasharray: dashed ? "10 8" : undefined,
    strokeLinejoin: "round" as const,
    strokeLinecap: "round" as const,
  };

  switch (shape) {
    case "circle":
      return <circle cx={cx} cy={cy} r={r} {...props} />;
    case "square":
      return (
        <rect
          x={cx - r}
          y={cy - r}
          width={size}
          height={size}
          rx={12}
          {...props}
        />
      );
    case "rect":
      return (
        <rect
          x={cx - r * 1.25}
          y={cy - r * 0.72}
          width={size * 1.25}
          height={size * 0.72}
          rx={12}
          {...props}
        />
      );
    case "triangle":
      return (
        <polygon
          points={`${cx},${cy - r} ${cx + r * 1.1},${cy + r * 0.85} ${cx - r * 1.1},${cy + r * 0.85}`}
          {...props}
        />
      );
    case "diamond":
      return (
        <polygon
          points={`${cx},${cy - r} ${cx + r * 0.88},${cy} ${cx},${cy + r} ${cx - r * 0.88},${cy}`}
          {...props}
        />
      );
    case "oval":
      return <ellipse cx={cx} cy={cy} rx={r * 1.25} ry={r * 0.78} {...props} />;
    case "star": {
      const pts: string[] = [];
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : r * 0.45;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
      }
      return <polygon points={pts.join(" ")} {...props} />;
    }
    case "heart":
      return (
        <path
          d={`M ${cx} ${cy + r * 0.85} C ${cx - r * 1.3} ${cy + r * 0.15}, ${cx - r * 1.15} ${cy - r * 0.95}, ${cx} ${cy - r * 0.3} C ${cx + r * 1.15} ${cy - r * 0.95}, ${cx + r * 1.3} ${cy + r * 0.15}, ${cx} ${cy + r * 0.85} Z`}
          {...props}
        />
      );
  }
}

export default function FormasGamePage() {
  const [level, setLevel] = useState(1);
  const [trayOrder, setTrayOrder] = useState<ShapeSlotSpec[]>([]);
  const [placedIds, setPlacedIds] = useState<Record<string, boolean>>({});
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [wigglingSlotId, setWigglingSlotId] = useState<string | null>(null);
  const [showVictory, setShowVictory] = useState(false);

  const timerRef = useRef<number | null>(null);

  const currentConfig: FormasLevelConfig =
    FORMAS_LEVELS.find((l) => l.level === level) ?? FORMAS_LEVELS[0];

  const startLevel = useCallback((nextLevel: number, shouldSpeak = true) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    const cfg =
      FORMAS_LEVELS.find((l) => l.level === nextLevel) ?? FORMAS_LEVELS[0];
    const scrambled = shuffle(cfg.slots);
    setLevel(cfg.level);
    setTrayOrder(scrambled);
    setPlacedIds({});
    setSelectedPieceId(scrambled[0]?.id ?? null);
    setWigglingSlotId(null);
    setShowVictory(false);
    if (shouldSpeak) {
      speak(`Nivel ${cfg.level}: ${cfg.sceneTitle}. ¡Encaja cada figura en su silueta!`);
    }
  }, []);

  useEffect(() => {
    const suggested = getSuggestedLevel("formas", FORMAS_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      stopSpeaking();
    };
  }, [startLevel]);

  const handleSlotTap = (
    slot: ShapeSlotSpec,
    event: React.MouseEvent<SVGGElement>
  ) => {
    if (placedIds[slot.id] || !selectedPieceId) return;
    const chosen = trayOrder.find((s) => s.id === selectedPieceId);
    if (!chosen) return;

    if (chosen.shape === slot.shape) {
      const nextPlaced = { ...placedIds, [slot.id]: true };
      setPlacedIds(nextPlaced);
      const nextRemaining = trayOrder.filter((s) => !nextPlaced[s.id]);
      setSelectedPieceId(nextRemaining[0]?.id ?? null);

      const placedCount = Object.keys(nextPlaced).length;
      playColorNote(placedCount - 1);
      speak(`¡${slot.name}!`);
      burstConfettiAt(
        Math.max(0.1, Math.min(0.9, event.clientX / window.innerWidth)),
        Math.max(0.1, Math.min(0.9, event.clientY / window.innerHeight))
      );

      if (placedCount >= currentConfig.slots.length) {
        completeLevel(
          "formas",
          currentConfig.level,
          currentConfig.starsReward,
          "shapesSolved"
        );
        timerRef.current = window.setTimeout(() => {
          playVictory();
          celebrateBig();
          speakDaniLevelWin(
            currentConfig.level,
            `¡Encajaste todas las figuras de ${currentConfig.sceneTitle}!`,
            FORMAS_LEVELS.length
          );
          setShowVictory(true);
        }, 560);
      }
    } else {
      playGentleTryAgain();
      setWigglingSlotId(slot.id);
      window.setTimeout(() => setWigglingSlotId(null), 460);
      speak(`Ese hueco es un ${slot.name}.`);
    }
  };

  const placedCount = Object.keys(placedIds).length;
  const remaining = trayOrder.filter((s) => !placedIds[s.id]);

  return (
    <main className="safe-screen flex flex-col gap-2 sm:gap-2.5 overflow-hidden bg-gradient-to-br from-sky-100 via-violet-100 to-pink-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="formas"
            levels={FORMAS_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
        rightExtra={
          <button
            type="button"
            onClick={() => {
              playTap();
              startLevel(level, false);
            }}
            aria-label="Reiniciar figuras"
            className="w-[62px] h-[62px] sm:w-[66px] sm:h-[66px] rounded-3xl bg-gradient-to-b from-amber-300 to-orange-400 border-4 border-white border-b-[6px] border-b-orange-600 shadow-lg flex items-center justify-center text-white active:translate-y-1 transition-transform"
          >
            <RotateCcw className="w-8 h-8" strokeWidth={2.8} />
          </button>
        }
      />

      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playTap();
            speak(`Encaja cada figura geométrica en su lugar.`);
          }}
          className="px-5 py-1.5 rounded-full bg-white/95 border-3 border-white shadow-md flex items-center gap-2.5 active:scale-95 transition-transform"
        >
          <span className="text-2xl">{currentConfig.emoji}</span>
          <span className="text-base sm:text-xl font-black text-slate-700">
            {currentConfig.objective}
          </span>
          <Volume2 className="w-5 h-5 text-violet-500" strokeWidth={2.7} />
        </button>

        <div className="px-4 py-1.5 rounded-full bg-white/90 border-2 border-white shadow-sm text-base font-black text-violet-700 tabular-nums">
          🔷 {placedCount}/{currentConfig.slots.length}
        </div>
      </div>

      {/* Tablero de encajes + Bandeja de figuras */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row items-center justify-center gap-3 sm:gap-5 px-1">
        <section className="w-full max-w-[600px] aspect-[3/2] rounded-[2.25rem] bg-white border-[6px] border-white shadow-2xl p-2 flex items-center justify-center overflow-hidden">
          <svg
            viewBox="0 0 600 400"
            className="w-full h-full select-none"
            preserveAspectRatio="xMidYMid meet"
          >
            <rect width="600" height="400" rx="22" fill="#F8FAFC" />
            {currentConfig.slots.map((slot) => {
              const isPlaced = Boolean(placedIds[slot.id]);
              const isWiggling = wigglingSlotId === slot.id;
              return (
                <g
                  key={slot.id}
                  onClick={(e) => handleSlotTap(slot, e)}
                  className={`cursor-pointer transition-transform ${
                    isWiggling ? "animate-gentle-wiggle" : ""
                  }`}
                >
                  {renderGeoShape(
                    slot.shape,
                    slot.x,
                    slot.y,
                    slot.size,
                    isPlaced ? slot.color : "#E2E8F0",
                    isPlaced ? "#1E293B" : "#94A3B8",
                    !isPlaced
                  )}
                </g>
              );
            })}
          </svg>
        </section>

        {/* Bandeja de piezas geométricas */}
        <aside className="w-full md:w-[270px] rounded-[2rem] bg-white/90 border-4 border-white shadow-xl p-3 flex flex-col gap-2">
          <div className="text-center text-sm sm:text-base font-black text-slate-600">
            👆 Elige una figura y toca su hueco
          </div>
          <div className="flex md:grid md:grid-cols-2 gap-2.5 overflow-x-auto md:overflow-visible pb-1">
            {remaining.map((piece) => {
              const isSelected = selectedPieceId === piece.id;
              return (
                <button
                  key={piece.id}
                  type="button"
                  onClick={() => {
                    playTap();
                    setSelectedPieceId(piece.id);
                    speak(piece.name);
                  }}
                  aria-label={piece.name}
                  className={`w-24 h-24 md:w-full md:h-24 shrink-0 rounded-2xl bg-slate-50 border-4 flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 ${
                    isSelected
                      ? "border-yellow-400 ring-4 ring-yellow-300 scale-105 bg-amber-50 shadow-lg"
                      : "border-white shadow-md"
                  }`}
                >
                  <svg viewBox="0 0 120 120" className="w-16 h-16">
                    {renderGeoShape(piece.shape, 60, 60, 68, piece.color, "#1E293B")}
                  </svg>
                  <span className="text-[11px] font-black text-slate-600 capitalize leading-none">
                    {piece.name}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      <CelebrationOverlay
        visible={showVictory}
        starsEarned={currentConfig.starsReward}
        emoji={currentConfig.emoji}
        level={currentConfig.level}
        totalLevels={FORMAS_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < FORMAS_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
