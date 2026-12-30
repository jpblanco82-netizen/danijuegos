"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import {
  SERIES_LEVELS,
  type SeriesLevelConfig,
  type SeriesToken,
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

interface SeriesRound {
  sequence: Array<SeriesToken | null>;
  missingIndex: number;
  answer: SeriesToken;
  choices: SeriesToken[];
}

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildSeriesRound(cfg: SeriesLevelConfig): SeriesRound {
  const [A, B, C, D] = shuffle(cfg.tokens);
  let full: SeriesToken[];
  let missingIndex: number;

  switch (cfg.patternKind) {
    case "ABAB":
      full = [A, B, A, B, A];
      missingIndex = 4;
      break;
    case "AABB":
      full = [A, A, B, B, A, A];
      missingIndex = 5;
      break;
    case "AAB":
      full = [A, A, B, A, A, B];
      missingIndex = 5;
      break;
    case "ABC":
      full = [A, B, C, A, B, C];
      missingIndex = 5;
      break;
    case "ABAC":
      full = [A, B, A, C, A, B, A];
      missingIndex = 6;
      break;
    case "MIDDLE_AB":
      full = [A, B, A, B, A, B];
      missingIndex = 3;
      break;
    case "MIDDLE_ABC":
      full = [A, B, C, A, B, C];
      missingIndex = 4;
      break;
  }

  const answer = full[missingIndex];
  const sequence: Array<SeriesToken | null> = full.map((tok, idx) =>
    idx === missingIndex ? null : tok
  );

  const pool = [A, B, C, D].filter((t) => t.emoji !== answer.emoji);
  const choices = shuffle([answer, ...pool.slice(0, cfg.choiceCount - 1)]);

  return { sequence, missingIndex, answer, choices };
}

