"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import {
  ALL_SPANISH_LETTERS,
  LETRAS_LEVELS,
  type LetrasLevelConfig,
  type LetterWordItem,
} from "@/lib/extraLevels";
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

const TILE_GRADIENTS = [
  "from-sky-400 to-blue-500 border-b-blue-700",
  "from-emerald-400 to-green-500 border-b-green-700",
  "from-amber-400 to-orange-500 border-b-orange-700",
  "from-fuchsia-400 to-purple-500 border-b-purple-700",
  "from-rose-400 to-pink-500 border-b-pink-700",
  "from-cyan-400 to-teal-500 border-b-teal-700",
];

interface LetterRound {
  item: LetterWordItem;
  letters: string[];
  choices: string[];
}

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeLetter(ch: string): string {
  const map: Record<string, string> = {
    Á: "A",
    É: "E",
    Í: "I",
    Ó: "O",
    Ú: "U",
  };
  return map[ch] ?? ch;
}

function buildLetterRound(
  cfg: LetrasLevelConfig,
  prevWord?: string
): LetterRound {
  const pool = cfg.items.filter((it) => it.word !== prevWord);
  const item = pool[Math.floor(Math.random() * pool.length)] ?? cfg.items[0];
  const letters = Array.from(item.word).map((ch) => normalizeLetter(ch));

  if (cfg.mode === "initial") {
    const target = item.letter;
    const distractorPool = shuffle(
      ALL_SPANISH_LETTERS.filter((l) => l !== target)
    );
    const choices = shuffle([target, ...distractorPool.slice(0, cfg.optionCount - 1)]);
    return { item, letters: [target], choices };
  }

  const uniqueWordLetters = Array.from(new Set(letters));
  const extraPool = shuffle(
    ALL_SPANISH_LETTERS.filter((l) => !uniqueWordLetters.includes(l))
  );
  const neededExtra = Math.max(0, cfg.optionCount - uniqueWordLetters.length);
  const choices = shuffle([
    ...uniqueWordLetters,
    ...extraPool.slice(0, neededExtra),
  ]);
  return { item, letters, choices };
}

