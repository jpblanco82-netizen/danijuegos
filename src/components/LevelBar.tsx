"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Grid2x2, Home, Lock, Star, X } from "lucide-react";
import {
  getProgress,
  isLevelUnlocked,
  subscribeProgress,
  type GameId,
} from "@/lib/storage";
import { playGentleTryAgain, playTap, speak, stopSpeaking } from "@/lib/sound";

export interface LevelMeta {
  level: number;
  emoji: string;
  title: string;
  objective: string;
}

interface LevelBarProps {
  gameId: GameId;
  levels: LevelMeta[];
  currentLevel: number;
  onSelectLevel: (level: number) => void;
}

const WORLD_EMOJIS = ["🌱", "⭐", "🚀", "🌈", "🏆", "🦕", "🌊", "🏰", "🪐", "👑"];
const CHAPTER_META = [
  { emoji: "🌱", color: "from-emerald-400 to-green-500 border-b-green-700" },
  { emoji: "⭐", color: "from-amber-400 to-orange-500 border-b-orange-700" },
  { emoji: "🚀", color: "from-sky-400 to-blue-500 border-b-blue-700" },
  { emoji: "🌈", color: "from-pink-400 to-rose-500 border-b-rose-700" },
  { emoji: "🦕", color: "from-lime-400 to-emerald-600 border-b-emerald-800" },
  { emoji: "🌊", color: "from-cyan-400 to-teal-500 border-b-teal-700" },
  { emoji: "🏰", color: "from-violet-400 to-purple-600 border-b-purple-800" },
  { emoji: "🪐", color: "from-indigo-400 to-blue-600 border-b-indigo-800" },
  { emoji: "🔥", color: "from-orange-400 to-red-500 border-b-red-700" },
  { emoji: "👑", color: "from-fuchsia-500 to-purple-600 border-b-purple-800" },
];

