"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Home, Volume2, VolumeX } from "lucide-react";
import { StarCounter } from "@/components/StarCounter";
import { getProgress, setMuted, subscribeProgress } from "@/lib/storage";
import { playTap, speak, stopSpeaking } from "@/lib/sound";

interface GameHeaderProps {
  centerContent?: ReactNode;
  rightExtra?: ReactNode;
  accentBg?: string;
}

export function GameHeader({
  centerContent,
  rightExtra,
}: GameHeaderProps) {
  const [muted, setMutedState] = useState(false);

  useEffect(() => {
    setMutedState(getProgress().muted);
    return subscribeProgress((progress) => {
      setMutedState(progress.muted);
    });
  }, []);

  const handleToggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (nextMuted) {
      stopSpeaking();
    } else {
      playTap();
      speak("Sonido activado");
    }
  };

  return (
    <header className="w-full shrink-0 flex items-center justify-between gap-3 z-20">
      {/* Botón grande de Inicio siempre visible en esquina superior izquierda */}
      <Link
        href="/"
        onClick={() => {
          stopSpeaking();
          playTap();
        }}
        aria-label="Volver al menú principal"
        className="w-[72px] h-[72px] sm:w-[76px] sm:h-[76px] rounded-[1.75rem] bg-gradient-to-b from-sky-400 to-blue-500 border-4 border-white border-b-[6px] border-b-blue-700 shadow-lg flex items-center justify-center text-white active:translate-y-1 transition-transform shrink-0"
      >
        <Home className="w-10 h-10 drop-shadow-sm" strokeWidth={2.75} />
      </Link>

      {/* Controles específicos del juego (tema, dificultad, etc.) */}
      <div className="flex-1 min-w-0 flex items-center justify-center gap-2 sm:gap-3">
        {centerContent}
      </div>

      {/* Estrellas + botón de sonido */}
      <div className="flex items-center gap-2.5 shrink-0">
        {rightExtra}
        <StarCounter />
        <button
          type="button"
          onClick={handleToggleSound}
          aria-label={muted ? "Activar sonido" : "Silenciar sonido"}
          className={`w-[68px] h-[68px] rounded-3xl border-4 border-white border-b-[6px] shadow-lg flex items-center justify-center active:translate-y-1 transition-transform shrink-0 ${
            muted
              ? "bg-slate-300 border-b-slate-500 text-slate-600"
              : "bg-gradient-to-b from-emerald-400 to-emerald-500 border-b-emerald-700 text-white"
          }`}
        >
          {muted ? (
            <VolumeX className="w-9 h-9" strokeWidth={2.75} />
          ) : (
            <Volume2 className="w-9 h-9" strokeWidth={2.75} />
          )}
        </button>
      </div>
    </header>
  );
}
