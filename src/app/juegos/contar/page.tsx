"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import {
  COUNTING_LEVELS,
  NUMBER_WORDS,
  type CountingLevelConfig,
} from "@/lib/levels";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playColorNote,
  playGentleTryAgain,
  playSuccess,
  playTap,
  playVictory,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt, celebrateBig } from "@/lib/confetti";

interface CountingTheme {
  emoji: string;
  singular: string;
  plural: string;
  distractorEmoji: string;
  distractorPlural: string;
  sceneClass: string;
}

const THEMES: CountingTheme[] = [
  { emoji: "🐥", singular: "un pollito", plural: "pollitos", distractorEmoji: "🐸", distractorPlural: "ranas", sceneClass: "from-lime-100 to-emerald-100" },
  { emoji: "🦋", singular: "una mariposa", plural: "mariposas", distractorEmoji: "🐝", distractorPlural: "abejas", sceneClass: "from-sky-100 to-indigo-100" },
  { emoji: "🍓", singular: "una fresa", plural: "fresas", distractorEmoji: "🍌", distractorPlural: "plátanos", sceneClass: "from-rose-100 to-pink-100" },
  { emoji: "🐢", singular: "una tortuga", plural: "tortugas", distractorEmoji: "🦀", distractorPlural: "cangrejos", sceneClass: "from-emerald-100 to-teal-100" },
  { emoji: "🐠", singular: "un pez", plural: "peces", distractorEmoji: "🐙", distractorPlural: "pulpos", sceneClass: "from-cyan-100 to-sky-100" },
  { emoji: "🚗", singular: "un coche", plural: "coches", distractorEmoji: "✈️", distractorPlural: "aviones", sceneClass: "from-amber-100 to-orange-100" },
  { emoji: "🦕", singular: "un dinosaurio", plural: "dinosaurios", distractorEmoji: "🐘", distractorPlural: "elefantes", sceneClass: "from-violet-100 to-purple-100" },
  { emoji: "🐶", singular: "un perrito", plural: "perritos", distractorEmoji: "🐱", distractorPlural: "gatitos", sceneClass: "from-yellow-100 to-amber-100" },
  { emoji: "🍎", singular: "una manzana", plural: "manzanas", distractorEmoji: "🍊", distractorPlural: "naranjas", sceneClass: "from-red-100 to-orange-100" },
  { emoji: "🚀", singular: "un cohete", plural: "cohetes", distractorEmoji: "🌙", distractorPlural: "lunas", sceneClass: "from-indigo-100 to-sky-100" },
];

const CHOICE_STYLES = [
  "from-sky-400 to-blue-500 border-b-blue-700",
  "from-emerald-400 to-green-500 border-b-green-700",
  "from-amber-400 to-orange-500 border-b-orange-700",
  "from-fuchsia-400 to-purple-500 border-b-purple-700",
];

interface StageItem {
  id: string;
  emoji: string;
  isTarget: boolean;
}

interface CountingRound {
  count: number;
  theme: CountingTheme;
  items: StageItem[];
  choices: number[];
  hasDistractors: boolean;
}

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildCountingRound(
  config: CountingLevelConfig,
  prevCount?: number,
  prevEmoji?: string
): CountingRound {
  let count =
    Math.floor(Math.random() * (config.maxCount - config.minCount + 1)) +
    config.minCount;
  if (count === prevCount && config.maxCount > config.minCount) {
    count = count < config.maxCount ? count + 1 : config.minCount;
  }

  const themePool = THEMES.filter((t) => t.emoji !== prevEmoji);
  const theme =
    themePool[Math.floor(Math.random() * themePool.length)] ?? THEMES[0];

  const targetItems: StageItem[] = Array.from({ length: count }, (_, idx) => ({
    id: `t-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    emoji: theme.emoji,
    isTarget: true,
  }));

  const distractorItems: StageItem[] = Array.from(
    { length: config.distractors },
    (_, idx) => ({
      id: `d-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      emoji: theme.distractorEmoji,
      isTarget: false,
    })
  );

  const items =
    config.distractors > 0
      ? shuffle([...targetItems, ...distractorItems])
      : targetItems;

  const choiceSet = new Set<number>([count]);
  const offsets = [-2, -1, 1, 2, -3, 3];
  for (const offset of shuffle(offsets)) {
    if (choiceSet.size >= config.choiceCount) break;
    const candidate = count + offset;
    if (candidate >= 1 && candidate <= Math.max(10, config.maxCount)) {
      choiceSet.add(candidate);
    }
  }
  let fallback = 1;
  while (choiceSet.size < config.choiceCount) {
    choiceSet.add(fallback);
    fallback += 1;
  }

  const choices = Array.from(choiceSet).sort((a, b) => a - b);

  return {
    count,
    theme,
    items,
    choices,
    hasDistractors: config.distractors > 0,
  };
}