export function LevelBar({
  gameId,
  levels,
  currentLevel,
  onSelectLevel,
}: LevelBarProps) {
  const [open, setOpen] = useState(false);
  const [completed, setCompleted] = useState<number[]>([]);
  const [isGameLocked, setIsGameLocked] = useState(false);
  const [worldIndex, setWorldIndex] = useState(0);

  useEffect(() => {
    const initial = getProgress();
    setCompleted(initial.completedLevels[gameId] ?? []);
    setIsGameLocked(initial.lockedGames.includes(gameId));
    return subscribeProgress((progress) => {
      setCompleted(progress.completedLevels[gameId] ?? []);
      setIsGameLocked(progress.lockedGames.includes(gameId));
    });
  }, [gameId]);

  const completedSet = useMemo(() => new Set(completed), [completed]);

  const currentMeta =
    levels.find((l) => l.level === currentLevel) ?? levels[0];
  const isCompleted = completedSet.has(currentLevel);
  const canGoNext =
    currentLevel < levels.length &&
    isLevelUnlocked(currentLevel + 1, completed);

  const worldCount = Math.ceil(levels.length / 10);
  const worldsPerChapter = levels.length > 200 ? 10 : 5;
  const chapterCount = Math.ceil(worldCount / worldsPerChapter);
  const activeChapter = Math.floor(worldIndex / worldsPerChapter);
  const chapterStartWorld = activeChapter * worldsPerChapter;
  const chapterEndWorld = Math.min(worldCount, chapterStartWorld + worldsPerChapter);
  const visibleLevels = levels.slice(worldIndex * 10, worldIndex * 10 + 10);
  const currentLevelWorld = Math.floor((currentLevel - 1) / 10);

  const chapterDoneCounts = useMemo(() => {
    const counts = new Array<number>(chapterCount).fill(0);
    const levelsPerChapter = worldsPerChapter * 10;
    for (const lvl of completed) {
      const idx = Math.floor((lvl - 1) / levelsPerChapter);
      if (idx >= 0 && idx < counts.length) counts[idx]++;
    }
    return counts;
  }, [completed, chapterCount, worldsPerChapter]);

  const worldDoneCounts = useMemo(() => {
    const counts = new Array<number>(worldCount).fill(0);
    for (const lvl of completed) {
      const idx = Math.floor((lvl - 1) / 10);
      if (idx >= 0 && idx < counts.length) counts[idx]++;
    }
    return counts;
  }, [completed, worldCount]);

  const handleOpenMap = () => {
    playTap();
    setWorldIndex(Math.floor((currentLevel - 1) / 10));
    setOpen(true);
  };

  const handlePrev = () => {
    if (currentLevel <= 1) return;
    playTap();
    onSelectLevel(currentLevel - 1);
  };

  const handleNext = () => {
    if (!canGoNext) return;
    playTap();
    onSelectLevel(currentLevel + 1);
  };

  return (
    <>
      <div className="flex items-center gap-1.5 bg-white/85 p-1.5 rounded-[1.75rem] border-3 border-white shadow-lg">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentLevel <= 1}
          aria-label="Nivel anterior"
          className={`w-[54px] h-[54px] sm:w-[60px] sm:h-[60px] rounded-2xl flex items-center justify-center transition-all ${
            currentLevel > 1
              ? "bg-sky-100 text-sky-700 active:scale-90"
              : "bg-slate-100 text-slate-300"
          }`}
        >
          <ChevronLeft className="w-8 h-8" strokeWidth={3} />
        </button>

        <button
          type="button"
          onClick={handleOpenMap}
          aria-label={`Elegir nivel, actual nivel ${currentLevel} de ${levels.length}`}
          className="h-[54px] sm:h-[60px] px-4 rounded-2xl bg-gradient-to-b from-indigo-500 to-violet-600 border-b-4 border-b-indigo-800 text-white shadow-md flex items-center gap-2.5 active:translate-y-0.5 transition-transform"
        >
          <span className="text-2xl sm:text-3xl leading-none">
            {currentMeta.emoji}
          </span>
          <span className="text-xl sm:text-2xl font-black tabular-nums leading-none">
            {currentLevel}/{levels.length}
          </span>
          {isCompleted ? (
            <Star className="w-6 h-6 text-yellow-300 fill-yellow-300" />
          ) : (
            <Grid2x2 className="w-5 h-5 text-white/80" />
          )}
        </button>

        <button
          type="button"
          onClick={handleNext}
          disabled={!canGoNext}
          aria-label={
            canGoNext
              ? "Nivel siguiente"
              : "Completa este nivel para desbloquear el siguiente"
          }
          className={`w-[54px] h-[54px] sm:w-[60px] sm:h-[60px] rounded-2xl flex items-center justify-center transition-all ${
            canGoNext
              ? "bg-sky-100 text-sky-700 active:scale-90"
              : "bg-slate-100 text-slate-300 cursor-not-allowed"
          }`}
        >
          {canGoNext || currentLevel >= levels.length ? (
            <ChevronRight className="w-8 h-8" strokeWidth={3} />
          ) : (
            <Lock className="w-6 h-6" strokeWidth={2.7} />
          )}
        </button>
      </div>

      {/* Mapa visual por capítulos (100 niveles) y mundos (10 niveles) */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={() => setOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[92dvh] rounded-[2.5rem] bg-gradient-to-b from-white to-sky-50 border-[6px] border-white shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="shrink-0 px-4 sm:px-6 pt-4 sm:pt-5 pb-3 flex items-center justify-between gap-2 border-b-2 border-sky-100/80">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-3xl sm:text-4xl shrink-0">🗺️</span>
                <span className="text-lg sm:text-2xl font-black text-slate-800 truncate">
                  {levels.length.toLocaleString("es-ES")} Niveles ({completed.length}/{levels.length} ⭐)
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {worldIndex !== currentLevelWorld && (
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      setWorldIndex(currentLevelWorld);
                    }}
                    className="h-[48px] px-3.5 rounded-2xl bg-indigo-100 hover:bg-indigo-200 border-2 border-indigo-200 text-indigo-700 text-xs sm:text-sm font-black active:scale-95 transition-transform"
                  >
                    Ir al {currentLevel}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setOpen(false);
                  }}
                  aria-label="Cerrar selector de niveles"
                  className="w-[52px] h-[52px] rounded-2xl bg-rose-100 text-rose-600 border-2 border-rose-200 flex items-center justify-center active:scale-90 shrink-0"
                >
                  <X className="w-7 h-7" strokeWidth={3} />
                </button>
              </div>
            </div>

            <div className="touch-scroll-y flex-1 min-h-0 p-4 sm:p-5 flex flex-col gap-3">
            {/* Pestañas de Capítulos (10 capítulos de 100 niveles para 1.000 niveles) */}
            {chapterCount > 1 && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 sm:gap-2">
                {Array.from({ length: chapterCount }).map((_, cIdx) => {
                  const levelsPerChapter = worldsPerChapter * 10;
                  const cStart = cIdx * levelsPerChapter + 1;
                  const cEnd = Math.min(levels.length, (cIdx + 1) * levelsPerChapter);
                  const chapterDone = chapterDoneCounts[cIdx] ?? 0;
                  const isActiveChapter = activeChapter === cIdx;
                  const meta = CHAPTER_META[cIdx % CHAPTER_META.length];
                  return (
                    <button
                      key={cIdx}
                      type="button"
                      onClick={() => {
                        playTap();
                        setWorldIndex(cIdx * worldsPerChapter);
                      }}
                      className={`py-1.5 px-2 rounded-2xl border-2 border-b-4 flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                        isActiveChapter
                          ? `bg-gradient-to-b ${meta.color} border-white text-white shadow-md scale-[1.02]`
                          : "bg-white border-sky-100 border-b-slate-200 text-slate-600"
                      }`}
                    >
                      <span className="text-base sm:text-lg leading-none">
                        {meta.emoji}
                      </span>
                      <div className="flex flex-col items-start leading-tight">
                        <span className="text-[11px] sm:text-xs font-black tabular-nums">
                          {cStart}–{cEnd}
                        </span>
                        <span
                          className={`text-[10px] font-bold tabular-nums ${
                            isActiveChapter ? "text-yellow-100" : "text-amber-600"
                          }`}
                        >
                          ⭐ {chapterDone}/{cEnd - cStart + 1}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Pestañas de los Mundos (10 niveles cada uno) del capítulo activo */}
            {worldCount > 1 && (
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {Array.from({ length: chapterEndWorld - chapterStartWorld }).map(
                  (_, offset) => {
                    const idx = chapterStartWorld + offset;
                    const start = idx * 10 + 1;
                    const end = Math.min(levels.length, (idx + 1) * 10);
                    const worldDone = worldDoneCounts[idx] ?? 0;
                    const active = worldIndex === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          playTap();
                          setWorldIndex(idx);
                        }}
                        className={`py-1.5 px-1 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 ${
                          active
                            ? "bg-gradient-to-b from-sky-400 to-blue-500 border-white border-b-blue-700 text-white shadow-md scale-[1.03]"
                            : "bg-white border-sky-100 border-b-slate-200 text-slate-600"
                        }`}
                      >
                        <span className="text-base sm:text-lg leading-none">
                          {WORLD_EMOJIS[offset % WORLD_EMOJIS.length]}
                        </span>
                        <span className="text-[11px] sm:text-xs font-black tabular-nums leading-none">
                          {start}-{end}
                        </span>
                        <span
                          className={`text-[10px] font-bold leading-none ${
                            active ? "text-yellow-200" : "text-amber-600"
                          }`}
                        >
                          ⭐{worldDone}
                        </span>
                      </button>
                    );
                  }
                )}
              </div>
            )}

            {/* 10 botones gigantes del mundo activo */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
              {visibleLevels.map((item) => {
                const done = completedSet.has(item.level);
                const unlocked =
                  item.level <= 1 ||
                  completedSet.has(item.level - 1) ||
                  done;
                const active = item.level === currentLevel;
                return (
                  <button
                    key={item.level}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      if (!unlocked) return;
                      playTap();
                      onSelectLevel(item.level);
                      setOpen(false);
                    }}
                    aria-label={
                      unlocked
                        ? `Nivel ${item.level}: ${item.title}`
                        : `Nivel ${item.level} bloqueado`
                    }
                    className={`relative min-h-[92px] sm:min-h-[100px] rounded-3xl border-4 border-b-[7px] p-2 flex flex-col items-center justify-center gap-1 transition-all ${
                      !unlocked
                        ? "bg-slate-100/90 border-slate-200 border-b-slate-300 text-slate-400 cursor-not-allowed opacity-75"
                        : active
                          ? "bg-gradient-to-b from-indigo-400 to-violet-500 border-white border-b-indigo-700 text-white ring-4 ring-yellow-300 scale-105 active:translate-y-1"
                          : done
                            ? "bg-gradient-to-b from-amber-100 to-yellow-200 border-white border-b-amber-400 text-amber-950 active:translate-y-1"
                            : "bg-white border-sky-100 border-b-slate-300 text-slate-700 active:translate-y-1"
                    }`}
                  >
                    {done && (
                      <span className="absolute -top-2 -right-2 text-2xl drop-shadow-sm">
                        ⭐
                      </span>
                    )}
                    {unlocked ? (
                      <span className="text-3xl sm:text-4xl leading-none">
                        {item.emoji}
                      </span>
                    ) : (
                      <Lock
                        className="w-7 h-7 sm:w-8 sm:h-8 text-slate-400"
                        strokeWidth={2.6}
                      />
                    )}
                    <span className="text-xl sm:text-2xl font-black leading-none tabular-nums">
                      {item.level}
                    </span>
                    <span
                      className={`text-[11px] font-bold leading-tight text-center line-clamp-1 ${
                        !unlocked
                          ? "text-slate-400"
                          : active
                            ? "text-white/95"
                            : "text-slate-500"
                      }`}
                    >
                      {unlocked ? item.title : "Bloqueado"}
                    </span>
                  </button>
                );
              })}
            </div>
            </div>
          </div>
        </div>
      )}
      {/* Pantalla protectora si este juego está bloqueado con candado en Modo Adulto */}
      {isGameLocked && (
        <div className="fixed inset-0 z-[60] bg-sky-950/75 backdrop-blur-md flex items-center justify-center p-5">
          <div className="w-full max-w-md rounded-[2.5rem] bg-white border-[6px] border-amber-300 shadow-2xl p-7 flex flex-col items-center gap-4 text-center animate-star-pop">
            <button
              type="button"
              onClick={() => {
                playGentleTryAgain();
                speak(
                  "Dani, pórtate bien y papá o mamá lo desbloqueará para que puedas jugar"
                );
              }}
              aria-label="Escuchar aviso del candado"
              className="w-24 h-24 rounded-full bg-rose-100 border-4 border-rose-200 flex items-center justify-center text-rose-500 shadow-inner active:scale-95 transition-transform"
            >
              <Lock className="w-12 h-12" strokeWidth={2.7} />
            </button>
            <h2 className="text-3xl font-black text-slate-800">
              Juego con candado
            </h2>
            <p className="text-base font-bold text-slate-500">
              Dani, pórtate bien y papá o mamá lo desbloqueará para que puedas jugar.
            </p>
            <Link
              href="/"
              onClick={() => {
                stopSpeaking();
                playTap();
              }}
              className="mt-1 px-7 py-4 rounded-[1.75rem] bg-gradient-to-b from-sky-400 to-blue-500 border-4 border-white border-b-[8px] border-b-blue-700 shadow-xl text-white text-2xl font-black flex items-center gap-3 active:translate-y-1 transition-transform"
            >
              <Home className="w-8 h-8" strokeWidth={2.8} />
              <span>Ir a los juegos</span>
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
