"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { TOPOS_LEVELS, type ToposLevelConfig } from "@/lib/moreLevels";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playGentleTryAgain,
  playPop,
  playTap,
  playVictory,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt, celebrateBig } from "@/lib/confetti";

interface ActiveMole {
  holeIndex: number;
  isTarget: boolean;
  hit: boolean;
}

export default function ToposGamePage() {
  const [level, setLevel] = useState(1);
  const [activeMoles, setActiveMoles] = useState<ActiveMole[]>([]);
  const [hits, setHits] = useState(0);
  const [wigglingHole, setWigglingHole] = useState<number | null>(null);
  const [showVictory, setShowVictory] = useState(false);

  const wonRef = useRef(false);
  const spawnTimerRef = useRef<number | null>(null);
  const configRef = useRef<ToposLevelConfig>(TOPOS_LEVELS[0]);

  const currentConfig =
    TOPOS_LEVELS.find((l) => l.level === level) ?? TOPOS_LEVELS[0];

  const stopSpawner = useCallback(() => {
    if (spawnTimerRef.current !== null) {
      window.clearTimeout(spawnTimerRef.current);
      spawnTimerRef.current = null;
    }
  }, []);

  const scheduleNextWave = useCallback(
    (cfg: ToposLevelConfig) => {
      stopSpawner();
      if (wonRef.current) return;

      const targetHole = Math.floor(Math.random() * cfg.holeCount);
      const nextWave: ActiveMole[] = [
        { holeIndex: targetHole, isTarget: true, hit: false },
      ];

      if (cfg.hasDecoy && Math.random() < 0.55) {
        let decoyHole = Math.floor(Math.random() * cfg.holeCount);
        if (decoyHole === targetHole) {
          decoyHole = (targetHole + 1) % cfg.holeCount;
        }
        nextWave.push({ holeIndex: decoyHole, isTarget: false, hit: false });
      }

      setActiveMoles(nextWave);

      spawnTimerRef.current = window.setTimeout(() => {
        if (!wonRef.current) {
          scheduleNextWave(configRef.current);
        }
      }, cfg.stayMs);
    },
    [stopSpawner]
  );

  const startLevel = useCallback(
    (nextLevel: number, shouldSpeak = true) => {
      stopSpawner();
      wonRef.current = false;
      const cfg =
        TOPOS_LEVELS.find((l) => l.level === nextLevel) ?? TOPOS_LEVELS[0];
      configRef.current = cfg;
      setLevel(cfg.level);
      setHits(0);
      setWigglingHole(null);
      setShowVictory(false);
      setActiveMoles([]);

      if (shouldSpeak) {
        speak(`Nivel ${cfg.level}. ¡Atrapa al ${cfg.targetName}!`);
      }

      spawnTimerRef.current = window.setTimeout(() => {
        scheduleNextWave(cfg);
      }, 420);
    },
    [stopSpawner, scheduleNextWave]
  );

  useEffect(() => {
    const suggested = getSuggestedLevel("topos", TOPOS_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      stopSpawner();
      stopSpeaking();
    };
  }, [startLevel, stopSpawner]);

  const handleHoleTap = (
    holeIndex: number,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (wonRef.current) return;
    const mole = activeMoles.find((m) => m.holeIndex === holeIndex);
    if (!mole || mole.hit) return;

    if (mole.isTarget) {
      playPop();
      const rect = event.currentTarget.getBoundingClientRect();
      burstConfettiAt(
        (rect.left + rect.width / 2) / window.innerWidth,
        (rect.top + rect.height / 2) / window.innerHeight
      );

      const nextHits = hits + 1;
      setHits(nextHits);
      setActiveMoles((prev) =>
        prev.map((m) => (m.holeIndex === holeIndex ? { ...m, hit: true } : m))
      );

      if (nextHits >= currentConfig.goalHits) {
        wonRef.current = true;
        stopSpawner();
        completeLevel(
          "topos",
          currentConfig.level,
          currentConfig.starsReward,
          "molesCaught"
        );
        spawnTimerRef.current = window.setTimeout(() => {
          playVictory();
          celebrateBig();
          speakDaniLevelWin(
            currentConfig.level,
            `¡Qué reflejos! Atrapaste todos los ${currentConfig.targetName}s.`,
            TOPOS_LEVELS.length
          );
          setShowVictory(true);
        }, 420);
      } else {
        stopSpawner();
        spawnTimerRef.current = window.setTimeout(() => {
          scheduleNextWave(configRef.current);
        }, 320);
      }
    } else {
      playGentleTryAgain();
      setWigglingHole(holeIndex);
      window.setTimeout(() => setWigglingHole(null), 420);
    }
  };

  return (
    <main className="safe-screen flex flex-col gap-2.5 sm:gap-3 overflow-hidden bg-gradient-to-b from-sky-200 via-lime-100 to-emerald-200">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="topos"
            levels={TOPOS_LEVELS}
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
            speak(`¡Toca solo al ${currentConfig.targetName}!`);
          }}
          className="min-h-[60px] px-5 py-2 rounded-full bg-white/95 border-4 border-white border-b-[6px] border-b-emerald-300 shadow-lg flex items-center gap-3 active:translate-y-0.5 transition-transform"
        >
          <span className="text-3xl leading-none">{currentConfig.targetEmoji}</span>
          <span className="text-lg sm:text-2xl font-black text-slate-700">
            ¡Atrapa al {currentConfig.targetName}!
          </span>
          <Volume2 className="w-6 h-6 text-emerald-500 animate-pulse-soft" strokeWidth={2.7} />
        </button>

        <div className="px-4 py-2 rounded-full bg-white/90 border-2 border-white shadow-sm text-base sm:text-lg font-black text-amber-700 tabular-nums">
          ⭐ {hits}/{currentConfig.goalHits}
        </div>
      </div>

      {/* Campo de madrigueras */}
      <section className="flex-1 min-h-0 w-full max-w-4xl mx-auto flex items-center justify-center py-2">
        <div
          className={`w-full h-full grid gap-3 sm:gap-5 ${
            currentConfig.holeCount <= 4
              ? "grid-cols-2 grid-rows-2 max-w-2xl"
              : currentConfig.holeCount === 6
                ? "grid-cols-2 sm:grid-cols-3 grid-rows-3 sm:grid-rows-2 max-w-3xl"
                : "grid-cols-3 grid-rows-3 max-w-3xl"
          }`}
        >
          {Array.from({ length: currentConfig.holeCount }).map((_, idx) => {
            const mole = activeMoles.find((m) => m.holeIndex === idx);
            const isWiggling = wigglingHole === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={(e) => handleHoleTap(idx, e)}
                aria-label={`Madriguera ${idx + 1}`}
                className={`relative rounded-[2.25rem] bg-gradient-to-b from-lime-200 to-emerald-300 border-[5px] border-white border-b-[9px] border-b-emerald-600/60 shadow-xl flex flex-col items-center justify-end pb-3 overflow-hidden active:scale-95 transition-transform ${
                  isWiggling ? "animate-gentle-wiggle" : ""
                }`}
              >
                {/* Hoyo marrón */}
                <div className="w-3/4 h-9 sm:h-11 rounded-full bg-amber-900/85 border-4 border-amber-700/70 shadow-inner" />

                {/* Personaje que asoma */}
                {mole && (
                  <div
                    className={`absolute inset-0 flex items-center justify-center pb-4 transition-all duration-150 ${
                      mole.hit ? "scale-125 opacity-0" : "animate-star-pop"
                    }`}
                  >
                    <span className="text-6xl sm:text-8xl leading-none drop-shadow-lg select-none">
                      {mole.isTarget
                        ? currentConfig.targetEmoji
                        : currentConfig.decoyEmoji}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <CelebrationOverlay
        visible={showVictory}
        starsEarned={currentConfig.starsReward}
        emoji={currentConfig.emoji}
        level={currentConfig.level}
        totalLevels={TOPOS_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < TOPOS_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