export default function SeriesGamePage() {
  const [level, setLevel] = useState(1);
  const [round, setRound] = useState<SeriesRound | null>(null);
  const [roundStep, setRoundStep] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wigglingEmoji, setWigglingEmoji] = useState<string | null>(null);
  const [showVictory, setShowVictory] = useState(false);

  const lockedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const currentConfig =
    SERIES_LEVELS.find((l) => l.level === level) ?? SERIES_LEVELS[0];

  const startLevel = useCallback((nextLevel: number, shouldSpeak = true) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    lockedRef.current = false;
    const cfg =
      SERIES_LEVELS.find((l) => l.level === nextLevel) ?? SERIES_LEVELS[0];
    setLevel(cfg.level);
    setRound(buildSeriesRound(cfg));
    setRoundStep(0);
    setSolved(false);
    setWigglingEmoji(null);
    setShowVictory(false);
    if (shouldSpeak) {
      speak(`Nivel ${cfg.level}. ¿Cuál falta en el trenecito?`);
    }
  }, []);

  useEffect(() => {
    const suggested = getSuggestedLevel("series", SERIES_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      stopSpeaking();
    };
  }, [startLevel]);

  const handleChoiceTap = (
    choice: SeriesToken,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (lockedRef.current || !round) return;

    if (choice.emoji === round.answer.emoji) {
      lockedRef.current = true;
      setSolved(true);

      const rect = event.currentTarget.getBoundingClientRect();
      burstConfettiAt(
        (rect.left + rect.width / 2) / window.innerWidth,
        (rect.top + rect.height / 2) / window.innerHeight
      );

      const nextStep = roundStep + 1;
      setRoundStep(nextStep);

      if (nextStep >= currentConfig.goalRounds) {
        completeLevel(
          "series",
          currentConfig.level,
          currentConfig.starsReward,
          "seriesSolved"
        );
        timerRef.current = window.setTimeout(() => {
          playVictory();
          celebrateBig();
          speakDaniLevelWin(
            currentConfig.level,
            `¡Serie completada con ${choice.name}!`,
            SERIES_LEVELS.length
          );
          setShowVictory(true);
        }, 560);
      } else {
        playSuccess();
        speak(`¡Muy bien, Dani! Seguía ${choice.name}.`);
        timerRef.current = window.setTimeout(() => {
          lockedRef.current = false;
          setSolved(false);
          setRound(buildSeriesRound(currentConfig));
          speak("¿Cuál falta ahora?");
        }, 1250);
      }
    } else {
      playGentleTryAgain();
      setWigglingEmoji(choice.emoji);
      window.setTimeout(() => setWigglingEmoji(null), 460);
      speak("Fíjate en el orden de los dibujos y prueba otra vez.");
    }
  };

  return (
    <main className="safe-screen flex flex-col gap-2.5 sm:gap-3 overflow-hidden bg-gradient-to-br from-amber-100 via-rose-100 to-violet-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="series"
            levels={SERIES_LEVELS}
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
            speak("¿Cuál falta en el trenecito?");
          }}
          className="min-h-[60px] px-5 py-2 rounded-full bg-white/95 border-4 border-white border-b-[6px] border-b-rose-300 shadow-lg flex items-center gap-3 active:translate-y-0.5 transition-transform"
        >
          <span className="text-2xl">🚂</span>
          <span className="text-lg sm:text-2xl font-black text-slate-700">
            ¿Cuál falta en la serie?
          </span>
          <Volume2 className="w-6 h-6 text-rose-500 animate-pulse-soft" strokeWidth={2.7} />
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

      {/* Tren de vagones con la secuencia */}
      <section className="flex-1 min-h-0 flex flex-col items-center justify-center gap-6 px-2">
        <div className="w-full max-w-5xl rounded-[2.5rem] bg-white/85 border-[6px] border-white shadow-xl p-4 sm:p-7 flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
          {(round?.sequence ?? []).map((tok, idx) => {
            const isMissing = tok === null;
            const display = isMissing && solved ? round?.answer ?? null : tok;
            return (
              <div key={idx} className="flex items-center gap-2 sm:gap-3">
                <div
                  className={`relative w-20 h-22 sm:w-28 sm:h-30 rounded-[1.75rem] border-[5px] flex items-center justify-center shadow-lg transition-all ${
                    isMissing && !solved
                      ? "bg-amber-50 border-dashed border-amber-400 animate-pulse-soft"
                      : isMissing && solved
                        ? `${display?.bgClass ?? "bg-emerald-100"} border-emerald-400 ring-6 ring-emerald-200 animate-star-pop`
                        : `${display?.bgClass ?? "bg-slate-100"} border-white`
                  }`}
                >
                  {display ? (
                    <span className="text-5xl sm:text-6xl leading-none select-none drop-shadow-sm">
                      {display.emoji}
                    </span>
                  ) : (
                    <span className="text-4xl sm:text-5xl font-black text-amber-500">
                      ?
                    </span>
                  )}
                  {/* Rueditas de vagón */}
                  <span className="pointer-events-none absolute -bottom-3 left-3 w-4 h-4 rounded-full bg-slate-700 border-2 border-slate-300" />
                  <span className="pointer-events-none absolute -bottom-3 right-3 w-4 h-4 rounded-full bg-slate-700 border-2 border-slate-300" />
                </div>
                {idx < (round?.sequence.length ?? 0) - 1 && (
                  <span className="w-3 sm:w-4 h-2 rounded-full bg-slate-400/70 shrink-0" />
                )}
              </div>
            );
          })}
        </div>

        {/* Botones de respuesta */}
        <div
          className={`w-full max-w-3xl grid gap-3 sm:gap-5 ${
            (round?.choices.length ?? 3) === 2
              ? "grid-cols-2 max-w-lg"
              : (round?.choices.length ?? 3) === 4
                ? "grid-cols-4"
                : "grid-cols-3 max-w-2xl"
          }`}
        >
          {(round?.choices ?? []).map((choice) => {
            const isCorrect = solved && choice.emoji === round?.answer.emoji;
            const isWiggling = wigglingEmoji === choice.emoji;
            return (
              <button
                key={choice.emoji}
                type="button"
                onClick={(e) => handleChoiceTap(choice, e)}
                aria-label={choice.name}
                className={`h-28 sm:h-34 rounded-[2rem] ${choice.bgClass} border-[5px] ${
                  isCorrect
                    ? "border-emerald-400 ring-6 ring-emerald-300 scale-105"
                    : "border-white"
                } border-b-[10px] border-b-slate-300/80 shadow-xl flex items-center justify-center active:translate-y-1.5 transition-all ${
                  isWiggling ? "animate-gentle-wiggle" : ""
                }`}
              >
                <span className="text-6xl sm:text-7xl leading-none drop-shadow-sm select-none">
                  {choice.emoji}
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
        totalLevels={SERIES_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < SERIES_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
