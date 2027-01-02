/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Delete,
  Download,
  Eye,
  EyeOff,
  Images,
  Lock,
  LockOpen,
  Music,
  RotateCcw,
  ShieldCheck,
  Star,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import {
  getProgress,
  getTotalLevelsForGame,
  resetAllProgress,
  resetGameProgress,
  resetStarsOnly,
  setAllGamesLocked,
  setAudioSettings,
  setGamesLocked,
  subscribeProgress,
  toggleGameLock,
  toggleGameVisibility,
  type GameId,
  type GameProgress,
} from "@/lib/storage";
import {
  clearAllPhotos,
  deletePhoto,
  getPhotos,
  subscribePhotos,
  type SavedPhoto,
} from "@/lib/photos";
import { playTap, stopSpeaking } from "@/lib/sound";
import { getUnlockedStickers, STICKERS } from "@/lib/stickers";
import { GAME_CATEGORIES } from "@/lib/categories";
import { DaniAvatar } from "@/components/DaniAvatar";

const ADULT_PIN = "1080";

const GAME_LIST: Array<{ id: GameId; emoji: string; name: string }> = [
  { id: "memory", emoji: "🦁", name: "Memory" },
  { id: "burbujas", emoji: "🫧", name: "Burbujas" },
  { id: "pizarra", emoji: "🎨", name: "Pizarra" },
  { id: "xilofono", emoji: "🎵", name: "Xilófono" },
  { id: "intruso", emoji: "🔍", name: "Diferente" },
  { id: "contar", emoji: "🐥", name: "Contar" },
  { id: "aventura", emoji: "🦸", name: "Aventura" },
  { id: "nieve", emoji: "⛄", name: "Muñeco" },
  { id: "tobogan", emoji: "🌈", name: "Tobogán" },
  { id: "colorear", emoji: "🖍️", name: "Colorear" },
  { id: "sombras", emoji: "🐾", name: "Sombras" },
  { id: "series", emoji: "🚂", name: "Series" },
  { id: "puzzle", emoji: "🧩", name: "Puzzles" },
  { id: "letras", emoji: "🔤", name: "Letras" },
  { id: "laberinto", emoji: "🐰", name: "Laberinto" },
  { id: "ordenar", emoji: "📏", name: "Ordenar" },
  { id: "sumas", emoji: "➕", name: "Sumas" },
  { id: "clasificar", emoji: "🧺", name: "Clasificar" },
  { id: "topos", emoji: "🐹", name: "Topos" },
  { id: "eco", emoji: "🎧", name: "Eco Musical" },
  { id: "formas", emoji: "🔷", name: "Formas" },
  { id: "buscar", emoji: "🔎", name: "Buscar" },
  { id: "safari", emoji: "🦖", name: "Safari" },
  { id: "fotomaton", emoji: "📸", name: "Fotomatón" },
  { id: "unicornio", emoji: "🦄", name: "Unicornio" },
];

interface AdultModeModalProps {
  open: boolean;
  onClose: () => void;
}