export default function LetrasGamePage() {
  const [level, setLevel] = useState(1);
  const [round, setRound] = useState<LetterRound | null>(null);
  const [typedCount, setTypedCount] = useState(0);
  const [roundStep, setRoundStep] = useState(0);
  const [wigglingLetter, setWigglingLetter] = useState<string | null>(null);
  const [showVictory, setShowVictory] = useState(false);

  const lockedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const currentConfig =
    LETRAS_LEVELS.find((l) => l.level === level) ?? LETRAS_LEVELS[0];

  const speakRoundPrompt = useCallback(
    (cfg: LetrasLevelConfig, r: LetterRound) => {
      if (cfg.mode === "initial") {
        speak(`${r.item.word} empieza por la letra ${r.item.letter}. ¡Toca la ${r.item.letter}!`);
      } else {
        speak(`¡Vamos a escribir ${r.item.word}! Empieza por la letra ${r.letters[0]}.`);
      }
    },
    []
  );

  const startLevel = useCallback(
    (nextLevel: number, shouldSpeak = true) => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      lockedRef.current = false;
      const cfg =
        LETRAS_LEVELS.find((l) => l.level === nextLevel) ?? LETRAS_LEVELS[0];
      const firstRound = buildLetterRound(cfg);
      setLevel(cfg.level);
      setRound(firstRound);
      setTypedCount(0);
      setRoundStep(0);
      setWigglingLetter(null);
      setShowVictory(false);
      if (shouldSpeak) {
        timerRef.current = window.setTimeout(() => {
          speakRoundPrompt(cfg, firstRound);
        }, 250);
      }
    },
    [speakRoundPrompt]
  );

  useEffect(() => {
    const suggested = getSuggestedLevel("letras", LETRAS_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      stopSpeaking();
    };
  }, [startLevel]);

  const handleLetterTap = (
    letter: string,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (lockedRef.current || !round) return;
    const expected = round.letters[typedCount];

    if (letter === expected) {
      const nextTyped = typedCount + 1;
      setTypedCount(nextTyped);
      playColorNote(nextTyped - 1);

      const rect = event.currentTarget.getBoundingClientRect();
      burstConfettiAt(
        (rect.left + rect.width / 2) / window.innerWidth,
        (rect.top + rect.height / 2) / window.innerHeight
      );

      if (nextTyped >= round.letters.length) {
        lockedRef.current = true;
        const nextStep = roundStep + 1;
        setRoundStep(nextStep);

        if (nextStep >= currentConfig.goalRounds) {
          completeLevel(
            "letras",
            currentConfig.level,
            currentConfig.starsReward,
            "lettersSolved"
          );
          timerRef.current = window.setTimeout(() => {
            playVictory();
            celebrateBig();
            speakDaniLevelWin(
              currentConfig.level,
              `¡${round.item.word}!`,
              LETRAS_LEVELS.length
            );
            setShowVictory(true);
          }, 520);
        } else {
          playSuccess();
          speak(`¡Muy bien, Dani! ¡${round.item.word}!`);
          timerRef.current = window.setTimeout(() => {
            lockedRef.current = false;
            const nextRound = buildLetterRound(currentConfig, round.item.word);
            setRound(nextRound);
            setTypedCount(0);
            speakRoundPrompt(currentConfig, nextRound);
          }, 1350);
        }
      } else {
        speak(letter);
      }
    } else {
      playGentleTryAgain();
      setWigglingLetter(letter);
      window.setTimeout(() => setWigglingLetter(null), 460);
      speak(`Esa es la ${letter}. Busca la letra ${expected}.`);
    }
  };

  const wordChars = round ? Array.from(round.item.word) : [];

  return (
    <main className="safe-screen flex flex-col gap-2.5 sm:gap-3 overflow-hidden bg-gradient-to-br from-yellow-100 via-pink-100 to-sky-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="letras"
            levels={LETRAS_LEVELS}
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
            if (!round) return;
            playTap();
            speakRoundPrompt(currentConfig, round);
          }}
          className="min-h-[60px] px-5 py-2 rounded-full bg-white/95 border-4 border-white border-b-[6px] border-b-pink-300 shadow-lg flex items-center gap-3 active:translate-y-0.5 transition-transform"
        >
          <span className="text-2xl">🔤</span>
          <span className="text-lg sm:text-2xl font-black text-slate-700">
            {currentConfig.mode === "initial"
              ? "¿Con qué letra empieza?"
              : "¡Forma la palabra!"}
          </span>
          <Volume2 className="w-6 h-6 text-pink-500 animate-pulse-soft" strokeWidth={2.7} />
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

      {/* Tarjeta principal con dibujo + palabra */}
      <section className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 px-2">
        {round && (
          <button
            type="button"
            onClick={() => {
              playTap();
              speakRoundPrompt(currentConfig, round);
            }}
            className={`w-full max-w-2xl rounded-[2.5rem] ${round.item.bgClass} border-[6px] border-white shadow-2xl p-5 sm:p-7 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-7 active:scale-98 transition-transform`}
          >
            <span className="text-8xl sm:text-9xl leading-none drop-shadow-md select-none">
              {round.item.emoji}
            </span>

            <div className="flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap">
              {currentConfig.mode === "initial" ? (
                <>
                  <span
                    className={`w-14 h-16 sm:w-18 sm:h-20 rounded-2xl border-4 flex items-center justify-center text-4xl sm:text-5xl font-black shadow-md ${
                      typedCount > 0
                        ? "bg-emerald-400 border-white text-white animate-star-pop"
                        : "bg-white border-dashed border-amber-400 text-amber-500 animate-pulse-soft"
                    }`}
                  >
                    {typedCount > 0 ? round.item.letter : "?"}
                  </span>
                  <span className="text-4xl sm:text-5xl font-black tracking-wide text-slate-700">
                    {round.item.word.slice(1)}
                  </span>
                </>
              ) : (
                wordChars.map((ch, idx) => {
                  const filled = idx < typedCount;
                  const isCurrent = idx === typedCount;
                  return (
                    <span
                      key={idx}
                      className={`w-14 h-16 sm:w-18 sm:h-20 rounded-2xl border-4 flex items-center justify-center text-4xl sm:text-5xl font-black shadow-md ${
                        filled
                          ? "bg-emerald-400 border-white text-white animate-star-pop"
                          : isCurrent
                            ? "bg-white border-amber-400 text-amber-500 animate-pulse-soft"
                            : "bg-white/75 border-dashed border-slate-300 text-slate-300"
                      }`}
                    >
                      {filled ? ch : "?"}
                    </span>
                  );
                })
              )}
            </div>
          </button>
        )}

        {/* Botones gigantes de letras */}
        <div
          className={`w-full max-w-3xl grid gap-3 sm:gap-4 ${
            (round?.choices.length ?? 3) <= 3
              ? "grid-cols-3 max-w-xl"
              : (round?.choices.length ?? 4) === 4
                ? "grid-cols-4 max-w-2xl"
                : "grid-cols-3 sm:grid-cols-6 max-w-3xl"
          }`}
        >
          {(round?.choices ?? []).map((letter, idx) => {
            const isWiggling = wigglingLetter === letter;
            return (
              <button
                key={`${letter}-${idx}`}
                type="button"
                onClick={(e) => handleLetterTap(letter, e)}
                aria-label={`Letra ${letter}`}
                className={`h-22 sm:h-26 rounded-[1.75rem] bg-gradient-to-b ${TILE_GRADIENTS[idx % TILE_GRADIENTS.length]} border-[5px] border-white border-b-[9px] shadow-xl flex items-center justify-center text-white text-4xl sm:text-5xl font-black active:translate-y-1.5 transition-all ${
                  isWiggling ? "animate-gentle-wiggle" : ""
                }`}
              >
                {letter}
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
        totalLevels={LETRAS_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < LETRAS_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
