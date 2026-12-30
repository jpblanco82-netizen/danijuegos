"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Music, Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { SONG_LEVELS } from "@/lib/levels";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playTap,
  playVictory,
  playXylophoneNote,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt, celebrateBig } from "@/lib/confetti";

interface XylophoneBar {
  index: number;
  note: string;
  freq: number;
  gradient: string;
  borderBottom: string;
  heightClass: string;
}

const BARS: XylophoneBar[] = [
  { index: 0, note: "DO", freq: 523.25, gradient: "from-rose-400 via-red-500 to-red-600", borderBottom: "border-b-red-800", heightClass: "h-[96%]" },
  { index: 1, note: "RE", freq: 587.33, gradient: "from-orange-300 via-orange-500 to-orange-600", borderBottom: "border-b-orange-800", heightClass: "h-[90%]" },
  { index: 2, note: "MI", freq: 659.25, gradient: "from-yellow-300 via-amber-400 to-amber-500", borderBottom: "border-b-amber-700", heightClass: "h-[84%]" },
  { index: 3, note: "FA", freq: 698.46, gradient: "from-lime-400 via-emerald-500 to-green-600", borderBottom: "border-b-green-800", heightClass: "h-[78%]" },
  { index: 4, note: "SOL", freq: 783.99, gradient: "from-cyan-400 via-sky-500 to-blue-600", borderBottom: "border-b-blue-800", heightClass: "h-[72%]" },
  { index: 5, note: "LA", freq: 880.0, gradient: "from-indigo-400 via-indigo-500 to-indigo-700", borderBottom: "border-b-indigo-900", heightClass: "h-[66%]" },
  { index: 6, note: "SI", freq: 987.77, gradient: "from-violet-400 via-purple-500 to-purple-700", borderBottom: "border-b-purple-900", heightClass: "h-[60%]" },
  { index: 7, note: "DO", freq: 1046.5, gradient: "from-pink-400 via-fuchsia-500 to-pink-600", borderBottom: "border-b-pink-800", heightClass: "h-[54%]" },
];

