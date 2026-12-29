"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Search, Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import {
  INTRUSO_LEVELS,
  type IntrusoLevelConfig,
  type RoundTemplate,
} from "@/lib/levels";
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

interface CardOption {
  id: string;
  emoji: string;
  name: string;
  isOdd: boolean;
  bgClass: string;
  wiggling: boolean;
  found: boolean;
}

function buildRound(
  config: IntrusoLevelConfig,
  lastSameEmoji?: string
): { options: CardOption[]; template: RoundTemplate } {
  const candidates = config.templates.filter((t) => t.sameEmoji !== lastSameEmoji);
  const template =
    candidates[Math.floor(Math.random() * candidates.length)] ?? config.templates[0];

  const oddIndex = Math.floor(Math.random() * config.cardCount);
  const options: CardOption[] = Array.from({ length: config.cardCount }, (_, idx) => {
    const isOdd = idx === oddIndex;
    return {
      id: `opt-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      emoji: isOdd ? template.oddEmoji : template.sameEmoji,
      name: isOdd ? template.oddName : template.sameName,
      isOdd,
      bgClass: template.bgClass,
      wiggling: false,
      found: false,
    };
  });

  return { options, template };
}

export default function IntrusoGamePage() {
  const [level, setLevel] = useState(1);
  const [roundData, setRoundData] = useState<{
    options: CardOption[];
    template: RoundTemplate;
  } | null>(null);
  const [roundStep, setRoundStep] = useState(0);
  const [showVictory, setShowVictory] = useState(false);

  const isLockedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const currentConfig =
    INTRUSO_LEVELS.find((l) => l.level === level) ?? INTRUSO_LEVELS[0];

  const startLevel = useCallback((nextLevel: number, shouldSpeak = true) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    isLockedRef.current = false;
    const cfg =
      INTRUSO_LEVELS.find((l) => l.level === nextLevel) ?? INTRUSO_LEVELS[0];
    setLevel(cfg.level);
    setRoundStep(0);
    setShowVictory(false);
    setRoundData(buildRound(cfg));
    if (shouldSpeak) {
      speak(`Nivel ${cfg.level}: ${cfg.title}. ¿Cuál es diferente?`);
    }
  }, []);

  useEffect(() => {
    const suggested = getSuggestedLevel("intruso", INTRUSO_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      stopSpeaking();
    };
  }, [startLevel]);

  const handleOptionTap = (
    option: CardOption,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (isLockedRef.current || !roundData) return;

    if (option.isOdd) {
      isLockedRef.current = true;
      const rect = event.currentTarget.getBoundingClientRect();
      const xRatio = (rect.left + rect.width / 2) / window.innerWidth;
      const yRatio = (rect.top + rect.height / 2) / window.innerHeight;

      setRoundData((prev) =>
        prev
          ? {
              ...prev,
              options: prev.options.map((o) =>
                o.id === option.id ? { ...o, found: true } : o
              ),
            }
          : prev
      );

      playSuccess();
      burstConfettiAt(xRatio, yRatio);

      const nextStep = roundStep + 1;
      setRoundStep(nextStep);

      if (nextStep >= currentConfig.goalRounds) {
        completeLevel(
          "intruso",
          currentConfig.level,
          currentConfig.starsReward,
          "intrusosFound"
        );
        timerRef.current = window.setTimeout(() => {
          playVictory();
          celebrateBig();
          speakDaniLevelWin(
            currentConfig.level,
            `¡Encontraste el ${option.name}!`
          );
          setShowVictory(true);
        }, 420);
      } else {
        speak(`¡Muy bien, Dani! El ${option.name} es diferente.`);
        timerRef.current = window.setTimeout(() => {
          isLockedRef.current = false;
          setRoundData(buildRound(currentConfig, roundData.template.sameEmoji));
          speak("¿Cuál es diferente?");
        }, 1400);
      }
    } else {
      playGentleTryAgain();
      setRoundData((prev) =>
        prev
          ? {
              ...prev,
              options: prev.options.map((o) =>
                o.id === option.id ? { ...o, wiggling: true } : o
              ),
            }
          : prev
      );
      window.setTimeout(() => {
        setRoundData((prev) =>
          prev
            ? {
                ...prev,
                options: prev.options.map((o) =>
                  o.id === option.id ? { ...o, wiggling: false } : o
                ),
              }
            : prev
        );
      }, 480);

      speak(
        `Esos son ${roundData.template.sameName}. ¡Busca el que es diferente!`
      );
    }
  };

  return (
    <main className="safe-screen flex flex-col gap-2.5 sm:gap-3 overflow-hidden bg-gradient-to-br from-violet-100 via-fuchsia-100 to-amber-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="intruso"
            levels={INTRUSO_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
      />

      {/* Consigna + progreso de objetivo */}
      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playTap();
            speak("¿Cuál es diferente?");
          }}
          aria-label="Repetir pregunta: ¿Cuál es diferente?"
          className="min-h-[64px] px-5 py-2 rounded-full bg-white/95 border-4 border-white border-b-[6px] border-b-purple-300 shadow-lg flex items-center gap-3 active:translate-y-0.5 transition-transform"
        >
          <span className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
            <Search className="w-6 h-6" strokeWidth={2.8} />
          </span>
          <span className="text-xl sm:text-2xl font-black text-slate-700">
            ¿Cuál es diferente?
          </span>
          <Volume2
            className="w-6 h-6 text-purple-500 animate-pulse-soft"
            strokeWidth={2.7}
          />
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

      {/* Cuadrícula adaptable */}
      <section className="flex-1 min-h-0 w-full mx-auto flex items-center justify-center py-1">
        <div
          className={`w-full h-full grid gap-3 sm:gap-5 ${currentConfig.gridClass}`}
        >
          {(roundData?.options ?? []).map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={(e) => handleOptionTap(option, e)}
              aria-label={option.name}
              className={`relative rounded-[2rem] ${option.bgClass} border-[5px] ${
                option.found
                  ? "border-emerald-400 ring-6 ring-emerald-300/60 scale-105"
                  : "border-white"
              } border-b-[9px] border-b-slate-300/80 shadow-xl flex items-center justify-center active:translate-y-1 transition-all ${
                option.wiggling ? "animate-gentle-wiggle" : ""
              }`}
            >
              <span
                className={`leading-none drop-shadow-sm select-none ${currentConfig.emojiSizeClass}`}
              >
                {option.emoji}
              </span>

              {option.found && (
                <span className="absolute top-2 right-3 text-3xl sm:text-4xl animate-star-pop">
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
        totalLevels={INTRUSO_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < INTRUSO_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
