"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { BUSCAR_LEVELS, type BuscarLevelConfig } from "@/lib/moreLevels";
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

interface HiddenTile {
  id: string;
  emoji: string;
  isTarget: boolean;
  found: boolean;
  wiggling: boolean;
}

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildBoard(cfg: BuscarLevelConfig): HiddenTile[] {
  const tiles: HiddenTile[] = [];
  for (let i = 0; i < cfg.targetCount; i++) {
    tiles.push({
      id: `t-${i}-${Math.random().toString(36).slice(2, 6)}`,
      emoji: cfg.targetEmoji,
      isTarget: true,
      found: false,
      wiggling: false,
    });
  }
  const distractorTotal = cfg.totalItems - cfg.targetCount;
  for (let i = 0; i < distractorTotal; i++) {
    tiles.push({
      id: `d-${i}-${Math.random().toString(36).slice(2, 6)}`,
      emoji: cfg.distractorEmojis[i % cfg.distractorEmojis.length],
      isTarget: false,
      found: false,
      wiggling: false,
    });
  }
  return shuffle(tiles);
}

export default function BuscarGamePage() {
  const [level, setLevel] = useState(1);
  const [tiles, setTiles] = useState<HiddenTile[]>([]);
  const [foundCount, setFoundCount] = useState(0);
  const [showVictory, setShowVictory] = useState(false);

  const wonRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const currentConfig: BuscarLevelConfig =
    BUSCAR_LEVELS.find((l) => l.level === level) ?? BUSCAR_LEVELS[0];

  const startLevel = useCallback((nextLevel: number, shouldSpeak = true) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    wonRef.current = false;
    const cfg =
      BUSCAR_LEVELS.find((l) => l.level === nextLevel) ?? BUSCAR_LEVELS[0];
    setLevel(cfg.level);
    setTiles(buildBoard(cfg));
    setFoundCount(0);
    setShowVictory(false);
    if (shouldSpeak) {
      speak(`Nivel ${cfg.level}. ¡Encuentra ${cfg.targetCount} ${cfg.targetPlural} escondidas!`);
    }
  }, []);

  useEffect(() => {
    const suggested = getSuggestedLevel("buscar", BUSCAR_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      stopSpeaking();
    };
  }, [startLevel]);

  const handleTileTap = (
    tile: HiddenTile,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (wonRef.current || tile.found) return;

    if (tile.isTarget) {
      const nextFound = foundCount + 1;
      setFoundCount(nextFound);
      setTiles((prev) =>
        prev.map((t) => (t.id === tile.id ? { ...t, found: true } : t))
      );

      playColorNote(nextFound - 1);
      const rect = event.currentTarget.getBoundingClientRect();
      burstConfettiAt(
        (rect.left + rect.width / 2) / window.innerWidth,
        (rect.top + rect.height / 2) / window.innerHeight
      );

      if (nextFound >= currentConfig.targetCount) {
        wonRef.current = true;
        completeLevel(
          "buscar",
          currentConfig.level,
          currentConfig.starsReward,
          "hiddenFound"
        );
        timerRef.current = window.setTimeout(() => {
          playVictory();
          celebrateBig();
          speakDaniLevelWin(
            currentConfig.level,
            `¡Encontraste todas las ${currentConfig.targetPlural}!`,
            BUSCAR_LEVELS.length
          );
          setShowVictory(true);
        }, 480);
      }
    } else {
      playGentleTryAgain();
      setTiles((prev) =>
        prev.map((t) => (t.id === tile.id ? { ...t, wiggling: true } : t))
      );
      window.setTimeout(() => {
        setTiles((prev) =>
          prev.map((t) => (t.id === tile.id ? { ...t, wiggling: false } : t))
        );
      }, 420);
    }
  };

  const gridClass =
    currentConfig.totalItems <= 12
      ? "grid-cols-4 grid-rows-3"
      : currentConfig.totalItems <= 16
        ? "grid-cols-4 grid-rows-4"
        : currentConfig.totalItems <= 20
          ? "grid-cols-5 grid-rows-4"
          : "grid-cols-7 grid-rows-4";

  return (
    <main className="safe-screen flex flex-col gap-2.5 sm:gap-3 overflow-hidden bg-gradient-to-br from-amber-100 via-sky-100 to-emerald-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="buscar"
            levels={BUSCAR_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
      />

      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playTap();
            speak(`Encuentra ${currentConfig.targetCount} ${currentConfig.targetPlural}.`);
          }}
          className="min-h-[60px] px-5 py-2 rounded-full bg-white/95 border-4 border-white border-b-[6px] border-b-amber-300 shadow-lg flex items-center gap-3 active:translate-y-0.5 transition-transform"
        >
          <span className="text-3xl leading-none">{currentConfig.targetEmoji}</span>
          <span className="text-lg sm:text-2xl font-black text-slate-700">
            {currentConfig.objective}
          </span>
          <Volume2 className="w-6 h-6 text-amber-500 animate-pulse-soft" strokeWidth={2.7} />
        </button>

        <div className="flex items-center gap-1 px-4 py-2 rounded-full bg-white/85 border-2 border-white shadow-sm">
          {Array.from({ length: currentConfig.targetCount }).map((_, i) => (
            <span
              key={i}
              className={`text-2xl transition-transform ${
                i < foundCount ? "scale-110" : "opacity-25 grayscale"
              }`}
            >
              {currentConfig.targetEmoji}
            </span>
          ))}
        </div>
      </div>

      {/* Escena llena de dibujos escondidos */}
      <section
        className={`flex-1 min-h-0 w-full max-w-5xl mx-auto rounded-[2.5rem] bg-gradient-to-br ${currentConfig.sceneBg} border-[6px] border-white shadow-2xl p-3 sm:p-5`}
      >
        <div className={`w-full h-full grid gap-2 sm:gap-3 ${gridClass}`}>
          {tiles.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={(e) => handleTileTap(tile, e)}
              aria-label={tile.isTarget ? currentConfig.targetPlural : "Otro dibujo"}
              className={`relative rounded-2xl sm:rounded-3xl border-4 flex items-center justify-center transition-all active:scale-90 ${
                tile.found
                  ? "bg-yellow-100 border-amber-400 ring-4 ring-yellow-300 scale-105 shadow-lg"
                  : "bg-white/85 border-white shadow-md hover:scale-105"
              } ${tile.wiggling ? "animate-gentle-wiggle" : ""}`}
            >
              <span
                className={`leading-none select-none ${
                  currentConfig.totalItems >= 28
                    ? "text-3xl sm:text-5xl"
                    : currentConfig.totalItems >= 20
                      ? "text-4xl sm:text-5xl"
                      : "text-5xl sm:text-6xl"
                }`}
              >
                {tile.emoji}
              </span>
              {tile.found && (
                <span className="absolute -top-1.5 -right-1.5 text-xl sm:text-2xl animate-star-pop">
                  ⭐
                </span>
              )}
            </button>
          ))}
        </div>
      </section>

      <CelebrationOverlay
        visible={showVictory}
        starsEarned={currentConfig.starsReward}
        emoji={currentConfig.emoji}
        level={currentConfig.level}
        totalLevels={BUSCAR_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < BUSCAR_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
