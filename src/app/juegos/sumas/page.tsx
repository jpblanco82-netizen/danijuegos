"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { SUMAS_LEVELS, type SumasLevelConfig } from "@/lib/moreLevels";
import { NUMBER_WORDS } from "@/lib/levels";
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

const CHOICE_STYLES = [
  "from-sky-400 to-blue-500 border-b-blue-700",
  "from-emerald-400 to-green-500 border-b-green-700",
  "from-amber-400 to-orange-500 border-b-orange-700",
  "from-fuchsia-400 to-purple-500 border-b-purple-700",
];

interface SumRound {
  a: number;
  b: number;
  answer: number;
  choices: number[];
}

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildSumRound(cfg: SumasLevelConfig, prevAnswer?: number): SumRound {
  let a = 1;
  let b = 1;
  let answer = 2;

  for (let attempt = 0; attempt < 8; attempt++) {
    if (cfg.op === "add") {
      answer = Math.floor(Math.random() * (cfg.maxResult - 1)) + 2;
      a = Math.floor(Math.random() * (answer - 1)) + 1;
      b = answer - a;
    } else {
      a = Math.floor(Math.random() * (cfg.maxResult - 1)) + 2;
      b = Math.floor(Math.random() * (a - 1)) + 1;
      answer = a - b;
    }
    if (answer !== prevAnswer) break;
  }

  const choiceSet = new Set<number>([answer]);
  for (const delta of shuffle([-2, -1, 1, 2, -3, 3])) {
    if (choiceSet.size >= cfg.choiceCount) break;
    const cand = answer + delta;
    if (cand >= 1 && cand <= Math.max(15, cfg.maxResult + 2)) {
      choiceSet.add(cand);
    }
  }
  let fallback = 1;
  while (choiceSet.size < cfg.choiceCount) {
    choiceSet.add(fallback);
    fallback += 1;
  }

  return {
    a,
    b,
    answer,
    choices: Array.from(choiceSet).sort((x, y) => x - y),
  };
}

