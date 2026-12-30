"use client";

import { useEffect, useState } from "react";
import { Lock, Sparkles, Star, X } from "lucide-react";
import {
  getProgress,
  markStickersSeen,
  subscribeProgress,
} from "@/lib/storage";
import {
  getNextStickerInfo,
  getUnlockedStickers,
  getUnseenStickers,
  STARS_PER_STICKER,
  STICKER_PAGES,
  STICKERS,
  type StickerDef,
} from "@/lib/stickers";
import { playSparkle, playTap, speak, stopSpeaking } from "@/lib/sound";
import { burstConfettiAt } from "@/lib/confetti";

interface StickerAlbumModalProps {
  open: boolean;
  onClose: () => void;
}

export function StickerAlbumModal({ open, onClose }: StickerAlbumModalProps) {
  const [stars, setStars] = useState(0);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [pageIdx, setPageIdx] = useState(0);
  const [poppingId, setPoppingId] = useState<string | null>(null);
  const [wigglingId, setWigglingId] = useState<string | null>(null);

  useEffect(() => {
    const p = getProgress();
    setStars(p.stars);
    setSeenIds(p.seenStickerIds);
    return subscribeProgress((next) => {
      setStars(next.stars);
      setSeenIds(next.seenStickerIds);
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const p = getProgress();
    const unlocked = getUnlockedStickers(p.stars);
    const unseen = getUnseenStickers(p.stars, p.seenStickerIds);

    // Abrir automáticamente en la página con la pegatina nueva o la siguiente por desbloquear
    const focusSticker =
      unseen[unseen.length - 1] ??
      getNextStickerInfo(p.stars).nextSticker ??
      STICKERS[STICKERS.length - 1];
    setPageIdx(Math.min(STICKER_PAGES.length - 1, Math.floor((focusSticker.number - 1) / 20)));

    if (unseen.length === 1) {
      speak(`¡Nueva pegatina desbloqueada! ${unseen[0].name}.`);
    } else if (unseen.length > 1) {
      speak(`¡Tienes ${unseen.length} pegatinas nuevas en tu álbum, Dani!`);
    } else if (unlocked.length === 0) {
      speak("¡Álbum de pegatinas! Cada diez estrellas ganas una pegatina nueva.");
    } else {
      speak(`¡Álbum de pegatinas! Tienes ${unlocked.length} pegatinas.`);
    }
  }, [open]);

  if (!open) return null;

  const unlocked = getUnlockedStickers(stars);
  const unseenSet = new Set(getUnseenStickers(stars, seenIds).map((s) => s.id));
  const nextInfo = getNextStickerInfo(stars);
  const currentPage = STICKER_PAGES[pageIdx] ?? STICKER_PAGES[0];
  const visibleStickers = STICKERS.slice(currentPage.start - 1, currentPage.end);

  const handleClose = () => {
    playTap();
    stopSpeaking();
    if (unseenSet.size > 0) {
      markStickersSeen(Array.from(unseenSet));
    }
    onClose();
  };

  const handleStickerTap = (
    sticker: StickerDef,
    isUnlocked: boolean,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (isUnlocked) {
      playSparkle();
      setPoppingId(sticker.id);
      window.setTimeout(() => {
        setPoppingId((cur) => (cur === sticker.id ? null : cur));
      }, 500);

      const rect = event.currentTarget.getBoundingClientRect();
      burstConfettiAt(
        Math.max(0.1, Math.min(0.9, (rect.left + rect.width / 2) / window.innerWidth)),
        Math.max(0.1, Math.min(0.9, (rect.top + rect.height / 2) / window.innerHeight))
      );

      if (unseenSet.has(sticker.id)) {
        markStickersSeen([sticker.id]);
      }
      speak(sticker.phrase);
    } else {
      playTap();
      setWigglingId(sticker.id);
      window.setTimeout(() => {
        setWigglingId((cur) => (cur === sticker.id ? null : cur));
      }, 450);
      const missing = Math.max(1, sticker.starsRequired - stars);
      speak(
        missing === 1
          ? "Te falta solo una estrella para abrir esta pegatina."
          : `Te faltan ${missing} estrellas para abrir esta pegatina.`
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-sky-950/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92dvh] rounded-[2.5rem] bg-gradient-to-b from-amber-50 via-white to-sky-50 border-[6px] border-yellow-300 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Cabecera dorada del Álbum */}
        <div className="shrink-0 px-5 sm:px-6 py-4 bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 text-amber-950 flex items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-13 h-13 rounded-2xl bg-white/90 shadow-md flex items-center justify-center text-3xl shrink-0">
              🏆
            </span>
            <div className="min-w-0">
              <h2 className="text-xl sm:text-3xl font-black leading-tight truncate">
                Álbum de Pegatinas
              </h2>
              <p className="text-xs sm:text-sm font-extrabold text-amber-900/90">
                Cada {STARS_PER_STICKER} estrellas ⭐ = ¡1 pegatina nueva! ({unlocked.length}/{STICKERS.length})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar álbum de pegatinas"
            className="w-13 h-13 rounded-2xl bg-white/90 hover:bg-white text-rose-500 border-b-4 border-amber-600/30 shadow-md flex items-center justify-center active:scale-95 transition-transform shrink-0"
          >
            <X className="w-8 h-8" strokeWidth={3} />
          </button>
        </div>

        {/* Barra de progreso hacia la próxima pegatina */}
        <div className="shrink-0 px-5 sm:px-6 py-3 bg-amber-50/90 border-b-2 border-amber-200/70 flex items-center justify-between gap-3 flex-wrap">
          {nextInfo.nextSticker ? (
            <>
              <div className="flex items-center gap-2.5">
                <Star className="w-7 h-7 text-amber-500 fill-yellow-300 shrink-0" />
                <span className="text-sm sm:text-base font-black text-slate-700">
                  Próxima pegatina:{" "}
                  <span className="text-amber-700">
                    {nextInfo.currentStepStars}/{STARS_PER_STICKER} ⭐
                  </span>
                </span>
              </div>

              <div className="flex-1 min-w-[160px] max-w-md h-5 rounded-full bg-white border-2 border-amber-200 overflow-hidden p-0.5 shadow-inner">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400 transition-all duration-500"
                  style={{
                    width: `${Math.max(
                      6,
                      Math.round((nextInfo.currentStepStars / STARS_PER_STICKER) * 100)
                    )}%`,
                  }}
                />
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-amber-200 shadow-xs text-xs sm:text-sm font-black text-amber-700">
                <span>🎁</span>
                <span>Faltan {nextInfo.remaining} ⭐</span>
              </div>
            </>
          ) : (
            <div className="w-full flex items-center justify-center gap-2 text-lg font-black text-emerald-700">
              <Sparkles className="w-6 h-6 text-amber-500" />
              <span>👑 ¡Colección completa! ¡Eres un súper campeón!</span>
            </div>
          )}
        </div>

        {/* Pestañas de las 5 páginas del álbum (20 pegatinas por página = 100 total) */}
        <div className="shrink-0 px-4 sm:px-6 pt-3 pb-1 grid grid-cols-5 gap-2 bg-white/80">
          {STICKER_PAGES.map((pg) => {
            const pageStickers = STICKERS.slice(pg.start - 1, pg.end);
            const pageUnlocked = pageStickers.filter(
              (s) => stars >= s.starsRequired
            ).length;
            const pageHasNew = pageStickers.some((s) => unseenSet.has(s.id));
            const isActive = pageIdx === pg.index;

            return (
              <button
                key={pg.index}
                type="button"
                onClick={() => {
                  playTap();
                  setPageIdx(pg.index);
                }}
                className={`relative py-2 px-1 rounded-2xl border-3 border-b-4 flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 ${
                  isActive
                    ? "bg-gradient-to-b from-fuchsia-400 to-purple-500 border-white border-b-purple-700 text-white shadow-md scale-[1.03]"
                    : "bg-amber-50/70 border-amber-100 border-b-amber-200 text-slate-700"
                }`}
              >
                {pageHasNew && (
                  <span className="absolute -top-1.5 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 border-2 border-white animate-bounce" />
                )}
                <span className="text-xl sm:text-2xl leading-none">{pg.emoji}</span>
                <span className="text-xs sm:text-sm font-black tabular-nums leading-none">
                  {pg.label}
                </span>
                <span
                  className={`text-[11px] font-bold leading-none ${
                    isActive ? "text-yellow-200" : "text-amber-600"
                  }`}
                >
                  ⭐{pageUnlocked}/20
                </span>
              </button>
            );
          })}
        </div>

        {/* Cuadrícula de pegatinas coleccionables de la página activa */}
        <div
          style={{ touchAction: "pan-y" }}
          className="flex-1 overflow-y-auto p-4 sm:p-6"
        >
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 sm:gap-4">
            {visibleStickers.map((sticker) => {
              const isUnlocked = stars >= sticker.starsRequired;
              const isNew = unseenSet.has(sticker.id);
              const isPopping = poppingId === sticker.id;
              const isWiggling = wigglingId === sticker.id;

              return (
                <button
                  key={sticker.id}
                  type="button"
                  onClick={(e) => handleStickerTap(sticker, isUnlocked, e)}
                  aria-label={
                    isUnlocked
                      ? `Pegatina ${sticker.name}`
                      : `Pegatina bloqueada, necesita ${sticker.starsRequired} estrellas`
                  }
                  className={`relative min-h-[118px] sm:min-h-[132px] rounded-[1.75rem] border-4 p-2.5 flex flex-col items-center justify-center gap-1 transition-all active:scale-95 ${
                    isUnlocked
                      ? `bg-gradient-to-br ${sticker.gradient} border-white border-b-[7px] ${sticker.borderColor} shadow-lg hover:scale-[1.03]`
                      : "bg-slate-100/90 border-dashed border-slate-300 text-slate-400"
                  } ${isNew ? "ring-4 ring-yellow-400 animate-pulse-soft" : ""} ${
                    isPopping ? "animate-star-pop" : ""
                  } ${isWiggling ? "animate-gentle-wiggle" : ""}`}
                >
                  {/* Etiqueta ¡NUEVA! */}
                  {isNew && (
                    <span className="absolute -top-2.5 -right-2 px-2 py-0.5 rounded-full bg-gradient-to-r from-rose-500 to-amber-500 text-white text-[10px] font-black shadow-md border-2 border-white">
                      ¡NUEVA!
                    </span>
                  )}

                  {/* Número de pegatina */}
                  <span
                    className={`absolute top-1.5 left-2.5 text-[11px] font-black tabular-nums ${
                      isUnlocked ? "text-slate-700/60" : "text-slate-400"
                    }`}
                  >
                    #{sticker.number}
                  </span>

                  {isUnlocked ? (
                    <>
                      <span className="text-5xl sm:text-6xl leading-none drop-shadow-md select-none">
                        {sticker.emoji}
                      </span>
                      <span className="text-xs sm:text-sm font-black text-slate-800 text-center leading-tight line-clamp-1">
                        {sticker.name}
                      </span>
                    </>
                  ) : (
                    <>
                      <div className="relative flex items-center justify-center">
                        <span className="text-4xl sm:text-5xl leading-none opacity-20 grayscale blur-[1px] select-none">
                          {sticker.emoji}
                        </span>
                        <Lock
                          className="absolute w-6 h-6 text-slate-400"
                          strokeWidth={2.6}
                        />
                      </div>
                      <span className="mt-0.5 px-2.5 py-0.5 rounded-full bg-white/90 text-amber-600 text-xs font-black tabular-nums shadow-xs">
                        ⭐ {sticker.starsRequired}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
