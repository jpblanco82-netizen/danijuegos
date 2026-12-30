"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Eye, RotateCcw, Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { PuzzleSceneSvg } from "@/components/PuzzleSceneSvg";
import { PUZZLE_LEVELS, type PuzzleLevelConfig } from "@/lib/extraLevels";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playColorNote,
  playGentleTryAgain,
  playSparkle,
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

function getTileViewBox(index: number, cols: number, rows: number): string {
  const col = index % cols;
  const row = Math.floor(index / cols);
  const w = 600 / cols;
  const h = 400 / rows;
  return `${col * w} ${row * h} ${w} ${h}`;
}

export default function PuzzleGamePage() {
  const [level, setLevel] = useState(1);
  const [trayOrder, setTrayOrder] = useState<number[]>([]);
  const [placedSlots, setPlacedSlots] = useState<Record<number, boolean>>({});
  const [selectedPiece, setSelectedPiece] = useState<number | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [wigglingSlot, setWigglingSlot] = useState<number | null>(null);
  const [peeking, setPeeking] = useState(false);
  const [showVictory, setShowVictory] = useState(false);

  const timerRef = useRef<number | null>(null);

  const currentConfig: PuzzleLevelConfig =
    PUZZLE_LEVELS.find((l) => l.level === level) ?? PUZZLE_LEVELS[0];
  const totalPieces = currentConfig.cols * currentConfig.rows;

  const startLevel = useCallback((nextLevel: number, shouldSpeak = true) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    const cfg =
      PUZZLE_LEVELS.find((l) => l.level === nextLevel) ?? PUZZLE_LEVELS[0];
    const count = cfg.cols * cfg.rows;
    const indices = Array.from({ length: count }, (_, i) => i);
    const scrambled = shuffle(indices);

    setLevel(cfg.level);
    setTrayOrder(scrambled);
    setPlacedSlots({});
    setSelectedPiece(scrambled[0] ?? null);
    setSelectedSlot(null);
    setWigglingSlot(null);
    setPeeking(false);
    setShowVictory(false);

    if (shouldSpeak) {
      speak(`Nivel ${cfg.level}: Puzzle de ${cfg.title}. ¡Coloca cada pieza en su sitio!`);
    }
  }, []);

  useEffect(() => {
    const suggested = getSuggestedLevel("puzzle", PUZZLE_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      stopSpeaking();
    };
  }, [startLevel]);

  const placePieceIntoSlot = (
    pieceIdx: number,
    slotIdx: number,
    clientX: number,
    clientY: number
  ) => {
    if (placedSlots[slotIdx]) return;

    if (pieceIdx === slotIdx) {
      const nextPlaced = { ...placedSlots, [slotIdx]: true };
      setPlacedSlots(nextPlaced);
      setSelectedSlot(null);

      const remaining = trayOrder.filter((id) => !nextPlaced[id]);
      setSelectedPiece(remaining[0] ?? null);

      const placedCount = Object.keys(nextPlaced).length;
      playColorNote(placedCount - 1);
      burstConfettiAt(
        Math.max(0.1, Math.min(0.9, clientX / window.innerWidth)),
        Math.max(0.1, Math.min(0.9, clientY / window.innerHeight))
      );

      if (placedCount >= totalPieces) {
        completeLevel(
          "puzzle",
          currentConfig.level,
          currentConfig.starsReward,
          "puzzlesSolved"
        );
        timerRef.current = window.setTimeout(() => {
          playVictory();
          celebrateBig();
          speakDaniLevelWin(
            currentConfig.level,
            `¡Puzzle de ${currentConfig.title} completado!`,
            PUZZLE_LEVELS.length
          );
          setShowVictory(true);
        }, 560);
      }
    } else {
      playGentleTryAgain();
      setWigglingSlot(slotIdx);
      window.setTimeout(() => setWigglingSlot(null), 460);
    }
  };

  const handlePieceTap = (
    pieceIdx: number,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (placedSlots[pieceIdx]) return;
    if (selectedSlot !== null) {
      placePieceIntoSlot(pieceIdx, selectedSlot, event.clientX, event.clientY);
    } else {
      playTap();
      setSelectedPiece(pieceIdx);
    }
  };

  const handleSlotTap = (
    slotIdx: number,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (placedSlots[slotIdx]) return;
    if (selectedPiece !== null) {
      placePieceIntoSlot(selectedPiece, slotIdx, event.clientX, event.clientY);
    } else {
      playTap();
      setSelectedSlot(slotIdx);
    }
  };

  const handlePeek = () => {
    playSparkle();
    setPeeking(true);
    window.setTimeout(() => setPeeking(false), 2000);
  };

  const placedCount = Object.keys(placedSlots).length;
  const remainingPieces = trayOrder.filter((id) => !placedSlots[id]);

  return (
    <main className="safe-screen flex flex-col gap-2 sm:gap-2.5 overflow-hidden bg-gradient-to-br from-emerald-100 via-sky-100 to-amber-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="puzzle"
            levels={PUZZLE_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
        rightExtra={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePeek}
              aria-label="Ver imagen completa"
              className="w-[62px] h-[62px] sm:w-[66px] sm:h-[66px] rounded-3xl bg-gradient-to-b from-sky-400 to-blue-500 border-4 border-white border-b-[6px] border-b-blue-700 shadow-lg flex items-center justify-center text-white active:translate-y-1 transition-transform"
            >
              <Eye className="w-8 h-8" strokeWidth={2.7} />
            </button>
            <button
              type="button"
              onClick={() => {
                playTap();
                startLevel(level, false);
              }}
              aria-label="Reiniciar puzzle"
              className="w-[62px] h-[62px] sm:w-[66px] sm:h-[66px] rounded-3xl bg-gradient-to-b from-amber-300 to-orange-400 border-4 border-white border-b-[6px] border-b-orange-600 shadow-lg flex items-center justify-center text-white active:translate-y-1 transition-transform"
            >
              <RotateCcw className="w-8 h-8" strokeWidth={2.8} />
            </button>
          </div>
        }
      />

      {/* Consigna + progreso */}
      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playTap();
            speak(`Puzzle de ${currentConfig.title}. Toca una pieza y luego su lugar.`);
          }}
          className="px-5 py-1.5 rounded-full bg-white/95 border-3 border-white shadow-md flex items-center gap-2.5 active:scale-95 transition-transform"
        >
          <span className="text-2xl leading-none">{currentConfig.emoji}</span>
          <span className="text-base sm:text-xl font-black text-slate-700">
            {currentConfig.title}
          </span>
          <Volume2 className="w-5 h-5 text-emerald-500" strokeWidth={2.7} />
        </button>

        <div className="px-4 py-1.5 rounded-full bg-white/90 border-2 border-white shadow-sm text-base font-black text-emerald-700 tabular-nums">
          🧩 {placedCount}/{totalPieces}
        </div>
      </div>

      {/* Tablero + Bandeja de piezas */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row items-center justify-center gap-3 sm:gap-5 px-1">
        {/* Tablero del Puzzle */}
        <div className="relative w-full max-w-[540px] aspect-[3/2] rounded-[2rem] bg-white border-[6px] border-white shadow-2xl overflow-hidden shrink-0">
          {/* Guía fantasma detrás */}
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{ opacity: peeking ? 0.92 : currentConfig.ghostOpacity }}
          >
            <PuzzleSceneSvg sceneId={currentConfig.sceneId} />
          </div>

          <div
            className="relative z-10 w-full h-full grid"
            style={{
              gridTemplateColumns: `repeat(${currentConfig.cols}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${currentConfig.rows}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: totalPieces }).map((_, slotIdx) => {
              const isPlaced = Boolean(placedSlots[slotIdx]);
              const isSelectedSlot = selectedSlot === slotIdx;
              const isWiggling = wigglingSlot === slotIdx;
              return (
                <button
                  key={slotIdx}
                  type="button"
                  onClick={(e) => handleSlotTap(slotIdx, e)}
                  aria-label={`Casilla ${slotIdx + 1}`}
                  className={`relative w-full h-full overflow-hidden border-2 transition-all focus:outline-none ${
                    isPlaced
                      ? "border-white/30"
                      : isSelectedSlot
                        ? "border-yellow-400 bg-yellow-200/35 ring-4 ring-inset ring-yellow-300"
                        : "border-dashed border-slate-400/70 hover:bg-white/20"
                  } ${isWiggling ? "animate-gentle-wiggle" : ""}`}
                >
                  {isPlaced && (
                    <div className="w-full h-full animate-star-pop">
                      <PuzzleSceneSvg
                        sceneId={currentConfig.sceneId}
                        viewBox={getTileViewBox(
                          slotIdx,
                          currentConfig.cols,
                          currentConfig.rows
                        )}
                      />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bandeja de piezas sueltas */}
        <aside className="w-full md:w-[300px] lg:w-[340px] max-h-[210px] md:max-h-full rounded-[2rem] bg-white/85 border-4 border-white shadow-xl p-3 flex flex-col gap-2 overflow-y-auto">
          <div className="text-center text-sm sm:text-base font-black text-slate-600">
            👆 Elige una pieza y toca su hueco
          </div>
          <div
            className={`grid gap-2.5 ${
              totalPieces <= 4 ? "grid-cols-4 md:grid-cols-2" : "grid-cols-3 md:grid-cols-2"
            }`}
          >
            {remainingPieces.map((pieceIdx) => {
              const isSelected = selectedPiece === pieceIdx;
              return (
                <button
                  key={pieceIdx}
                  type="button"
                  onClick={(e) => handlePieceTap(pieceIdx, e)}
                  aria-label={`Pieza ${pieceIdx + 1}`}
                  className={`aspect-[3/2] rounded-2xl overflow-hidden border-4 shadow-lg transition-all active:scale-95 ${
                    isSelected
                      ? "border-yellow-400 ring-4 ring-yellow-300 scale-105 shadow-xl"
                      : "border-white hover:scale-[1.03]"
                  }`}
                >
                  <PuzzleSceneSvg
                    sceneId={currentConfig.sceneId}
                    viewBox={getTileViewBox(
                      pieceIdx,
                      currentConfig.cols,
                      currentConfig.rows
                    )}
                  />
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
        totalLevels={PUZZLE_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < PUZZLE_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