export function AdultModeModal({ open, onClose }: AdultModeModalProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState(false);
  const [progress, setProgress] = useState<GameProgress>(() => getProgress());
  const [photos, setPhotos] = useState<SavedPhoto[]>([]);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useEffect(() => {
    setProgress(getProgress());
    setPhotos(getPhotos());
    const unsubProgress = subscribeProgress((next) => setProgress(next));
    const unsubPhotos = subscribePhotos((next) => setPhotos(next));
    return () => {
      unsubProgress();
      unsubPhotos();
    };
  }, []);

  // Reset lock & transient UI whenever modal opens/closes
  useEffect(() => {
    if (!open) {
      setUnlocked(false);
      setPin("");
      setPinError(false);
      setConfirmResetAll(false);
      setFeedbackMessage(null);
    } else {
      stopSpeaking();
    }
  }, [open]);

  const showNotice = useCallback((msg: string) => {
    setFeedbackMessage(msg);
    window.setTimeout(() => {
      setFeedbackMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const handleDigit = useCallback(
    (digit: string) => {
      if (unlocked || pin.length >= 4) return;
      playTap();
      const nextPin = pin + digit;
      setPin(nextPin);
      setPinError(false);

      if (nextPin.length === 4) {
        if (nextPin === ADULT_PIN) {
          setUnlocked(true);
          setPin("");
        } else {
          setPinError(true);
          window.setTimeout(() => {
            setPin("");
            setPinError(false);
          }, 550);
        }
      }
    },
    [pin, unlocked]
  );

  const handleBackspace = useCallback(() => {
    if (unlocked || pin.length === 0) return;
    playTap();
    setPin((prev) => prev.slice(0, -1));
    setPinError(false);
  }, [pin.length, unlocked]);

  // Keyboard support for PC testing
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (!unlocked) {
        if (/^[0-9]$/.test(event.key)) {
          handleDigit(event.key);
        } else if (event.key === "Backspace") {
          handleBackspace();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, unlocked, handleDigit, handleBackspace, onClose]);

  if (!open) return null;

  const totalCompletedLevels = GAME_LIST.reduce(
    (acc, g) => acc + (progress.completedLevels[g.id]?.length ?? 0),
    0
  );
  const totalPossibleLevels = GAME_LIST.reduce(
    (acc, g) => acc + getTotalLevelsForGame(g.id),
    0
  );
  const visibleCount = GAME_LIST.length - progress.hiddenGames.length;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92dvh] rounded-[2rem] bg-white border-4 border-slate-200 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Cabecera del modal */}
        <div className="shrink-0 px-6 py-4 bg-slate-800 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {unlocked ? (
              <ShieldCheck className="w-7 h-7 text-emerald-400" />
            ) : (
              <Lock className="w-7 h-7 text-amber-300" />
            )}
            <div>
              <h2 className="text-xl font-black leading-tight">Modo Adulto</h2>
              <p className="text-xs text-slate-300 font-medium">
                {unlocked
                  ? "Control parental y gestión de progreso"
                  : "Introduce el PIN de acceso"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modo adulto"
            className="w-12 h-12 rounded-2xl bg-slate-700 hover:bg-slate-600 text-white flex items-center justify-center active:scale-95 transition-transform"
          >
            <X className="w-6 h-6" strokeWidth={2.8} />
          </button>
        </div>

        {/* Vista 1: Teclado PIN (1080) */}
        {!unlocked ? (
          <div className="p-6 flex flex-col items-center gap-5">
            {/* Indicadores de los 4 dígitos */}
            <div
              className={`flex items-center gap-4 py-2 ${
                pinError ? "animate-gentle-wiggle" : ""
              }`}
            >
              {[0, 1, 2, 3].map((idx) => {
                const filled = idx < pin.length;
                return (
                  <div
                    key={idx}
                    className={`w-14 h-14 rounded-2xl border-4 flex items-center justify-center text-3xl font-black transition-all ${
                      pinError
                        ? "border-rose-400 bg-rose-50 text-rose-500"
                        : filled
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700 scale-105"
                          : "border-slate-200 bg-slate-50 text-slate-300"
                    }`}
                  >
                    {filled ? "●" : ""}
                  </div>
                );
              })}
            </div>

            {pinError && (
              <p className="text-sm font-bold text-rose-600 -mt-2">
                PIN incorrecto. Inténtalo de nuevo.
              </p>
            )}

            {/* Teclado numérico táctil grande */}
            <div className="grid grid-cols-3 gap-3 w-full max-w-xs">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleDigit(digit)}
                  className="h-16 rounded-2xl bg-slate-100 hover:bg-slate-200 border-b-4 border-slate-300 text-2xl font-black text-slate-800 active:translate-y-0.5 transition-all"
                >
                  {digit}
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  playTap();
                  setPin("");
                  setPinError(false);
                }}
                className="h-16 rounded-2xl bg-rose-50 hover:bg-rose-100 border-b-4 border-rose-200 text-base font-black text-rose-600 active:translate-y-0.5 transition-all"
              >
                Limpiar
              </button>

              <button
                type="button"
                onClick={() => handleDigit("0")}
                className="h-16 rounded-2xl bg-slate-100 hover:bg-slate-200 border-b-4 border-slate-300 text-2xl font-black text-slate-800 active:translate-y-0.5 transition-all"
              >
                0
              </button>

              <button
                type="button"
                onClick={handleBackspace}
                aria-label="Borrar último dígito"
                className="h-16 rounded-2xl bg-slate-100 hover:bg-slate-200 border-b-4 border-slate-300 text-slate-700 flex items-center justify-center active:translate-y-0.5 transition-all"
              >
                <Delete className="w-7 h-7" />
              </button>
            </div>
          </div>
        ) : (
          /* Vista 2: Panel de Control de Adultos */
          <div className="touch-scroll-y flex-1 min-h-0 p-5 sm:p-6 flex flex-col gap-5">
            {feedbackMessage && (
              <div className="px-4 py-3 rounded-2xl bg-emerald-50 border-2 border-emerald-200 text-emerald-800 font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{feedbackMessage}</span>
              </div>
            )}

            {/* Resumen global */}
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-sky-50 border-2 border-sky-200">
              <DaniAvatar size="sm" mood="happy" />
              <div>
                <div className="text-lg font-black text-slate-800 leading-tight">
                  Progreso de Dani
                </div>
                <div className="text-xs font-bold text-slate-500">
                  {totalCompletedLevels} de {totalPossibleLevels} niveles · {progress.stars} ⭐ · {getUnlockedStickers(progress.stars).length}/{STICKERS.length} pegatinas
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 flex items-center gap-3">
                <Star className="w-9 h-9 text-amber-500 fill-amber-400 shrink-0" />
                <div>
                  <div className="text-2xl font-black text-amber-900 tabular-nums">
                    {progress.stars}
                  </div>
                  <div className="text-xs font-bold text-amber-700">
                    Estrellas totales
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-50 border-2 border-indigo-200 flex items-center gap-3">
                <ShieldCheck className="w-9 h-9 text-indigo-500 shrink-0" />
                <div>
                  <div className="text-2xl font-black text-indigo-900 tabular-nums">
                    {totalCompletedLevels} / {totalPossibleLevels}
                  </div>
                  <div className="text-xs font-bold text-indigo-700">
                    Niveles completados
                  </div>
                </div>
              </div>
            </div>

            {/* Ajustes rápidos de audio */}
            <section className="flex flex-col gap-2.5">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-500">
                Audio y Voz
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = !progress.voiceEnabled;
                    setAudioSettings({ voiceEnabled: next });
                    if (!next) stopSpeaking();
                    showNotice(next ? "Voz en español activada" : "Voz en español desactivada");
                  }}
                  className={`p-3.5 rounded-2xl border-2 flex items-center justify-between font-bold transition-colors ${
                    progress.voiceEnabled
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                      : "bg-slate-100 border-slate-200 text-slate-500"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Volume2 className="w-5 h-5" />
                    <span>Voz hablada (es-ES)</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-white shadow-xs">
                    {progress.voiceEnabled ? "ON" : "OFF"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = !progress.sfxEnabled;
                    setAudioSettings({ sfxEnabled: next });
                    showNotice(next ? "Efectos musicales activados" : "Efectos musicales silenciados");
                  }}
                  className={`p-3.5 rounded-2xl border-2 flex items-center justify-between font-bold transition-colors ${
                    progress.sfxEnabled
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                      : "bg-slate-100 border-slate-200 text-slate-500"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Music className="w-5 h-5" />
                    <span>Sonidos y música</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-white shadow-xs">
                    {progress.sfxEnabled ? "ON" : "OFF"}
                  </span>
                </button>
              </div>
            </section>

            {/* Progreso, candado y visibilidad por juego */}
            <section className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-500">
                  Juegos (candado, visibilidad y progreso)
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      setAllGamesLocked(true);
                      showNotice("Todos los juegos bloqueados con candado");
                    }}
                    className="px-2.5 py-1 rounded-xl bg-rose-100 hover:bg-rose-200 border border-rose-200 text-rose-700 text-xs font-black flex items-center gap-1 active:scale-95 transition-transform"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Bloquear todos</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      setAllGamesLocked(false);
                      showNotice("Todos los juegos desbloqueados");
                    }}
                    className="px-2.5 py-1 rounded-xl bg-emerald-100 hover:bg-emerald-200 border border-emerald-200 text-emerald-700 text-xs font-black flex items-center gap-1 active:scale-95 transition-transform"
                  >
                    <LockOpen className="w-3.5 h-3.5" />
                    <span>Abrir todos</span>
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-4">
                {GAME_CATEGORIES.map((category) => {
                  const categoryGames = GAME_LIST.filter((g) =>
                    category.gameIds.includes(g.id)
                  );
                  const lockedInCat = categoryGames.filter((g) =>
                    progress.lockedGames.includes(g.id)
                  ).length;
                  const allLockedInCat =
                    categoryGames.length > 0 &&
                    lockedInCat === categoryGames.length;

                  return (
                    <div key={category.id} className="flex flex-col gap-2">
                      <div
                        className={`px-3 py-2 rounded-2xl border flex items-center justify-between gap-2 flex-wrap ${category.chipBg}`}
                      >
                        <div className="flex items-center gap-2 font-black text-sm">
                          <span className="text-lg leading-none">
                            {category.emoji}
                          </span>
                          <span>{category.label}</span>
                          <span className="px-2 py-0.5 rounded-full bg-white/80 text-xs font-black tabular-nums">
                            {lockedInCat > 0
                              ? `🔒 ${lockedInCat}/${categoryGames.length}`
                              : `${categoryGames.length} juegos`}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            playTap();
                            setGamesLocked(category.gameIds, !allLockedInCat);
                            showNotice(
                              allLockedInCat
                                ? `Categoría ${category.label} desbloqueada`
                                : `Categoría ${category.label} bloqueada con candado`
                            );
                          }}
                          className={`px-2.5 py-1 rounded-xl border text-xs font-black flex items-center gap-1 active:scale-95 transition-transform ${
                            allLockedInCat
                              ? "bg-emerald-100 hover:bg-emerald-200 border-emerald-300 text-emerald-800"
                              : "bg-rose-100 hover:bg-rose-200 border-rose-200 text-rose-700"
                          }`}
                        >
                          {allLockedInCat ? (
                            <>
                              <LockOpen className="w-3.5 h-3.5" />
                              <span>Abrir grupo</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3.5 h-3.5" />
                              <span>Bloquear grupo</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {categoryGames.map((game) => {
                          const done =
                            progress.completedLevels[game.id]?.length ?? 0;
                          const hidden = progress.hiddenGames.includes(game.id);
                          const locked = progress.lockedGames.includes(game.id);
                          const cannotHide = !hidden && visibleCount <= 1;

                          return (
                            <div
                              key={game.id}
                              className={`p-3 rounded-2xl border-2 flex items-center justify-between gap-2 ${
                                locked
                                  ? "bg-rose-50/80 border-rose-200"
                                  : hidden
                                    ? "bg-slate-100 border-slate-200 opacity-75"
                                    : "bg-slate-50 border-slate-200"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="text-3xl leading-none">
                                  {game.emoji}
                                </span>
                                <div className="min-w-0">
                                  <div className="font-black text-slate-800 truncate flex items-center gap-1.5">
                                    <span className="truncate">{game.name}</span>
                                    {locked && (
                                      <span className="px-1.5 py-0.5 rounded-md bg-rose-500 text-white text-[10px] font-black shrink-0">
                                        🔒
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs font-bold text-slate-500">
                                    ⭐ {done}/{getTotalLevelsForGame(game.id)}{" "}
                                    niveles
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    playTap();
                                    toggleGameLock(game.id);
                                    showNotice(
                                      locked
                                        ? `${game.name} desbloqueado para Dani`
                                        : `${game.name} bloqueado con candado`
                                    );
                                  }}
                                  title={
                                    locked
                                      ? "Quitar candado"
                                      : "Bloquear juego con candado"
                                  }
                                  aria-label={
                                    locked
                                      ? `Desbloquear ${game.name}`
                                      : `Bloquear ${game.name}`
                                  }
                                  className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors active:scale-95 ${
                                    locked
                                      ? "bg-rose-500 border-rose-600 text-white shadow-xs"
                                      : "bg-emerald-100 border-emerald-200 text-emerald-700"
                                  }`}
                                >
                                  {locked ? (
                                    <Lock className="w-5 h-5" />
                                  ) : (
                                    <LockOpen className="w-5 h-5" />
                                  )}
                                </button>

                                <button
                                  type="button"
                                  disabled={cannotHide}
                                  onClick={() => {
                                    playTap();
                                    toggleGameVisibility(game.id);
                                    showNotice(
                                      hidden
                                        ? `${game.name} visible en el menú`
                                        : `${game.name} oculto del menú`
                                    );
                                  }}
                                  title={
                                    hidden ? "Mostrar juego" : "Ocultar juego"
                                  }
                                  aria-label={
                                    hidden
                                      ? `Mostrar ${game.name}`
                                      : `Ocultar ${game.name}`
                                  }
                                  className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${
                                    cannotHide
                                      ? "bg-slate-100 border-slate-200 text-slate-300"
                                      : hidden
                                        ? "bg-slate-200 border-slate-300 text-slate-600"
                                        : "bg-sky-100 border-sky-200 text-sky-700"
                                  }`}
                                >
                                  {hidden ? (
                                    <EyeOff className="w-5 h-5" />
                                  ) : (
                                    <Eye className="w-5 h-5" />
                                  )}
                                </button>

                                <button
                                  type="button"
                                  disabled={done === 0}
                                  onClick={() => {
                                    playTap();
                                    resetGameProgress(game.id);
                                    showNotice(
                                      `Progreso de ${game.name} reiniciado`
                                    );
                                  }}
                                  title="Reiniciar niveles de este juego"
                                  aria-label={`Reiniciar ${game.name}`}
                                  className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${
                                    done === 0
                                      ? "bg-slate-100 border-slate-200 text-slate-300"
                                      : "bg-amber-100 border-amber-200 text-amber-700 active:scale-95"
                                  }`}
                                >
                                  <RotateCcw className="w-5 h-5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Álbum de fotos de Dani (descargar o borrar) */}
            <section className="flex flex-col gap-2.5 pt-1 border-t-2 border-slate-100">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <Images className="w-4 h-4" />
                  <span>Álbum de fotos de Dani ({photos.length})</span>
                </h3>
                {photos.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      clearAllPhotos();
                      showNotice("Álbum de fotos vaciado");
                    }}
                    className="text-xs font-black text-rose-600 hover:underline"
                  >
                    Vaciar álbum
                  </button>
                )}
              </div>

              {photos.length === 0 ? (
                <p className="text-xs font-bold text-slate-400">
                  Las fotos de Safari y Fotomatón se guardan solo en esta tablet.
                </p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="relative rounded-xl overflow-hidden border-2 border-slate-200 bg-slate-100"
                    >
                      <img
                        src={photo.dataUrl}
                        alt={photo.label}
                        className="w-full aspect-[4/3] object-cover"
                      />
                      <div className="flex items-center justify-between p-1 bg-white">
                        <a
                          href={photo.dataUrl}
                          download={`dani-${photo.game}-n${photo.level}.jpg`}
                          aria-label="Descargar foto"
                          className="p-1.5 rounded-lg bg-sky-100 text-sky-700"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            playTap();
                            deletePhoto(photo.id);
                            showNotice("Foto eliminada");
                          }}
                          aria-label="Eliminar foto"
                          className="p-1.5 rounded-lg bg-rose-100 text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Zona de reinicio global */}
            <section className="flex flex-col gap-2.5 pt-1 border-t-2 border-slate-100">
              <h3 className="text-sm font-black uppercase tracking-wider text-rose-500">
                Reiniciar progreso
              </h3>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    resetStarsOnly();
                    showNotice("Contador de estrellas puesto a 0");
                  }}
                  className="flex-1 py-3 px-4 rounded-2xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-200 text-amber-900 font-black flex items-center justify-center gap-2 active:scale-98 transition-all"
                >
                  <Star className="w-5 h-5" />
                  <span>Resetear solo estrellas</span>
                </button>

                {!confirmResetAll ? (
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      setConfirmResetAll(true);
                    }}
                    className="flex-1 py-3 px-4 rounded-2xl bg-rose-500 hover:bg-rose-600 border-b-4 border-rose-700 text-white font-black flex items-center justify-center gap-2 active:translate-y-0.5 transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                    <span>Resetear TODO</span>
                  </button>
                ) : (
                  <div className="flex-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playTap();
                        resetAllProgress();
                        setConfirmResetAll(false);
                        showNotice("¡Todo el progreso y estrellas reiniciados!");
                      }}
                      className="flex-1 py-3 px-3 rounded-2xl bg-red-600 border-b-4 border-red-800 text-white font-black active:translate-y-0.5"
                    >
                      Sí, borrar todo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playTap();
                        setConfirmResetAll(false);
                      }}
                      className="py-3 px-4 rounded-2xl bg-slate-200 text-slate-700 font-black"
                    >
                      No
                    </button>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
