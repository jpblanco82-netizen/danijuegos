/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  Images,
  RotateCcw,
  Sparkles,
  SwitchCamera,
  Volume2,
} from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { PhotoAlbumModal } from "@/components/PhotoAlbumModal";
import { useTabletCamera } from "@/hooks/useTabletCamera";
import {
  FOTOMATON_LEVELS,
  PHOTO_FRAMES,
  PHOTO_PROPS,
} from "@/lib/levels";
import { savePhoto } from "@/lib/photos";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playCountdownBeep,
  playPop,
  playShutter,
  playSparkle,
  playTap,
  playVictory,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt, celebrateBig } from "@/lib/confetti";

interface PlacedSticker {
  id: string;
  emoji: string;
  xPct: number; // 0..1
  yPct: number; // 0..1
}

const STICKER_PACK = ["⭐", "❤️", "🦕", "🌈", "👑", "🚀", "🦁", "🎉"];

export default function FotomatonGamePage() {
  const { videoRef, facing, status, toggleFacing } = useTabletCamera("user");

  const [level, setLevel] = useState(1);
  const [frameId, setFrameId] = useState<string>(PHOTO_FRAMES[0].id);
  const [propId, setPropId] = useState<string>(PHOTO_PROPS[0].id);
  const [propPos, setPropPos] = useState({ xPct: 0.5, yPct: 0.24 });
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flashing, setFlashing] = useState(false);

  // Fase 2: Foto capturada lista para pegar pegatinas
  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);
  const [activeSticker, setActiveSticker] = useState<string>(STICKER_PACK[0]);
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);

  const [albumOpen, setAlbumOpen] = useState(false);
  const [showVictory, setShowVictory] = useState(false);

  const stageRef = useRef<HTMLElement | null>(null);
  const draggingPropRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const currentConfig =
    FOTOMATON_LEVELS.find((l) => l.level === level) ?? FOTOMATON_LEVELS[0];
  const currentFrame =
    PHOTO_FRAMES.find((f) => f.id === frameId) ?? PHOTO_FRAMES[0];
  const currentProp =
    PHOTO_PROPS.find((p) => p.id === propId) ?? PHOTO_PROPS[0];

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  const startLevel = useCallback(
    (nextLevel: number, shouldSpeak = true) => {
      clearTimers();
      const cfg =
        FOTOMATON_LEVELS.find((l) => l.level === nextLevel) ??
        FOTOMATON_LEVELS[0];
      setLevel(cfg.level);
      setFrameId(cfg.suggestedFrameId);
      setPropId(cfg.suggestedPropId);
      setPropPos({ xPct: 0.5, yPct: 0.22 });
      setCountdown(null);
      setCapturedUrl(null);
      setStickers([]);
      setShowVictory(false);
      if (shouldSpeak) {
        speak(`Nivel ${cfg.level}, Dani. ${cfg.posePrompt}`);
      }
    },
    [clearTimers]
  );

  useEffect(() => {
    const suggested = getSuggestedLevel("fotomaton", FOTOMATON_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      clearTimers();
      stopSpeaking();
    };
  }, [startLevel, clearTimers]);

  // Captura la foto base (vídeo real o estudio ilustrado + marco + accesorio)
  const snapPhotoBase = useCallback((): string => {
    const outW = 480;
    const outH = 360;
    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";

    const video = videoRef.current;
    if (status === "ready" && video && video.videoWidth > 0 && video.videoHeight > 0) {
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      const scale = Math.max(outW / vw, outH / vh);
      const drawW = vw * scale;
      const drawH = vh * scale;
      const dx = (outW - drawW) / 2;
      const dy = (outH - drawH) / 2;

      ctx.save();
      if (facing === "user") {
        ctx.translate(outW, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, dx, dy, drawW, drawH);
      ctx.restore();
    } else {
      const grad = ctx.createLinearGradient(0, 0, outW, outH);
      grad.addColorStop(0, "#FDE68A");
      grad.addColorStop(0.5, "#FBCFE8");
      grad.addColorStop(1, "#BAE6FD");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, outW, outH);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = 'bold 28px system-ui, sans-serif';
      ctx.fillStyle = "#4F46E5";
      ctx.fillText("📸 Estudio de Dani", outW / 2, outH * 0.65);
    }

    // Dibujar accesorio/disfraz en la posición elegida por Dani
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '72px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    ctx.fillText(currentProp.emoji, propPos.xPct * outW, propPos.yPct * outH);

    // Marco colorido + 4 esquinas temáticas
    ctx.strokeStyle = currentFrame.borderColor;
    ctx.lineWidth = 22;
    ctx.strokeRect(11, 11, outW - 22, outH - 22);

    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 5;
    ctx.strokeRect(22, 22, outW - 44, outH - 44);

    const corners: Array<[number, number, string]> = [
      [34, 36, currentFrame.cornerEmojis[0]],
      [outW - 34, 36, currentFrame.cornerEmojis[1]],
      [34, outH - 36, currentFrame.cornerEmojis[2]],
      [outW - 34, outH - 36, currentFrame.cornerEmojis[3]],
    ];
    ctx.font = '32px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    corners.forEach(([cx, cy, emoji]) => ctx.fillText(emoji, cx, cy));

    return canvas.toDataURL("image/jpeg", 0.8);
  }, [currentFrame, currentProp.emoji, facing, propPos.xPct, propPos.yPct, status, videoRef]);

  // Cuenta atrás 3, 2, 1... ¡PATATA, DANI!
  const handleStartCountdown = () => {
    if (countdown !== null || capturedUrl) return;
    clearTimers();

    setCountdown(3);
    playCountdownBeep(false);
    speak("Tres");

    timersRef.current.push(
      window.setTimeout(() => {
        setCountdown(2);
        playCountdownBeep(false);
        speak("Dos");
      }, 750)
    );

    timersRef.current.push(
      window.setTimeout(() => {
        setCountdown(1);
        playCountdownBeep(false);
        speak("Uno");
      }, 1500)
    );

    timersRef.current.push(
      window.setTimeout(() => {
        setCountdown(null);
        playCountdownBeep(true);
        playShutter();
        setFlashing(true);
        window.setTimeout(() => setFlashing(false), 180);

        const dataUrl = snapPhotoBase();
        setCapturedUrl(dataUrl);
        setStickers([]);
        burstConfettiAt(0.5, 0.5);

        if (currentConfig.minStickers > 0) {
          speak(
            `¡Patata, Dani! ¡Qué guapo! Ahora pon ${currentConfig.minStickers} pegatinas tocando tu foto.`
          );
        } else {
          speak("¡Patata, Dani! ¡Qué foto tan chula! Toca el botón verde para guardarla.");
        }
      }, 2250)
    );
  };

  // Arrastrar accesorio en vivo por el visor
  const movePropToEvent = (event: React.PointerEvent<HTMLElement>) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const xPct = Math.min(0.88, Math.max(0.12, (event.clientX - rect.left) / rect.width));
    const yPct = Math.min(0.85, Math.max(0.14, (event.clientY - rect.top) / rect.height));
    setPropPos({ xPct, yPct });
  };

  // Estampar pegatina en la foto capturada
  const handleStampSticker = (event: React.MouseEvent<HTMLElement>) => {
    if (!capturedUrl) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const xPct = Math.min(0.92, Math.max(0.08, (event.clientX - rect.left) / rect.width));
    const yPct = Math.min(0.9, Math.max(0.1, (event.clientY - rect.top) / rect.height));

    playPop();
    setStickers((prev) => [
      ...prev,
      {
        id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        emoji: activeSticker,
        xPct,
        yPct,
      },
    ]);
  };

  // Combinar foto base + pegatinas y guardar en Álbum de Dani
  const handleSaveDecoratedPhoto = useCallback(() => {
    if (!capturedUrl) return;

    const finalize = (finalDataUrl: string) => {
      savePhoto({
        dataUrl: finalDataUrl,
        game: "fotomaton",
        level: currentConfig.level,
        label: `${currentFrame.emoji} Dani · ${currentFrame.name}`,
      });

      completeLevel(
        "fotomaton",
        currentConfig.level,
        currentConfig.starsReward,
        "fotomatonPhotos"
      );
      playVictory();
      celebrateBig();
      speakDaniLevelWin(currentConfig.level, "¡Qué foto tan genial, Dani!");
      setShowVictory(true);
    };

    if (stickers.length === 0) {
      finalize(capturedUrl);
      return;
    }

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width || 480;
      canvas.height = img.height || 360;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        finalize(capturedUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '48px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
      stickers.forEach((s) => {
        ctx.fillText(s.emoji, s.xPct * canvas.width, s.yPct * canvas.height);
      });
      finalize(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => finalize(capturedUrl);
    img.src = capturedUrl;
  }, [capturedUrl, currentConfig, currentFrame.emoji, currentFrame.name, stickers]);

  const stickersReady = stickers.length >= currentConfig.minStickers;

  return (
    <main className="safe-screen flex flex-col gap-2.5 overflow-hidden bg-gradient-to-br from-pink-100 via-amber-100 to-violet-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="fotomaton"
            levels={FOTOMATON_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
        rightExtra={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playTap();
                setAlbumOpen(true);
              }}
              aria-label="Ver álbum de fotos de Dani"
              className="w-[64px] h-[64px] rounded-3xl bg-gradient-to-b from-amber-300 to-orange-400 border-4 border-white border-b-[6px] border-b-orange-600 shadow-lg flex items-center justify-center text-white active:translate-y-1 transition-transform"
            >
              <Images className="w-8 h-8" strokeWidth={2.6} />
            </button>

            {!capturedUrl && (
              <button
                type="button"
                onClick={() => {
                  playTap();
                  toggleFacing();
                }}
                aria-label="Cambiar cámara"
                className="w-[64px] h-[64px] rounded-3xl bg-gradient-to-b from-sky-400 to-blue-500 border-4 border-white border-b-[6px] border-b-blue-700 shadow-lg flex items-center justify-center text-white active:translate-y-1 transition-transform"
              >
                <SwitchCamera className="w-8 h-8" strokeWidth={2.6} />
              </button>
            )}
          </div>
        }
      />

      {/* Consigna del fotomatón */}
      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playTap();
            speak(`${currentConfig.posePrompt} ${currentConfig.objective}`);
          }}
          className="px-5 py-1.5 rounded-full bg-white/95 border-3 border-white shadow-md flex items-center gap-2.5 active:scale-95 transition-transform"
        >
          <span className="text-3xl leading-none">{currentConfig.emoji}</span>
          <span className="text-base sm:text-xl font-black text-slate-700">
            {capturedUrl && currentConfig.minStickers > 0
              ? `¡Toca tu foto para poner pegatinas! (${stickers.length}/${currentConfig.minStickers})`
              : currentConfig.objective}
          </span>
          <Volume2 className="w-6 h-6 text-pink-500" strokeWidth={2.7} />
        </button>
      </div>

      {/* Área principal */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row gap-3">
        {/* Panel lateral izquierdo: Marcos & Disfraces (antes de foto) o Pegatinas (después) */}
        <aside className="shrink-0 md:w-[170px] rounded-[2rem] bg-white/85 border-4 border-white shadow-xl p-2 flex flex-row md:flex-col items-center justify-between gap-2 overflow-x-auto md:overflow-visible">
          {!capturedUrl ? (
            <>
              <div className="flex md:grid md:grid-cols-2 gap-1.5 shrink-0">
                {PHOTO_FRAMES.map((frame) => {
                  const active = frame.id === frameId;
                  return (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() => {
                        playTap();
                        setFrameId(frame.id);
                        speak(`Marco ${frame.name}`);
                      }}
                      aria-label={`Marco ${frame.name}`}
                      style={{ borderColor: frame.borderColor }}
                      className={`w-[58px] h-[58px] rounded-2xl border-4 bg-white text-3xl flex items-center justify-center shadow-sm transition-transform active:scale-90 ${
                        active ? "scale-110 ring-4 ring-yellow-300 shadow-md" : "opacity-80"
                      }`}
                    >
                      {frame.emoji}
                    </button>
                  );
                })}
              </div>

              <div className="w-0.5 h-10 md:w-full md:h-0.5 bg-slate-200 shrink-0" />

              <div className="flex md:grid md:grid-cols-2 gap-1.5 shrink-0">
                {PHOTO_PROPS.slice(0, 6).map((prop) => {
                  const active = prop.id === propId;
                  return (
                    <button
                      key={prop.id}
                      type="button"
                      onClick={() => {
                        playSparkle();
                        setPropId(prop.id);
                        speak(prop.name);
                      }}
                      aria-label={prop.name}
                      className={`w-[58px] h-[58px] rounded-2xl border-4 text-3xl flex items-center justify-center shadow-sm transition-transform active:scale-90 ${
                        active
                          ? "bg-amber-100 border-amber-400 scale-110 shadow-md"
                          : "bg-slate-50 border-white opacity-85"
                      }`}
                    >
                      {prop.emoji}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex md:grid md:grid-cols-2 gap-2 shrink-0 w-full justify-items-center">
              {STICKER_PACK.map((emoji) => {
                const active = activeSticker === emoji;
                return (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      playTap();
                      setActiveSticker(emoji);
                    }}
                    aria-label={`Pegatina ${emoji}`}
                    className={`w-[64px] h-[64px] rounded-2xl border-4 text-4xl flex items-center justify-center shadow-md transition-transform active:scale-90 ${
                      active
                        ? "bg-yellow-200 border-amber-400 scale-110 ring-4 ring-yellow-300"
                        : "bg-white border-white"
                    }`}
                  >
                    {emoji}
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Visor de Fotomatón / Estudio de Pegatinas */}
        <section
          ref={stageRef}
          onPointerMove={(e) => {
            if (draggingPropRef.current && !capturedUrl) {
              movePropToEvent(e);
            }
          }}
          onPointerUp={() => {
            draggingPropRef.current = false;
          }}
          onPointerCancel={() => {
            draggingPropRef.current = false;
          }}
          onClick={capturedUrl ? handleStampSticker : undefined}
          style={{ borderColor: currentFrame.borderColor }}
          className="relative flex-1 min-h-0 rounded-[2.25rem] border-[10px] shadow-2xl overflow-hidden bg-gradient-to-br from-amber-100 via-pink-100 to-sky-100"
        >
          {!capturedUrl ? (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                  status === "ready" ? "opacity-100" : "opacity-0"
                } ${facing === "user" ? "-scale-x-100" : ""}`}
              />

              {/* Fondo ilustrado si no hay cámara conectada */}
              {status !== "ready" && (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2">
                  <img
                    src="/dani-avatar.png"
                    alt="Dani en el fotomatón"
                    className="w-40 h-40 sm:w-52 sm:h-52 rounded-full object-cover object-[50%_20%] border-8 border-white shadow-xl"
                  />
                  <span className="px-4 py-1 rounded-full bg-white/85 text-indigo-700 font-black text-base">
                    📸 Estudio de Dani
                  </span>
                </div>
              )}

              {/* 4 Esquinas decorativas del marco en vivo */}
              <span className="pointer-events-none absolute top-2 left-3 text-4xl sm:text-5xl z-10 drop-shadow-md">
                {currentFrame.cornerEmojis[0]}
              </span>
              <span className="pointer-events-none absolute top-2 right-3 text-4xl sm:text-5xl z-10 drop-shadow-md">
                {currentFrame.cornerEmojis[1]}
              </span>
              <span className="pointer-events-none absolute bottom-2 left-3 text-4xl sm:text-5xl z-10 drop-shadow-md">
                {currentFrame.cornerEmojis[2]}
              </span>
              <span className="pointer-events-none absolute bottom-2 right-3 text-4xl sm:text-5xl z-10 drop-shadow-md">
                {currentFrame.cornerEmojis[3]}
              </span>

              {/* Disfraz / Accesorio arrastrable */}
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  draggingPropRef.current = true;
                  playTap();
                }}
                aria-label={`Mover ${currentProp.name}`}
                style={{
                  left: `${propPos.xPct * 100}%`,
                  top: `${propPos.yPct * 100}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 text-7xl sm:text-8xl leading-none drop-shadow-[0_6px_14px_rgba(0,0,0,0.3)] cursor-grab active:cursor-grabbing active:scale-110 transition-transform"
              >
                {currentProp.emoji}
              </button>

              {/* Cuenta atrás gigante 3, 2, 1 */}
              {countdown !== null && (
                <div className="pointer-events-none absolute inset-0 z-30 bg-black/25 flex items-center justify-center">
                  <span className="text-[9rem] sm:text-[11rem] font-black text-yellow-300 drop-shadow-[0_8px_20px_rgba(0,0,0,0.5)] animate-star-pop">
                    {countdown}
                  </span>
                </div>
              )}

              {flashing && (
                <div className="pointer-events-none absolute inset-0 z-40 bg-white/95" />
              )}
            </>
          ) : (
            /* Vista de foto capturada para estampar pegatinas tocando */
            <div className="relative w-full h-full cursor-pointer bg-slate-900">
              <img
                src={capturedUrl}
                alt="Foto recién sacada por Dani"
                className="w-full h-full object-contain"
              />
              {stickers.map((s) => (
                <span
                  key={s.id}
                  style={{ left: `${s.xPct * 100}%`, top: `${s.yPct * 100}%` }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-6xl sm:text-7xl drop-shadow-lg animate-star-pop"
                >
                  {s.emoji}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Botón gigante disparador o Guardar/Repetir */}
        <div className="shrink-0 flex md:flex-col items-center justify-center gap-3 md:w-[132px]">
          {!capturedUrl ? (
            <button
              type="button"
              disabled={countdown !== null}
              onClick={handleStartCountdown}
              aria-label="Hacer foto con cuenta atrás"
              className="w-[104px] h-[104px] sm:w-[116px] sm:h-[116px] rounded-full bg-gradient-to-b from-pink-400 via-rose-500 to-red-500 border-[7px] border-white ring-6 ring-pink-300/70 shadow-2xl flex items-center justify-center active:scale-90 transition-transform animate-pulse-soft"
            >
              <Camera className="w-14 h-14 text-white drop-shadow-md" strokeWidth={2.5} />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleSaveDecoratedPhoto}
                aria-label="Guardar foto y completar nivel"
                className={`w-[96px] h-[96px] sm:w-[108px] sm:h-[108px] rounded-full border-[6px] border-white shadow-2xl flex flex-col items-center justify-center text-white active:scale-90 transition-all ${
                  stickersReady
                    ? "bg-gradient-to-b from-emerald-400 to-green-600 ring-6 ring-emerald-300/70 animate-pulse-soft"
                    : "bg-gradient-to-b from-purple-400 to-indigo-500 ring-4 ring-purple-200"
                }`}
              >
                {stickersReady ? (
                  <Check className="w-13 h-13" strokeWidth={3.2} />
                ) : (
                  <Sparkles className="w-12 h-12" strokeWidth={2.6} />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  playTap();
                  setCapturedUrl(null);
                  setStickers([]);
                  speak("¡Hagamos otra foto, Dani!");
                }}
                aria-label="Repetir foto"
                className="w-[74px] h-[74px] rounded-3xl bg-gradient-to-b from-amber-400 to-orange-500 border-4 border-white border-b-[6px] border-b-orange-700 shadow-xl flex items-center justify-center text-white active:translate-y-1 transition-transform"
              >
                <RotateCcw className="w-9 h-9" strokeWidth={2.8} />
              </button>
            </>
          )}
        </div>
      </div>

      <PhotoAlbumModal
        open={albumOpen}
        onClose={() => setAlbumOpen(false)}
        filterGame="fotomaton"
      />

      <CelebrationOverlay
        visible={showVictory}
        starsEarned={currentConfig.starsReward}
        emoji={currentFrame.emoji}
        level={currentConfig.level}
        totalLevels={FOTOMATON_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < FOTOMATON_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