export default function ContarGamePage() {
  const [level, setLevel] = useState(1);
  const [round, setRound] = useState<CountingRound | null>(null);
  const [countedOrder, setCountedOrder] = useState<Record<string, number>>({});
  const [wigglingItemId, setWigglingItemId] = useState<string | null>(null);
  const [wigglingChoice, setWigglingChoice] = useState<number | null>(null);
  const [correctChoice, setCorrectChoice] = useState<number | null>(null);
  const [roundStep, setRoundStep] = useState(0);
  const [showVictory, setShowVictory] = useState(false);

  const isLockedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const currentConfig =
    COUNTING_LEVELS.find((l) => l.level === level) ?? COUNTING_LEVELS[0];

  const speakPrompt = useCallback((r: CountingRound) => {
    if (r.hasDistractors) {
      speak(`Cuenta solo los ${r.theme.plural}. ¿Cuántos hay?`);
    } else {
      speak(`¿Cuántos ${r.theme.plural} hay? Tócalos para contar.`);
    }
  }, []);

  const startLevel = useCallback(
    (nextLevel: number, shouldSpeak = true) => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      isLockedRef.current = false;
      const cfg =
        COUNTING_LEVELS.find((l) => l.level === nextLevel) ?? COUNTING_LEVELS[0];
      const nextRound = buildCountingRound(cfg);
      setLevel(cfg.level);
      setRound(nextRound);
      setCountedOrder({});
      setWigglingChoice(null);
      setCorrectChoice(null);
      setRoundStep(0);
      setShowVictory(false);
      if (shouldSpeak) {
        timerRef.current = window.setTimeout(() => {
          speakPrompt(nextRound);
        }, 250);
      }
    },
    [speakPrompt]
  );

  useEffect(() => {
    const suggested = getSuggestedLevel("contar", COUNTING_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      stopSpeaking();
    };
  }, [startLevel]);

  const handleItemTap = (item: StageItem) => {
    if (isLockedRef.current || !round) return;

    if (!item.isTarget) {
      playGentleTryAgain();
      setWigglingItemId(item.id);
      window.setTimeout(() => setWigglingItemId(null), 450);
      speak(`¡Cuenta solo los ${round.theme.plural}!`);
      return;
    }

    const existingNumber = countedOrder[item.id];
    if (existingNumber !== undefined) {
      playColorNote(existingNumber - 1);
      speak(NUMBER_WORDS[existingNumber]);
      return;
    }

    const nextCount = Object.keys(countedOrder).length + 1;
    setCountedOrder((prev) => ({ ...prev, [item.id]: nextCount }));
    playColorNote(nextCount - 1);
    speak(NUMBER_WORDS[nextCount]);
  };

  const handleChoiceTap = (
    num: number,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (isLockedRef.current || !round) return;

    if (num === round.count) {
      isLockedRef.current = true;
      setCorrectChoice(num);

      const rect = event.currentTarget.getBoundingClientRect();
      const xRatio = (rect.left + rect.width / 2) / window.innerWidth;
      const yRatio = (rect.top + rect.height / 2) / window.innerHeight;

      playSuccess();
      burstConfettiAt(xRatio, yRatio);

      const phrase =
        round.count === 1
          ? `¡Muy bien, Dani! Hay ${round.theme.singular}.`
          : `¡Muy bien, Dani! Hay ${NUMBER_WORDS[round.count]} ${round.theme.plural}.`;

      const winExtra =
        round.count === 1
          ? `¡Hay ${round.theme.singular}!`
          : `¡Hay ${NUMBER_WORDS[round.count]} ${round.theme.plural}!`;

      const nextStep = roundStep + 1;
      setRoundStep(nextStep);

      if (nextStep >= currentConfig.goalRounds) {
        completeLevel(
          "contar",
          currentConfig.level,
          currentConfig.starsReward,
          "countingWins"
        );
        timerRef.current = window.setTimeout(() => {
          playVictory();
          celebrateBig();
          speakDaniLevelWin(currentConfig.level, winExtra);
          setShowVictory(true);
        }, 420);
      } else {
        speak(phrase);
        timerRef.current = window.setTimeout(() => {
          isLockedRef.current = false;
          const nextRound = buildCountingRound(
            currentConfig,
            round.count,
            round.theme.emoji
          );
          setRound(nextRound);
          setCountedOrder({});
          setCorrectChoice(null);
          speakPrompt(nextRound);
        }, 1550);
      }
    } else {
      playGentleTryAgain();
      setWigglingChoice(num);
      window.setTimeout(() => setWigglingChoice(null), 480);
      speak(
        `Ese es el ${NUMBER_WORDS[num]}. ¡Toca los ${round.theme.plural} para contarlos!`
      );
    }
  };

  const itemTotal = round?.items.length ?? 0;
  const denseItems = itemTotal >= 11;
  const compactItems = itemTotal >= 8 && itemTotal < 11;

  return (
    <main className="safe-screen flex flex-col gap-2.5 sm:gap-3 overflow-hidden bg-gradient-to-br from-emerald-100 via-yellow-100 to-sky-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="contar"
            levels={COUNTING_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
      />

      {/* Consigna visual + progreso */}
      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            if (!round) return;
            playTap();
            speakPrompt(round);
          }}
          aria-label="Repetir pregunta"
          className="min-h-[64px] px-5 py-2 rounded-full bg-white/95 border-4 border-white border-b-[6px] border-b-emerald-300 shadow-lg flex items-center gap-3 active:translate-y-0.5 transition-transform"
        >
          <span className="text-4xl leading-none">{round?.theme.emoji ?? "🐥"}</span>
          <span className="text-xl sm:text-2xl font-black text-slate-700">
            {round?.hasDistractors ? "¿Cuántos de estos?" : "¿Cuántos hay?"}
          </span>
          <Volume2
            className="w-6 h-6 text-emerald-500 animate-pulse-soft"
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

      {/* Escenario con elementos interactivos para tocar y contar */}
      <section
        className={`flex-1 min-h-0 w-full max-w-5xl mx-auto rounded-[2.5rem] bg-gradient-to-br ${round?.theme.sceneClass ?? "from-lime-100 to-emerald-100"} border-[6px] border-white shadow-xl p-3 sm:p-5 flex items-center justify-center`}
      >
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 max-w-4xl">
          {(round?.items ?? []).map((item, idx) => {
            const badgeNum = countedOrder[item.id];
            const isCounted = badgeNum !== undefined;
            const isWiggling = wigglingItemId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleItemTap(item)}
                aria-label={`Dibujo ${idx + 1}`}
                className={`relative rounded-[1.75rem] border-4 shadow-lg flex items-center justify-center transition-all active:scale-90 ${
                  denseItems
                    ? "w-16 h-16 sm:w-20 sm:h-20"
                    : compactItems
                      ? "w-20 h-20 sm:w-24 sm:h-24"
                      : "w-24 h-24 sm:w-28 sm:h-28"
                } ${
                  isCounted
                    ? "bg-yellow-50 border-amber-400 ring-4 ring-yellow-300/70 scale-105"
                    : "bg-white/90 border-white hover:scale-105"
                } ${isWiggling ? "animate-gentle-wiggle" : ""}`}
              >
                <span
                  className={`leading-none select-none ${
                    denseItems
                      ? "text-4xl sm:text-5xl"
                      : compactItems
                        ? "text-5xl sm:text-6xl"
                        : "text-6xl sm:text-7xl"
                  }`}
                >
                  {item.emoji}
                </span>

                {isCounted && (
                  <span className="absolute -top-2.5 -right-2.5 w-10 h-10 rounded-full bg-gradient-to-b from-amber-400 to-orange-500 border-3 border-white text-white text-xl font-black flex items-center justify-center shadow-md animate-star-pop">
                    {badgeNum}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Botones gigantes de respuesta numérica (2, 3 o 4 según nivel) */}
      <section
        className={`shrink-0 w-full max-w-3xl mx-auto grid gap-3 sm:gap-5 pb-1 ${
          (round?.choices.length ?? 3) === 2
            ? "grid-cols-2 max-w-xl"
            : (round?.choices.length ?? 3) === 4
              ? "grid-cols-4"
              : "grid-cols-3"
        }`}
      >
        {(round?.choices ?? []).map((num, idx) => {
          const isWiggling = wigglingChoice === num;
          const isCorrect = correctChoice === num;
          return (
            <button
              key={num}
              type="button"
              onClick={(e) => handleChoiceTap(num, e)}
              aria-label={`Número ${NUMBER_WORDS[num]}`}
              className={`h-[80px] sm:h-[92px] rounded-[1.75rem] bg-gradient-to-b ${CHOICE_STYLES[idx % CHOICE_STYLES.length]} border-[5px] ${
                isCorrect
                  ? "border-yellow-200 ring-8 ring-yellow-300 scale-105"
                  : "border-white"
              } border-b-[9px] shadow-xl flex items-center justify-center text-white text-4xl sm:text-5xl font-black active:translate-y-1.5 transition-all ${
                isWiggling ? "animate-gentle-wiggle" : ""
              }`}
            >
              {num}
            </button>
          );
        })}
      </section>

      <CelebrationOverlay
        visible={showVictory}
        starsEarned={currentConfig.starsReward}
        emoji={currentConfig.emoji}
        level={currentConfig.level}
        totalLevels={COUNTING_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < COUNTING_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
