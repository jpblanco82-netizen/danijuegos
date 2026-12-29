"use client";

import Link from "next/link";
import { ArrowRight, Home, RotateCcw, Star } from "lucide-react";
import { DaniAvatar } from "@/components/DaniAvatar";
import { playSparkle, playTap, speak, stopSpeaking } from "@/lib/sound";

interface CelebrationOverlayProps {
  visible: boolean;
  starsEarned: number;
  emoji?: string;
  level?: number;
  totalLevels?: number;
  onPlayAgain: () => void;
  onNextLevel?: () => void;
}

export function CelebrationOverlay({
  visible,
  starsEarned,
  emoji = "🎉",
  level,
  totalLevels = 50,
  onPlayAgain,
  onNextLevel,
}: CelebrationOverlayProps) {
  if (!visible) return null;

  const isFinalChampion = level !== undefined && level >= totalLevels;
  const isWorldMilestone =
    level !== undefined && level % 10 === 0 && level < totalLevels;

  const headline = isFinalChampion
    ? "¡Súper Campeón, Dani!"
    : isWorldMilestone
      ? "¡Increíble, Dani!"
      : "¡Bravo, Dani!";

  return (
    <div className="fixed inset-0 z-50 bg-sky-950/50 backdrop-blur-sm flex items-center justify-center p-5">
      <div className="w-full max-w-md rounded-[2.5rem] bg-gradient-to-b from-white via-amber-50 to-yellow-50 border-8 border-yellow-300 shadow-2xl p-6 sm:p-7 flex flex-col items-center gap-4 animate-star-pop">
        {level !== undefined && (
          <div className="px-5 py-1.5 rounded-full bg-indigo-100 text-indigo-700 text-lg sm:text-xl font-black">
            {isFinalChampion
              ? `👑 ¡${totalLevels} / ${totalLevels} COMPLETADO!`
              : isWorldMilestone
                ? `🏆 ¡Mundo ${level / 10} completado!`
                : `⭐ Nivel ${level} superado`}
          </div>
        )}

        {/* Avatar animado de Dani celebrando el nivel */}
        <button
          type="button"
          onClick={() => {
            playSparkle();
            speak("¡Bravo, Dani! ¡Eres un campeón!");
          }}
          aria-label="Dani celebrando"
          className="pt-3 pb-1 focus:outline-none active:scale-95 transition-transform"
        >
          <DaniAvatar
            size="xl"
            mood="celebrate"
            showCrown={isFinalChampion || isWorldMilestone}
            badgeEmoji={isFinalChampion ? "🏆" : emoji}
          />
        </button>

        {/* Mensaje personalizado con su nombre */}
        <h2 className="text-3xl sm:text-4xl font-black text-center bg-gradient-to-r from-sky-600 via-indigo-600 to-pink-500 bg-clip-text text-transparent leading-tight">
          {headline}
        </h2>

        {/* Estrellas ganadas */}
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: Math.min(starsEarned, 5) }).map((_, i) => (
            <Star
              key={i}
              className="w-10 h-10 text-amber-400 fill-yellow-300 drop-shadow-md"
              strokeWidth={2.2}
            />
          ))}
          <span className="ml-1 text-3xl font-black text-amber-600 tabular-nums">
            +{starsEarned}
          </span>
        </div>

        {/* Botones gigantes puramente visuales */}
        <div className="flex items-center justify-center gap-4 w-full pt-1">
          <Link
            href="/"
            onClick={() => {
              stopSpeaking();
              playTap();
            }}
            aria-label="Ir al inicio"
            className="w-20 h-20 sm:w-22 sm:h-22 rounded-[1.75rem] bg-gradient-to-b from-sky-400 to-blue-500 border-4 border-white border-b-[8px] border-b-blue-700 shadow-xl flex items-center justify-center text-white active:translate-y-1.5 transition-transform shrink-0"
          >
            <Home className="w-10 h-10" strokeWidth={2.8} />
          </Link>

          <button
            type="button"
            onClick={() => {
              playTap();
              onPlayAgain();
            }}
            aria-label="Repetir nivel"
            className="w-20 h-20 sm:w-22 sm:h-22 rounded-[1.75rem] bg-gradient-to-b from-amber-400 to-orange-500 border-4 border-white border-b-[8px] border-b-orange-700 shadow-xl flex items-center justify-center text-white active:translate-y-1.5 transition-transform shrink-0"
          >
            <RotateCcw className="w-10 h-10" strokeWidth={3} />
          </button>

          {onNextLevel && !isFinalChampion && (
            <button
              type="button"
              onClick={() => {
                playTap();
                onNextLevel();
              }}
              aria-label="Siguiente nivel"
              className="flex-1 h-20 sm:h-22 rounded-[1.75rem] bg-gradient-to-b from-emerald-400 to-green-500 border-4 border-white border-b-[8px] border-b-green-700 shadow-xl flex items-center justify-center gap-2 text-white text-3xl font-black active:translate-y-1.5 transition-transform"
            >
              <span>{(level ?? 1) + 1}</span>
              <ArrowRight className="w-11 h-11" strokeWidth={3.2} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