export default function XilofonoGamePage() {
  const [level, setLevel] = useState(1);
  const [freePlay, setFreePlay] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [activeBars, setActiveBars] = useState<Record<number, boolean>>({});
  const [showVictory, setShowVictory] = useState(false);

  const lastSlideBarRef = useRef<number | null>(null);
  const isPointerDownRef = useRef(false);
  const barTimersRef = useRef<Record<number, number>>({});
  const freeNotesCountRef = useRef(0);

  const currentSong =
    SONG_LEVELS.find((s) => s.level === level) ?? SONG_LEVELS[0];
  const expectedBar =
    !freePlay && stepIndex < currentSong.notes.length
      ? currentSong.notes[stepIndex]
      : null;

  const startLevel = useCallback((nextLevel: number, shouldSpeak = true) => {
    const cfg =
      SONG_LEVELS.find((s) => s.level === nextLevel) ?? SONG_LEVELS[0];
    setLevel(cfg.level);
    setFreePlay(false);
    setStepIndex(0);
    setShowVictory(false);
    if (shouldSpeak) {
      speak(`Nivel ${cfg.level}: ${cfg.title}. ¡Toca la estrella!`);
    }
  }, []);

  useEffect(() => {
    const timers = barTimersRef.current;
    const suggested = getSuggestedLevel("xilofono", SONG_LEVELS.length);
    startLevel(suggested, true);

    return () => {
      Object.values(timers).forEach((t) => window.clearTimeout(t));
      stopSpeaking();
    };
  }, [startLevel]);

  const triggerBar = useCallback(
    (barIndex: number, clientX?: number, clientY?: number) => {
      const bar = BARS[barIndex];
      if (!bar) return;

      playXylophoneNote(bar.freq);

      setActiveBars((prev) => ({ ...prev, [barIndex]: true }));
      if (barTimersRef.current[barIndex]) {
        window.clearTimeout(barTimersRef.current[barIndex]);
      }
      barTimersRef.current[barIndex] = window.setTimeout(() => {
        setActiveBars((prev) => ({ ...prev, [barIndex]: false }));
      }, 220);

      if (freePlay) {
        freeNotesCountRef.current += 1;
        if (freeNotesCountRef.current % 10 === 0 && clientX && clientY) {
          burstConfettiAt(
            clientX / window.innerWidth,
            clientY / window.innerHeight
          );
        }
        return;
      }

      if (expectedBar !== null && barIndex === expectedBar) {
        if (clientX && clientY) {
          burstConfettiAt(
            clientX / window.innerWidth,
            clientY / window.innerHeight
          );
        }
        const nextStep = stepIndex + 1;
        if (nextStep >= currentSong.notes.length) {
          setStepIndex(nextStep);
          completeLevel(
            "xilofono",
            currentSong.level,
            currentSong.starsReward,
            "songsCompleted"
          );
          window.setTimeout(() => {
            playVictory();
            celebrateBig();
            speakDaniLevelWin(
              currentSong.level,
              `¡Qué músico eres! Tocaste ${currentSong.title}.`
            );
            setShowVictory(true);
          }, 380);
        } else {
          setStepIndex(nextStep);
        }
      }
    },
    [freePlay, expectedBar, stepIndex, currentSong]
  );

  const handleBoardPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current) return;
    const el = document.elementFromPoint(event.clientX, event.clientY);
    const barButton = el?.closest("[data-bar-index]") as HTMLElement | null;
    if (!barButton) return;
    const idx = Number(barButton.dataset.barIndex);
    if (Number.isInteger(idx) && lastSlideBarRef.current !== idx) {
      lastSlideBarRef.current = idx;
      triggerBar(idx, event.clientX, event.clientY);
    }
  };

  return (
    <main className="safe-screen flex flex-col gap-2.5 sm:gap-3 overflow-hidden bg-gradient-to-br from-amber-100 via-pink-100 to-sky-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="xilofono"
            levels={SONG_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
        rightExtra={
          <button
            type="button"
            onClick={() => {
              playTap();
              const nextFree = !freePlay;
              setFreePlay(nextFree);
              if (nextFree) {
                speak("Modo libre. ¡Toca las teclas que quieras!");
              } else {
                setStepIndex(0);
                speak(`Nivel ${currentSong.level}: ${currentSong.title}`);
              }
            }}
            aria-label={freePlay ? "Volver a canciones" : "Activar modo libre"}
            className={`w-[68px] h-[68px] rounded-3xl border-4 border-white border-b-[6px] shadow-lg flex items-center justify-center active:translate-y-1 transition-all ${
              freePlay
                ? "bg-gradient-to-b from-fuchsia-400 to-purple-500 border-b-purple-700 text-white ring-4 ring-fuchsia-200"
                : "bg-white text-indigo-600 border-b-slate-300"
            }`}
          >
            <Music className="w-8 h-8" strokeWidth={2.8} />
          </button>
        }
      />

      {/* Objetivo de la canción + progreso de notas */}
      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap">
        {!freePlay ? (
          <>
            <button
              type="button"
              onClick={() => {
                playTap();
                speak(`Nivel ${currentSong.level}: ${currentSong.title}. ${currentSong.objective}.`);
              }}
              className="px-5 py-1.5 rounded-full bg-white/90 border-3 border-white shadow-md flex items-center gap-2.5 active:scale-95 transition-transform"
            >
              <span className="text-2xl">{currentSong.emoji}</span>
              <span className="text-base sm:text-xl font-black text-slate-700">
                {currentSong.title}
              </span>
              <Volume2 className="w-5 h-5 text-amber-500" strokeWidth={2.7} />
            </button>

            <div className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/85 border-2 border-white shadow-sm flex-wrap justify-center">
              {currentSong.notes.map((_, i) => (
                <span
                  key={i}
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full transition-all ${
                    i < stepIndex
                      ? "bg-amber-400 scale-110"
                      : i === stepIndex
                        ? "bg-sky-400 animate-pulse-soft ring-4 ring-sky-200"
                        : "bg-slate-200"
                  }`}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2.5 px-6 py-2 rounded-full bg-white/90 border-2 border-white shadow-md text-purple-600">
            <Music className="w-6 h-6 animate-pulse-soft" strokeWidth={2.7} />
            <span className="text-xl font-black">🎶 Modo Libre · ¡Toca sin parar!</span>
          </div>
        )}
      </div>

      {/* Cuerpo del Xilófono */}
      <section
        onPointerMove={handleBoardPointerMove}
        onPointerUp={() => {
          isPointerDownRef.current = false;
          lastSlideBarRef.current = null;
        }}
        onPointerCancel={() => {
          isPointerDownRef.current = false;
          lastSlideBarRef.current = null;
        }}
        onPointerLeave={() => {
          isPointerDownRef.current = false;
          lastSlideBarRef.current = null;
        }}
        className="relative flex-1 min-h-0 w-full max-w-6xl mx-auto rounded-[2.5rem] bg-gradient-to-b from-amber-200/80 to-amber-300/80 border-[6px] border-white shadow-2xl p-3 sm:p-6 flex items-center justify-center overflow-hidden touch-none"
      >
        <div className="pointer-events-none absolute inset-x-6 top-[28%] h-5 rounded-full bg-amber-700/25" />
        <div className="pointer-events-none absolute inset-x-6 bottom-[28%] h-5 rounded-full bg-amber-700/25" />

        <div className="relative z-10 w-full h-full grid grid-cols-8 gap-2 sm:gap-4 items-center">
          {BARS.map((bar) => {
            const isPressed = Boolean(activeBars[bar.index]);
            const isTarget = expectedBar === bar.index;

            return (
              <div
                key={bar.index}
                className="relative h-full flex flex-col items-center justify-center"
              >
                {isTarget && (
                  <div className="pointer-events-none absolute -top-1 sm:top-0 z-20 text-3xl sm:text-5xl animate-bounce drop-shadow-md">
                    ⭐
                  </div>
                )}

                <button
                  type="button"
                  data-bar-index={bar.index}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    isPointerDownRef.current = true;
                    lastSlideBarRef.current = bar.index;
                    triggerBar(bar.index, e.clientX, e.clientY);
                  }}
                  aria-label={`Nota ${bar.note}`}
                  className={`touch-none relative w-full ${bar.heightClass} min-h-[140px] rounded-[1.5rem] sm:rounded-[2rem] bg-gradient-to-b ${bar.gradient} border-4 border-white border-b-[10px] ${bar.borderBottom} shadow-xl flex flex-col items-center justify-between py-4 sm:py-6 transition-transform ${
                    isPressed ? "scale-95 translate-y-1.5 brightness-110" : ""
                  } ${
                    isTarget
                      ? "ring-[6px] ring-yellow-300 shadow-yellow-300/70 scale-[1.03]"
                      : ""
                  }`}
                >
                  <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/85 shadow-inner border-2 border-black/10" />
                  <span className="text-lg sm:text-3xl font-black text-white drop-shadow-sm">
                    {bar.note}
                  </span>
                  <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/85 shadow-inner border-2 border-black/10" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <CelebrationOverlay
        visible={showVictory}
        starsEarned={currentSong.starsReward}
        emoji={currentSong.emoji}
        level={currentSong.level}
        totalLevels={SONG_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < SONG_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