export default function SumasGamePage() {
  const [level, setLevel] = useState(1);
  const [round, setRound] = useState<SumRound | null>(null);
  const [counted, setCounted] = useState<Record<string, number>>({});
  const [roundStep, setRoundStep] = useState(0);
  const [wigglingNum, setWigglingNum] = useState<number | null>(null);
  const [correctNum, setCorrectNum] = useState<number | null>(null);
  const [showVictory, setShowVictory] = useState(false);

  const lockedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const currentConfig =
    SUMAS_LEVELS.find((l) => l.level === level) ?? SUMAS_LEVELS[0];

  const speakRound = useCallback((cfg: SumasLevelConfig, r: SumRound) => {
    const wa = NUMBER_WORDS[r.a] ?? String(r.a);
    const wb = NUMBER_WORDS[r.b] ?? String(r.b);
    if (cfg.op === "add") {
      speak(`¿Cuánto es ${wa} más ${wb}?`);
    } else {
      speak(`Si tienes ${wa} y quitas ${wb}, ¿cuántos quedan?`);
    }
  }, []);

  const startLevel = useCallback(
    (nextLevel: number, shouldSpeak = true) => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      lockedRef.current = false;
      const cfg =
        SUMAS_LEVELS.find((l) => l.level === nextLevel) ?? SUMAS_LEVELS[0];
      const first = buildSumRound(cfg);
      setLevel(cfg.level);
      setRound(first);
      setCounted({});
      setRoundStep(0);
      setWigglingNum(null);
      setCorrectNum(null);
      setShowVictory(false);
      if (shouldSpeak) {
        timerRef.current = window.setTimeout(() => {
          speakRound(cfg, first);
        }, 250);
      }
    },
    [speakRound]
  );

  useEffect(() => {
    const suggested = getSuggestedLevel("sumas", SUMAS_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      stopSpeaking();
    };
  }, [startLevel]);

  const handleVisualTap = (key: string) => {
    if (lockedRef.current) return;
    if (counted[key] !== undefined) {
      playColorNote(counted[key] - 1);
      speak(NUMBER_WORDS[counted[key]] ?? String(counted[key]));
      return;
    }
    const next = Object.keys(counted).length + 1;
    setCounted((prev) => ({ ...prev, [key]: next }));
    playColorNote(next - 1);
    speak(NUMBER_WORDS[next] ?? String(next));
  };

  const handleChoiceTap = (
    num: number,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (lockedRef.current || !round) return;

    if (num === round.answer) {
      lockedRef.current = true;
      setCorrectNum(num);

      const rect = event.currentTarget.getBoundingClientRect();
      burstConfettiAt(
        (rect.left + rect.width / 2) / window.innerWidth,
        (rect.top + rect.height / 2) / window.innerHeight
      );

      const nextStep = roundStep + 1;
      setRoundStep(nextStep);
      const ansWord = NUMBER_WORDS[round.answer] ?? String(round.answer);

      if (nextStep >= currentConfig.goalRounds) {
        completeLevel(
          "sumas",
          currentConfig.level,
          currentConfig.starsReward,
          "sumsSolved"
        );
        timerRef.current = window.setTimeout(() => {
          playVictory();
          celebrateBig();
          speakDaniLevelWin(
            currentConfig.level,
            `¡Exacto! Son ${ansWord}.`,
            SUMAS_LEVELS.length
          );
          setShowVictory(true);
        }, 520);
      } else {
        playSuccess();
        speak(`¡Muy bien, Dani! Son ${ansWord}.`);
        timerRef.current = window.setTimeout(() => {
          lockedRef.current = false;
          const next = buildSumRound(currentConfig, round.answer);
          setRound(next);
          setCounted({});
          setCorrectNum(null);
          speakRound(currentConfig, next);
        }, 1250);
      }
    } else {
      playGentleTryAgain();
      setWigglingNum(num);
      window.setTimeout(() => setWigglingNum(null), 460);
      speak("Toca los dibujitos para contarlos y prueba otra vez.");
    }
  };

  return (
    <main className="safe-screen flex flex-col gap-2.5 sm:gap-3 overflow-hidden bg-gradient-to-br from-sky-100 via-amber-100 to-emerald-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="sumas"
            levels={SUMAS_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
      />

      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            if (!round) return;
            playTap();
            speakRound(currentConfig, round);
          }}
          className="min-h-[60px] px-5 py-2 rounded-full bg-white/95 border-4 border-white border-b-[6px] border-b-sky-300 shadow-lg flex items-center gap-3 active:translate-y-0.5 transition-transform"
        >
          <span className="text-2xl">{currentConfig.op === "add" ? "➕" : "➖"}</span>
          <span className="text-lg sm:text-2xl font-black text-slate-700">
            {round
              ? `${round.a} ${currentConfig.op === "add" ? "+" : "−"} ${round.b} = ?`
              : "Sumas"}
          </span>
          <Volume2 className="w-6 h-6 text-sky-500 animate-pulse-soft" strokeWidth={2.7} />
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

      {/* Escenario visual con los grupos de objetos tocables */}
      <section className="flex-1 min-h-0 w-full max-w-5xl mx-auto rounded-[2.5rem] bg-white/85 border-[6px] border-white shadow-xl p-4 sm:p-6 flex items-center justify-center gap-3 sm:gap-5 flex-wrap">
        {round && currentConfig.op === "add" ? (
          <>
            <div className="flex-1 min-w-[140px] rounded-3xl bg-sky-50 border-3 border-sky-200 p-3 flex flex-col items-center gap-2">
              <div className="flex flex-wrap items-center justify-center gap-2">
                {Array.from({ length: round.a }).map((_, i) => {
                  const key = `a-${i}`;
                  const badge = counted[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleVisualTap(key)}
                      className={`relative w-14 h-14 sm:w-18 sm:h-18 rounded-2xl border-3 flex items-center justify-center active:scale-90 transition-all ${
                        badge
                          ? "bg-yellow-50 border-amber-400 scale-105"
                          : "bg-white border-sky-100"
                      }`}
                    >
                      <span className="text-4xl sm:text-5xl leading-none">
                        {currentConfig.emoji}
                      </span>
                      {badge && (
                        <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-amber-500 text-white text-sm font-black flex items-center justify-center border-2 border-white">
                          {badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <span className="px-3 py-0.5 rounded-full bg-sky-500 text-white text-xl font-black">
                {round.a}
              </span>
            </div>

            <span className="text-5xl sm:text-6xl font-black text-amber-500">+</span>

            <div className="flex-1 min-w-[140px] rounded-3xl bg-emerald-50 border-3 border-emerald-200 p-3 flex flex-col items-center gap-2">
              <div className="flex flex-wrap items-center justify-center gap-2">
                {Array.from({ length: round.b }).map((_, i) => {
                  const key = `b-${i}`;
                  const badge = counted[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleVisualTap(key)}
                      className={`relative w-14 h-14 sm:w-18 sm:h-18 rounded-2xl border-3 flex items-center justify-center active:scale-90 transition-all ${
                        badge
                          ? "bg-yellow-50 border-amber-400 scale-105"
                          : "bg-white border-emerald-100"
                      }`}
                    >
                      <span className="text-4xl sm:text-5xl leading-none">
                        {currentConfig.emoji}
                      </span>
                      {badge && (
                        <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-amber-500 text-white text-sm font-black flex items-center justify-center border-2 border-white">
                          {badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <span className="px-3 py-0.5 rounded-full bg-emerald-500 text-white text-xl font-black">
                {round.b}
              </span>
            </div>
          </>
        ) : round ? (
          <div className="w-full rounded-3xl bg-rose-50 border-3 border-rose-200 p-4 flex flex-col items-center gap-3">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {Array.from({ length: round.a }).map((_, i) => {
                const removed = i >= round.answer;
                const key = `s-${i}`;
                const badge = counted[key];
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={removed}
                    onClick={() => handleVisualTap(key)}
                    className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-3 flex items-center justify-center transition-all ${
                      removed
                        ? "bg-slate-100 border-slate-200 opacity-35 grayscale"
                        : badge
                          ? "bg-yellow-50 border-amber-400 scale-105"
                          : "bg-white border-rose-200 active:scale-90"
                    }`}
                  >
                    <span className="text-4xl sm:text-5xl leading-none">
                      {currentConfig.emoji}
                    </span>
                    {removed && (
                      <span className="absolute text-4xl font-black text-rose-500">
                        ✕
                      </span>
                    )}
                    {!removed && badge && (
                      <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-amber-500 text-white text-sm font-black flex items-center justify-center border-2 border-white">
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <span className="text-xl sm:text-2xl font-black text-rose-700">
              {round.a} − {round.b} = ?
            </span>
          </div>
        ) : null}
      </section>

      {/* Botones gigantes de resultado */}
      <section
        className={`shrink-0 w-full max-w-3xl mx-auto grid gap-3 sm:gap-5 pb-1 ${
          (round?.choices.length ?? 3) === 4 ? "grid-cols-4" : "grid-cols-3"
        }`}
      >
        {(round?.choices ?? []).map((num, idx) => {
          const isCorrect = correctNum === num;
          const isWiggling = wigglingNum === num;
          return (
            <button
              key={num}
              type="button"
              onClick={(e) => handleChoiceTap(num, e)}
              aria-label={`Número ${num}`}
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
        totalLevels={SUMAS_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < SUMAS_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
