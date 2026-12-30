"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { ECO_LEVELS, type EcoLevelConfig } from "@/lib/moreLevels";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playGentleTryAgain,
  playSuccess,
  playTap,
  playVictory,
  playXylophoneNote,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt, celebrateBig } from "@/lib/confetti";

interface EcoPad {
  index: number;
  emoji: string;
  label: string;
  freq: number;
  idleBg: string;
  litBg: string;
  borderBottom: string;
}

const ALL_PADS: EcoPad[] = [
  { index: 0, emoji: "🐶", label: "Rojo", freq: 523.25, idleBg: "from-rose-400 to-red-500", litBg: "from-rose-200 to-red-300", borderBottom: "border-b-red-700" },
  { index: 1, emoji: "🐸", label: "Verde", freq: 587.33, idleBg: "from-emerald-400 to-green-500", litBg: "from-lime-200 to-emerald-300", borderBottom: "border-b-green-700" },
  { index: 2, emoji: "🐥", label: "Amarillo", freq: 659.25, idleBg: "from-yellow-300 to-amber-400", litBg: "from-yellow-100 to-amber-200", borderBottom: "border-b-amber-600" },
  { index: 3, emoji: "🐳", label: "Azul", freq: 783.99, idleBg: "from-sky-400 to-blue-500", litBg: "from-sky-200 to-blue-300", borderBottom: "border-b-blue-700" },
  { index: 4, emoji: "🦄", label: "Morado", freq: 880.0, idleBg: "from-violet-400 to-purple-500", litBg: "from-violet-200 to-purple-300", borderBottom: "border-b-purple-700" },
  { index: 5, emoji: "🦊", label: "Naranja", freq: 1046.5, idleBg: "from-orange-400 to-amber-500", litBg: "from-orange-200 to-amber-300", borderBottom: "border-b-orange-700" },
];

function createSequence(length: number, padCount: number): number[] {
  const seq: number[] = [];
  for (let i = 0; i < length; i++) {
    let pick = Math.floor(Math.random() * padCount);
    if (i > 0 && pick === seq[i - 1] && Math.random() < 0.65) {
      pick = (pick + 1) % padCount;
    }
    seq.push(pick);
  }
  return seq;
}

