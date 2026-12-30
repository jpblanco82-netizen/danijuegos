"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import {
  CLASIFICAR_LEVELS,
  type ClasificarLevelConfig,
  type SortBucket,
} from "@/lib/moreLevels";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playGentleTryAgain,
  playSuccess,
  playTap,
  playVictory,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt, celebrateBig } from "@/lib/confetti";

interface ActiveSortItem {
  emoji: string;
  name: string;
  bucketId: string;
}

function pickNextSortItem(
  cfg: ClasificarLevelConfig,
  prevEmoji?: string
): ActiveSortItem {
  const all: ActiveSortItem[] = cfg.buckets.flatMap((b) =>
    b.items.map((it) => ({ emoji: it.emoji, name: it.name, bucketId: b.id }))
  );
  const pool = all.filter((i) => i.emoji !== prevEmoji);
  return pool[Math.floor(Math.random() * pool.length)] ?? all[0];
}

export default function ClasificarGamePage() {
  const [level, setLevel] = useState(1);
  const [currentItem, setCurrentItem] = useState<ActiveSortItem | null>(null);
  const [sortedCount, setSortedCount] = useState(0);
  const [wigglingBucket, setWigglingBucket] = useState<string | null>(null);
  const [poppingBucket, setPoppingBucket] = useState<string | null>(null);
  const [showVictory, setShowVictory] = useState(false);

  const lockedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const currentConfig =
    CLASIFICAR_LEVELS.find((l) => l.level === level) ?? CLASIFICAR_LEVELS[0];

  const startLevel = useCallback((nextLevel: number, shouldSpeak = true) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    lockedRef.current = false;
    const cfg =
      CLASIFICAR_LEVELS.find((l) => l.level === nextLevel) ?? CLASIFICAR_LEVELS[0];
    const first = pickNextSortItem(cfg);
    setLevel(cfg.level);
    setCurrentItem(first);
    setSortedCount(0);
    setWigglingBucket(null);
    setPoppingBucket(null);
    setShowVictory(false);
    if (shouldSpeak) {
      speak(`Nivel ${cfg.level}: ${cfg.title}. ¿En qué cesta va ${first.name}?`);
    }
  }, []);

  useEffect(() => {
    const suggested = getSuggestedLevel("clasificar", CLASIFICAR_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      stopSpeaking();
    };
  }, [startLevel]);

  const handleBucketTap = (
    bucket: SortBucket,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (lockedRef.current || !currentItem) return;

    if (bucket.id === currentItem.bucketId) {
      lockedRef.current = true;
      setPoppingBucket(bucket.id);

      const rect = event.currentTarget.getBoundingClientRect();
      burstConfettiAt(
        (rect.left + rect.width / 2) / window.innerWidth,
        (rect.top + rect.height / 2) / window.innerHeight
      );

      const nextCount = sortedCount + 1;
      setSortedCount(nextCount);

      if (nextCount >= currentConfig.goalItems) {
        completeLevel(
          "clasificar",
          currentConfig.level,
          currentConfig.starsReward,
          "sortingSolved"
        );
        timerRef.current = window.setTimeout(() => {
          playVictory();
          celebrateBig();
          speakDaniLevelWin(
            currentConfig.level,
            "¡Todo ordenado en su cesta!",
            CLASIFICAR_LEVELS.length
          );
          setShowVictory(true);
        }, 480);
      } else {
        playSuccess();
        speak(`¡Muy bien, Dani! En ${bucket.label}.`);
        timerRef.current = window.setTimeout(() => {
          lockedRef.current = false;
          setPoppingBucket(null);
          const next = pickNextSortItem(currentConfig, currentItem.emoji);
          setCurrentItem(next);
          speak(`¿Dónde va ${next.name}?`);
        }, 950);
      }
    } else {
      playGentleTryAgain();
      setWigglingBucket(bucket.id);
      window.setTimeout(() => setWigglingBucket(null), 460);
      speak(`Esa cesta es de ${bucket.label}. ¡Prueba en otra!`);
    }
  };

  return (
    <main className="safe-screen flex flex-col gap-2.5 sm:gap-3 overflow-hidden bg-gradient-to-br from-rose-100 via-amber-100 to-sky-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="clasificar"
            levels={CLASIFICAR_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
      />

      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            if (!currentItem) return;
            playTap();
            speak(`¿En qué cesta va ${currentItem.name}?`);
          }}
          className="min-h-[60px] px-5 py-2 rounded-full bg-white/95 border-4 border-white border-b-[6px] border-b-amber-300 shadow-lg flex items-center gap-3 active:translate-y-0.5 transition-transform"
        >
          <span className="text-2xl">🧺</span>
          <span className="text-lg sm:text-2xl font-black text-slate-700">
            ¿En qué cesta va?
          </span>
          <Volume2 className="w-6 h-6 text-amber-500 animate-pulse-soft" strokeWidth={2.7} />
        </button>

        <div className="px-4 py-2 rounded-full bg-white/90 border-2 border-white shadow-sm text-base sm:text-lg font-black text-emerald-700 tabular-nums">
          🧺 {sortedCount}/{currentConfig.goalItems}
        </div>
      </div>

      {/* Dibujo actual en grande */}
      <section className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 px-2">
        {currentItem && (
          <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-[3rem] bg-white border-[7px] border-amber-300 shadow-2xl flex flex-col items-center justify-center gap-1 animate-float-slow">
            <span className="text-8xl sm:text-9xl leading-none drop-shadow-sm select-none">
              {currentItem.emoji}
            </span>
          </div>
        )}

        {/* Cestas temáticas gigantes */}
        <div
          className={`w-full max-w-5xl grid gap-3 sm:gap-5 ${
            currentConfig.buckets.length === 2
              ? "grid-cols-2 max-w-2xl"
              : currentConfig.buckets.length === 4
                ? "grid-cols-2 sm:grid-cols-4"
                : "grid-cols-3 max-w-4xl"
          }`}
        >
          {currentConfig.buckets.map((bucket) => {
            const isWiggling = wigglingBucket === bucket.id;
            const isPopping = poppingBucket === bucket.id;
            return (
              <button
                key={bucket.id}
                type="button"
                onClick={(e) => handleBucketTap(bucket, e)}
                aria-label={`Cesta de ${bucket.label}`}
                className={`min-h-[120px] sm:min-h-[145px] rounded-[2rem] bg-gradient-to-b ${bucket.bgClass} border-[5px] border-white border-b-[10px] ${bucket.borderClass} shadow-xl p-3 flex flex-col items-center justify-center gap-1.5 text-white active:translate-y-1.5 transition-all ${
                  isWiggling ? "animate-gentle-wiggle" : ""
                } ${isPopping ? "ring-6 ring-yellow-300 scale-105" : ""}`}
              >
                <span className="text-5xl sm:text-6xl leading-none drop-shadow-sm">
                  {bucket.icon}
                </span>
                <span className="px-3 py-0.5 rounded-full bg-black/20 text-lg sm:text-2xl font-black tracking-wide">
                  {bucket.label}
                </span>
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
        totalLevels={CLASIFICAR_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < CLASIFICAR_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
