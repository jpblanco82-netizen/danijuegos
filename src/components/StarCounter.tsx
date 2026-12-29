"use client";

import { useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import { getProgress, subscribeProgress } from "@/lib/storage";
import { getNextStickerInfo, getUnlockedStickers } from "@/lib/stickers";
import { playSparkle, speak } from "@/lib/sound";

export function StarCounter() {
  const [stars, setStars] = useState(0);
  const [popping, setPopping] = useState(false);
  const prevStarsRef = useRef<number | null>(null);

  useEffect(() => {
    const initial = getProgress();
    setStars(initial.stars);
    prevStarsRef.current = initial.stars;

    return subscribeProgress((next) => {
      setStars(next.stars);
      if (prevStarsRef.current !== null && next.stars > prevStarsRef.current) {
        setPopping(true);
        window.setTimeout(() => setPopping(false), 500);
      }
      prevStarsRef.current = next.stars;
    });
  }, []);

  const handleTap = () => {
    playSparkle();
    setPopping(true);
    window.setTimeout(() => setPopping(false), 500);
    const unlockedCount = getUnlockedStickers(stars).length;
    const nextInfo = getNextStickerInfo(stars);

    if (stars === 0) {
      speak("¡Vamos Dani! Consigue diez estrellas para tu primera pegatina.");
    } else if (!nextInfo.nextSticker) {
      speak(`¡Súper campeón, Dani! Tienes ${stars} estrellas y todas las pegatinas.`);
    } else if (unlockedCount === 0) {
      speak(
        stars === 1
          ? `¡Tienes una estrella, Dani! Te faltan ${nextInfo.remaining} para tu primera pegatina.`
          : `¡Genial, Dani! Tienes ${stars} estrellas. Te faltan ${nextInfo.remaining} para tu primera pegatina.`
      );
    } else {
      const pegText =
        unlockedCount === 1 ? "una pegatina" : `${unlockedCount} pegatinas`;
      speak(
        nextInfo.remaining === 1
          ? `¡Genial, Dani! Tienes ${stars} estrellas y ${pegText}. ¡Te falta solo una para otra nueva!`
          : `¡Genial, Dani! Tienes ${stars} estrellas y ${pegText}. Te faltan ${nextInfo.remaining} para otra nueva.`
      );
    }
  };

  return (
    <button
      type="button"
      onClick={handleTap}
      aria-label={`Estrellas conseguidas: ${stars}`}
      className={`min-h-[68px] px-5 rounded-3xl bg-gradient-to-b from-yellow-300 to-amber-400 border-4 border-white border-b-[6px] border-b-amber-500 shadow-lg flex items-center gap-2.5 active:translate-y-1 transition-transform ${
        popping ? "animate-star-pop" : ""
      }`}
    >
      <Star
        className="w-9 h-9 text-white fill-white drop-shadow-sm shrink-0"
        strokeWidth={2.5}
      />
      <span className="text-3xl font-black text-amber-950 tabular-nums leading-none">
        {stars}
      </span>
    </button>
  );
}