export default function EcoGamePage() {
  const [level, setLevel] = useState(1);
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerStep, setPlayerStep] = useState(0);
  const [roundStep, setRoundStep] = useState(0);
  const [isShowing, setIsShowing] = useState(false);
  const [litPad, setLitPad] = useState<number | null>(null);
  const [showVictory, setShowVictory] = useState(false);

  const timersRef = useRef<number[]>([]);
  const wonRef = useRef(false);

  const currentConfig: EcoLevelConfig =
    ECO_LEVELS.find((l) => l.level === level) ?? ECO_LEVELS[0];
  const visiblePads = ALL_PADS.slice(0, currentConfig.padCount);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const playSequence = useCallback(
    (seq: number[], tempoMs: number) => {
      clearTimers();
      setIsShowing(true);
      setPlayerStep(0);
      setLitPad(null);

      seq.forEach((padIdx, step) => {
        const startAt = 450 + step * tempoMs;
        const tOn = window.setTimeout(() => {
          setLitPad(padIdx);
          const pad = ALL_PADS[padIdx];
          if (pad) playXylophoneNote(pad.freq);
        }, startAt);
        const tOff = window.setTimeout(() => {
          setLitPad(null);
        }, startAt + Math.floor(tempoMs * 0.62));
        timersRef.current.push(tOn, tOff);
      });

      const tDone = window.setTimeout(() => {
        setIsShowing(false);
      }, 450 + seq.length * tempoMs + 120);
      timersRef.current.push(tDone);
    },
    [clearTimers]
  );

  const startLevel = useCallback(
    (nextLevel: number, shouldSpeak = true) => {
      clearTimers();
      wonRef.current = false;
      const cfg =
        ECO_LEVELS.find((l) => l.level === nextLevel) ?? ECO_LEVELS[0];
      const seq = createSequence(cfg.startLength, cfg.padCount);
      setLevel(cfg.level);
      setSequence(seq);
      setRoundStep(0);
      setPlayerStep(0);
      setShowVictory(false);

      if (shouldSpeak) {
        speak(`Nivel ${cfg.level}. ¡Mira las luces y repite la música!`);
      }
      const startTimer = window.setTimeout(() => {
        playSequence(seq, cfg.tempoMs);
      }, shouldSpeak ? 900 : 250);
      timersRef.current.push(startTimer);
    },
    [clearTimers, playSequence]
  );

  useEffect(() => {
    const suggested = getSuggestedLevel("eco", ECO_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      clearTimers();
      stopSpeaking();
    };
  }, [startLevel, clearTimers]);

  const handlePadTap = (
    pad: EcoPad,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (isShowing || wonRef.current || sequence.length === 0) return;

    playXylophoneNote(pad.freq);
    setLitPad(pad.index);
    const tOff = window.setTimeout(() => setLitPad(null), 220);
    timersRef.current.push(tOff);

    if (pad.index === sequence[playerStep]) {
      const rect = event.currentTarget.getBoundingClientRect();
      burstConfettiAt(
        (rect.left + rect.width / 2) / window.innerWidth,
        (rect.top + rect.height / 2) / window.innerHeight
      );

      const nextPlayerStep = playerStep + 1;
      setPlayerStep(nextPlayerStep);

      if (nextPlayerStep >= sequence.length) {
        const nextRound = roundStep + 1;
        setRoundStep(nextRound);

        if (nextRound >= currentConfig.roundsInLevel) {
          wonRef.current = true;
          completeLevel(
            "eco",
            currentConfig.level,
            currentConfig.starsReward,
            "echoSolved"
          );
          const tWin = window.setTimeout(() => {
            playVictory();
            celebrateBig();
            speakDaniLevelWin(
              currentConfig.level,
              "¡Qué oído musical tan increíble!",
              ECO_LEVELS.length
            );
            setShowVictory(true);
          }, 480);
          timersRef.current.push(tWin);
        } else {
          playSuccess();
          setIsShowing(true);
          const nextSeq = createSequence(
            currentConfig.startLength + nextRound,
            currentConfig.padCount
          );
          setSequence(nextSeq);
          const tNext = window.setTimeout(() => {
            playSequence(nextSeq, currentConfig.tempoMs);
          }, 900);
          timersRef.current.push(tNext);
        }
      }
    } else {
      playGentleTryAgain();
      speak("¡Casi! Mira otra vez las luces.");
      const tRetry = window.setTimeout(() => {
        playSequence(sequence, currentConfig.tempoMs);
      }, 950);
      timersRef.current.push(tRetry);
    }
  };

  return (
    <main className="safe-screen flex flex-col gap-2.5 sm:gap-3 overflow-hidden bg-gradient-to-br from-indigo-100 via-fuchsia-100 to-amber-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="eco"
            levels={ECO_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
        rightExtra={
          <button
            type="button"
            disabled={isShowing}
            onClick={() => {
              playTap();
              playSequence(sequence, currentConfig.tempoMs);
            }}
            aria-label="Volver a escuchar la secuencia"
            className={`w-[64px] h-[64px] rounded-3xl border-4 border-white border-b-[6px] shadow-lg flex items-center justify-center transition-all ${
              isShowing
                ? "bg-slate-200 border-b-slate-300 text-slate-400"
                : "bg-gradient-to-b from-amber-300 to-orange-400 border-b-orange-600 text-white active:translate-y-1"
            }`}
          >
            <RotateCcw className="w-8 h-8" strokeWidth={2.8} />
          </button>
        }
      />

      {/* Estado visual: Escucha / Tu turno + progreso */}
      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            if (!isShowing) playSequence(sequence, currentConfig.tempoMs);
          }}
          className={`min-h-[58px] px-5 py-2 rounded-full border-4 border-white shadow-lg flex items-center gap-2.5 font-black text-lg sm:text-2xl transition-colors ${
            isShowing
              ? "bg-amber-300 text-amber-950"
              : "bg-emerald-400 text-white animate-pulse-soft"
          }`}
        >
          <span>{isShowing ? "👀 ¡Mira y escucha!" : "👆 ¡Tu turno!"}</span>
          <Volume2 className="w-6 h-6" strokeWidth={2.7} />
        </button>

        <div className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/90 border-2 border-white shadow-sm">
          {sequence.map((_, i) => (
            <span
              key={i}
              className={`w-4 h-4 rounded-full transition-all ${
                i < playerStep
                  ? "bg-emerald-400 scale-110"
                  : "bg-slate-200"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/85 border-2 border-white shadow-sm">
          {Array.from({ length: currentConfig.roundsInLevel }).map((_, i) => (
            <span
              key={i}
              className={`text-xl ${
                i < roundStep ? "scale-110" : "opacity-25 grayscale"
              }`}
            >
              ⭐
            </span>
          ))}
        </div>
      </div>

      {/* Botones musicales luminosos */}
      <section className="flex-1 min-h-0 w-full max-w-4xl mx-auto flex items-center justify-center py-2">
        <div
          className={`w-full h-full grid gap-3 sm:gap-5 ${
            visiblePads.length <= 4
              ? "grid-cols-2 grid-rows-2 max-w-2xl"
              : "grid-cols-2 sm:grid-cols-3 grid-rows-3 sm:grid-rows-2 max-w-4xl"
          }`}
        >
          {visiblePads.map((pad) => {
            const isLit = litPad === pad.index;
            return (
              <button
                key={pad.index}
                type="button"
                disabled={isShowing}
                onClick={(e) => handlePadTap(pad, e)}
                aria-label={`Botón ${pad.label}`}
                className={`rounded-[2.25rem] bg-gradient-to-b ${
                  isLit ? pad.litBg : pad.idleBg
                } border-[6px] ${
                  isLit
                    ? "border-yellow-200 ring-8 ring-yellow-300 scale-105 brightness-110"
                    : "border-white"
                } border-b-[11px] ${pad.borderBottom} shadow-2xl flex flex-col items-center justify-center gap-2 transition-all active:translate-y-1.5`}
              >
                <span className="text-6xl sm:text-8xl leading-none drop-shadow-md select-none">
                  {pad.emoji}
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
        totalLevels={ECO_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < ECO_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
