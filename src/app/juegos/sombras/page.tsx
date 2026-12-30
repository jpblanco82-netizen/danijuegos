"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import {
  SOMBRAS_LEVELS,
  type ShadowItem,
  type SombrasLevelConfig,
} from "@/lib/extraLevels";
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

interface ShadowRound {
  target: ShadowItem;
  options: ShadowItem[];
  tiltDeg: number;
}

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildShadowRound(
  cfg: SombrasLevelConfig,
  prevTargetId?: string
): ShadowRound {
  const candidates = cfg.pool.filter((i) => i.id !== prevTargetId);
  const target =
    candidates[Math.floor(Math.random() * candidates.length)] ?? cfg.pool[0];
  const distractors = shuffle(
    cfg.pool.filter((i) => i.id !== target.id)
  ).slice(0, cfg.optionCount - 1);
  const options = shuffle([target, ...distractors]);
  const tiltDeg =
    cfg.tiltMaxDeg > 0
      ? Math.round((Math.random() * 2 - 1) * cfg.tiltMaxDeg)
      : 0;
  return { target, options, tiltDeg };
}

export default function SombrasGamePage() {
  const [level, setLevel] = useState(1);
  const [round, setRound] = useState<ShadowRound | null>(null);
  const [roundStep, setRoundStep] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [wigglingId, setWigglingId] = useState<string | null>(null);
  const [showVictory, setShowVictory] = useState(false);

  const lockedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const currentConfig =
    SOMBRAS_LEVELS.find((l) => l.level === level) ?? SOMBRAS_LEVELS[0];

  const startLevel = useCallback((nextLevel: number, shouldSpeak = true) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    lockedRef.current = false;
    const cfg =
      SOMBRAS_LEVELS.find((l) => l.level === nextLevel) ?? SOMBRAS_LEVELS[0];
    setLevel(cfg.level);
    setRound(buildShadowRound(cfg));
    setRoundStep(0);
    setRevealed(false);
    setWigglingId(null);
    setShowVictory(false);
    if (shouldSpeak) {
      speak(`Nivel ${cfg.level}. ¿De quién es esta sombra?`);
    }
  }, []);

  useEffect(() => {
    const suggested = getSuggestedLevel("sombras", SOMBRAS_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      stopSpeaking();
    };
  }, [startLevel]);

  const handleOptionTap = (
    option: ShadowItem,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (lockedRef.current || !round) return;

    if (option.id === round.target.id) {
      lockedRef.current = true;
      setRevealed(true);

      const rect = event.currentTarget.getBoundingClientRect();
      burstConfettiAt(
        (rect.left + rect.width / 2) / window.innerWidth,
        (rect.top + rect.height / 2) / window.innerHeight
      );

      const nextStep = roundStep + 1;
      setRoundStep(nextStep);

      if (nextStep >= currentConfig.goalRounds) {
        completeLevel(
          "sombras",
          currentConfig.level,
          currentConfig.starsReward,
          "shadowsMatched"
        );
        timerRef.current = window.setTimeout(() => {
          playVictory();
          celebrateBig();
          speakDaniLevelWin(
            currentConfig.level,
            `¡Era el ${option.name}!`,
            SOMBRAS_LEVELS.length
          );
          setShowVictory(true);
        }, 560);
      } else {
        playSuccess();
        speak(`¡Muy bien, Dani! ¡Es el ${option.name}!`);
        timerRef.current = window.setTimeout(() => {
          lockedRef.current = false;
          setRevealed(false);
          setRound(buildShadowRound(currentConfig, round.target.id));
          speak("¿De quién es esta sombra?");
        }, 1250);
      }
    } else {
      playGentleTryAgain();
      setWigglingId(option.id);
      window.setTimeout(() => setWigglingId(null), 460);
      speak(`Ese es ${option.name}. ¡Mira bien la sombra!`);
    }
  };

  return (
    <main className="safe-screen flex flex-col gap-2.5 sm:gap-3 overflow-hidden bg-gradient-to-br from-indigo-100 via-purple-100 to-sky-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="sombras"
            levels={SOMBRAS_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
      />

      {/* Consigna + progreso */}
      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playTap();
            speak("¿De quién es esta sombra?");
          }}
          className="min-h-[60px] px-5 py-2 rounded-full bg-white/95 border-4 border-white border-b-[6px] border-b-indigo-300 shadow-lg flex items-center gap-3 active:translate-y-0.5 transition-transform"
        >
          <span className="text-2xl">🐾</span>
          <span className="text-lg sm:text-2xl font-black text-slate-700">
            ¿De quién es esta sombra?
          </span>
          <Volume2 className="w-6 h-6 text-indigo-500 animate-pulse-soft" strokeWidth={2.7} />
        </button>

        <div className="flex items-center gap-1 px-4 py-2 rounded-full bg-white/85 border-2 border-white shadow-sm">
          {Array.from({ length: currentConfig.goalRounds }).map((_, i) => (
            <span
              key={i}
              className={`text-xl sm:text-2xl transition-transform ${
                i < roundStep ? "scale-110" : "opacity-25 grayscale"
              }`}
            >
              ⭐
            </span>
          ))}
        </div>
      </div>

      {/* Escenario de la Sombra Misteriosa */}
      <section className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 py-1">
        <div
          className={`relative w-52 h-52 sm:w-64 sm:h-64 rounded-[3rem] border-[7px] shadow-2xl flex items-center justify-center transition-all duration-300 ${
            revealed
              ? `${round?.target.bgClass ?? "bg-amber-100"} border-yellow-300 ring-8 ring-yellow-200/70 scale-105`
              : "bg-gradient-to-b from-white to-indigo-50 border-white"
          }`}
        >
          {round && (
            <span
              className={`text-[7.5rem] sm:text-[9rem] leading-none select-none transition-all duration-300 ${
                revealed ? "animate-star-pop" : ""
              }`}
              style={{
                transform: revealed ? "rotate(0deg)" : `rotate(${round.tiltDeg}deg)`,
                filter: revealed
                  ? "none"
                  : "brightness(0) saturate(0) drop-shadow(0 6px 10px rgba(30,41,59,0.28))",
              }}
            >
              {round.target.emoji}
            </span>
          )}
          {!revealed && (
            <span className="absolute -top-3 -right-3 w-12 h-12 rounded-full bg-indigo-500 border-4 border-white text-white text-2xl font-black flex items-center justify-center shadow-lg">
              ?
            </span>
          )}
        </div>

        {/* Opciones coloridas */}
        <div
          className={`w-full max-w-4xl grid gap-3 sm:gap-4 ${
            (round?.options.length ?? 3) <= 3
              ? "grid-cols-3 max-w-2xl"
              : (round?.options.length ?? 4) === 4
                ? "grid-cols-2 sm:grid-cols-4 max-w-3xl"
                : "grid-cols-3 max-w-3xl"
          }`}
        >
          {(round?.options ?? []).map((opt) => {
            const isMatched = revealed && opt.id === round?.target.id;
            const isWiggling = wigglingId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={(e) => handleOptionTap(opt, e)}
                aria-label={opt.name}
                className={`h-28 sm:h-32 rounded-[2rem] ${opt.bgClass} border-[5px] ${
                  isMatched
                    ? "border-emerald-400 ring-6 ring-emerald-300 scale-105"
                    : "border-white"
                } border-b-[9px] border-b-slate-300/80 shadow-xl flex items-center justify-center active:translate-y-1 transition-all ${
                  isWiggling ? "animate-gentle-wiggle" : ""
                }`}
              >
                <span className="text-6xl sm:text-7xl leading-none drop-shadow-sm select-none">
                  {opt.emoji}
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
        totalLevels={SOMBRAS_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < SOMBRAS_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
