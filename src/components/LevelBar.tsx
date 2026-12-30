"use client";

import { useEffect, useState } from "react";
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

const WORLD_EMOJIS = ["🌱", "⭐", "🚀", "🏆", "👑"];
const TIER_META = [
  { label: "1–50 Fácil", emoji: "🌱", color: "from-emerald-400 to-green-500 border-b-green-700" },
  { label: "51–100 Medio", emoji: "🚀", color: "from-amber-400 to-orange-500 border-b-orange-700" },
  { label: "101–150 Experto", emoji: "👑", color: "from-fuchsia-500 to-purple-600 border-b-purple-800" },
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

  const currentMeta =
    levels.find((l) => l.level === currentLevel) ?? levels[0];
  const isCompleted = completed.includes(currentLevel);
  const canGoNext =
    currentLevel < levels.length &&
    isLevelUnlocked(currentLevel + 1, completed);

  const worldCount = Math.ceil(levels.length / 10);
  const tierCount = Math.ceil(worldCount / 5);
  const activeTier = Math.floor(worldIndex / 5);
  const tierStartWorld = activeTier * 5;
  const tierEndWorld = Math.min(worldCount, tierStartWorld + 5);
  const visibleLevels = levels.slice(worldIndex * 10, worldIndex * 10 + 10);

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

      {/* Mapa visual por mundos (5 mundos x 10 niveles = 50 niveles) */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-[2.5rem] bg-gradient-to-b from-white to-sky-50 border-[6px] border-white shadow-2xl p-4 sm:p-6 flex flex-col gap-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="text-3xl sm:text-4xl">🗺️</span>
                <span className="text-xl sm:text-3xl font-black text-slate-800">
                  {levels.length} Niveles ({completed.length}/{levels.length} ⭐)
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setOpen(false);
                }}
                aria-label="Cerrar selector de niveles"
                className="w-[56px] h-[56px] rounded-2xl bg-rose-100 text-rose-600 border-2 border-rose-200 flex items-center justify-center active:scale-90 shrink-0"
              >
                <X className="w-8 h-8" strokeWidth={3} />
              </button>
            </div>

            {/* Pestañas de Etapa (solo si hay más de 50 niveles, p.ej. 150 = 3 etapas de 50) */}
            {tierCount > 1 && (
              <div className="grid grid-cols-3 gap-2">
                {Array.from({ length: tierCount }).map((_, tIdx) => {
                  const tStart = tIdx * 50 + 1;
                  const tEnd = Math.min(levels.length, (tIdx + 1) * 50);
                  const tierDone = completed.filter(
                    (lvl) => lvl >= tStart && lvl <= tEnd
                  ).length;
                  const isActiveTier = activeTier === tIdx;
                  const meta = TIER_META[tIdx % TIER_META.length];
                  return (
                    <button
                      key={tIdx}
                      type="button"
                      onClick={() => {
                        playTap();
                        setWorldIndex(tIdx * 5);
                      }}
                      className={`py-2 px-2 rounded-2xl border-3 border-b-4 flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                        isActiveTier
                          ? `bg-gradient-to-b ${meta.color} border-white text-white shadow-md scale-[1.02]`
                          : "bg-white border-sky-100 border-b-slate-200 text-slate-600"
                      }`}
                    >
                      <span className="text-lg sm:text-xl leading-none">
                        {meta.emoji}
                      </span>
                      <div className="flex flex-col items-start leading-tight">
                        <span className="text-xs sm:text-sm font-black">
                          {meta.label}
                        </span>
                        <span
                          className={`text-[11px] font-bold ${
                            isActiveTier ? "text-yellow-100" : "text-amber-600"
                          }`}
                        >
                          ⭐ {tierDone}/{tEnd - tStart + 1}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Pestañas de los 5 Mundos de la etapa activa */}
            {worldCount > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: tierEndWorld - tierStartWorld }).map(
                  (_, offset) => {
                    const idx = tierStartWorld + offset;
                    const start = idx * 10 + 1;
                    const end = Math.min(levels.length, (idx + 1) * 10);
                    const worldDone = completed.filter(
                      (lvl) => lvl >= start && lvl <= end
                    ).length;
                    const active = worldIndex === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          playTap();
                          setWorldIndex(idx);
                        }}
                        className={`py-2 px-1 rounded-2xl border-3 border-b-4 flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 ${
                          active
                            ? "bg-gradient-to-b from-sky-400 to-blue-500 border-white border-b-blue-700 text-white shadow-md scale-105"
                            : "bg-white border-sky-100 border-b-slate-200 text-slate-600"
                        }`}
                      >
                        <span className="text-xl sm:text-2xl leading-none">
                          {WORLD_EMOJIS[offset % WORLD_EMOJIS.length]}
                        </span>
                        <span className="text-xs sm:text-sm font-black tabular-nums leading-none">
                          {start}-{end}
                        </span>
                        <span
                          className={`text-[11px] font-bold leading-none ${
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
                const done = completed.includes(item.level);
                const unlocked = isLevelUnlocked(item.level, completed);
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
                    className={`relative min-h-[96px] sm:min-h-[104px] rounded-3xl border-4 border-b-[7px] p-2 flex flex-col items-center justify-center gap-1 transition-all ${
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
                    <span className="text-xl sm:text-2xl font-black leading-none">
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
