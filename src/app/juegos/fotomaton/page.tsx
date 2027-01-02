/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  Images,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  SwitchCamera,
  Trash2,
  Undo2,
  Volume2,
  Wand2,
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
import {
  CAMERA_FILTERS,
  getPhotoFrameSvg,
  getPhotoPropSvg,
  getVinylStickerSvg,
  loadSvgImage,
  svgToDataUrl,
  VINYL_STICKERS,
  type CameraFilterId,
} from "@/lib/cameraArt";
import { savePhoto } from "@/lib/photos";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playCountdownBeep,
  playShutter,
  playSparkle,
  playStickerStamp,
  playTap,
  playVictory,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt, celebrateBig } from "@/lib/confetti";

type StudioTab = "frames" | "props" | "filters";

interface ActiveProp {
  uid: string;
  propId: string;
  xPct: number;
  yPct: number;
  scale: number; // 0.7..1.6
}

interface PlacedSticker {
  id: string;
  stickerId: string;
  xPct: number;
  yPct: number;
  rotation: number;
}

export default function FotomatonGamePage() {
  const { videoRef, facing, status, toggleFacing } = useTabletCamera("user");

  const [level, setLevel] = useState(1);
  const [studioTab, setStudioTab] = useState<StudioTab>("props");
  const [frameId, setFrameId] = useState<string>(PHOTO_FRAMES[0].id);
  const [filterId, setFilterId] = useState<CameraFilterId>("normal");
  const [activeProps, setActiveProps] = useState<ActiveProp[]>([]);
  const [selectedPropUid, setSelectedPropUid] = useState<string | null>(null);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [shutterClosed, setShutterClosed] = useState(false);
  const [flashing, setFlashing] = useState(false);

  // Fase 2: Estudio de pegatinas de vinilo
  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);
  const [activeStickerId, setActiveStickerId] = useState<string>(
    VINYL_STICKERS[0].id
  );
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);

  const [albumOpen, setAlbumOpen] = useState(false);
  const [showVictory, setShowVictory] = useState(false);

  const stageRef = useRef<HTMLElement | null>(null);
  const draggingPropUidRef = useRef<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const currentConfig =
    FOTOMATON_LEVELS.find((l) => l.level === level) ?? FOTOMATON_LEVELS[0];
  const currentFrame =
    PHOTO_FRAMES.find((f) => f.id === frameId) ?? PHOTO_FRAMES[0];
  const currentFilter =
    CAMERA_FILTERS.find((f) => f.id === filterId) ?? CAMERA_FILTERS[0];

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
      const initialProp: ActiveProp = {
        uid: `prop-init-${cfg.level}`,
        propId: cfg.suggestedPropId,
        xPct: 0.5,
        yPct: 0.24,
        scale: 1.05,
      };
      setLevel(cfg.level);
      setFrameId(cfg.suggestedFrameId);
      setFilterId("normal");
      setActiveProps([initialProp]);
      setSelectedPropUid(initialProp.uid);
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

  // Añadir o quitar disfraz (permite combinar varios a la vez!)
  const handleToggleProp = (propId: string, propName: string) => {
    playSparkle();
    const existing = activeProps.find((p) => p.propId === propId);
    if (existing) {
      setActiveProps((prev) => prev.filter((p) => p.uid !== existing.uid));
      if (selectedPropUid === existing.uid) setSelectedPropUid(null);
      return;
    }

    // Colocación inteligente según el tipo de disfraz
    const yDefault =
      propId === "gafas" || propId === "estrella"
        ? 0.44
        : propId === "bigote"
          ? 0.62
          : propId === "dino"
            ? 0.68
            : 0.22;
    const xDefault = propId === "dino" ? 0.76 : 0.5;

    const next: ActiveProp = {
      uid: `p-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      propId,
      xPct: xDefault,
      yPct: yDefault,
      scale: propId === "astronauta" ? 1.35 : 1.05,
    };
    setActiveProps((prev) => [...prev.slice(-3), next]);
    setSelectedPropUid(next.uid);
    speak(propName);
  };

  const adjustSelectedPropScale = (delta: number) => {
    if (!selectedPropUid) return;
    playTap();
    setActiveProps((prev) =>
      prev.map((p) =>
        p.uid === selectedPropUid
          ? { ...p, scale: Math.min(1.75, Math.max(0.65, p.scale + delta)) }
          : p
      )
    );
  };

  const removeSelectedProp = () => {
    if (!selectedPropUid) return;
    playTap();
    setActiveProps((prev) => prev.filter((p) => p.uid !== selectedPropUid));
    setSelectedPropUid(null);
  };

  // Captura de alta definición 720x540 con filtro real + todos los disfraces SVG + marco ilustrado
  const snapPhotoBase = useCallback(async (): Promise<string> => {
    const outW = 720;
    const outH = 540;
    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";

    const video = videoRef.current;
    ctx.save();
    if (currentFilter.cssFilter !== "none") {
      ctx.filter = currentFilter.cssFilter;
    }

    if (status === "ready" && video && video.videoWidth > 0 && video.videoHeight > 0) {
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      const scale = Math.max(outW / vw, outH / vh);
      const drawW = vw * scale;
      const drawH = vh * scale;
      const dx = (outW - drawW) / 2;
      const dy = (outH - drawH) / 2;

      if (facing === "user") {
        ctx.translate(outW, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, dx, dy, drawW, drawH);
    } else {
      // Estudio fotográfico ilustrado de respaldo con Dani
      const grad = ctx.createRadialGradient(
        outW / 2,
        outH * 0.45,
        40,
        outW / 2,
        outH / 2,
        outW * 0.65
      );
      grad.addColorStop(0, "#FEF3C7");
      grad.addColorStop(0.55, "#FBCFE8");
      grad.addColorStop(1, "#93C5FD");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, outW, outH);

      const avatarImg = await new Promise<HTMLImageElement | null>((resolve) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => resolve(null);
        im.src = "/dani-avatar.png";
      });
      if (avatarImg) {
        const r = 135;
        ctx.save();
        ctx.beginPath();
        ctx.arc(outW / 2, outH * 0.52, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(avatarImg, outW / 2 - r, outH * 0.52 - r, r * 2, r * 2);
        ctx.restore();
      }
    }
    ctx.restore();

    // Dibujar todos los disfraces SVG nítidos en sus posiciones y escalas reales
    for (const prop of activeProps) {
      const propImg = await loadSvgImage(getPhotoPropSvg(prop.propId));
      if (!propImg) continue;
      const w = 210 * prop.scale;
      const h = (w * 180) / 240;
      ctx.drawImage(propImg, prop.xPct * outW - w / 2, prop.yPct * outH - h / 2, w, h);
    }

    // Dibujar el marco ilustrado de estudio encima a pantalla completa
    const frameImg = await loadSvgImage(getPhotoFrameSvg(currentFrame.id));
    if (frameImg) {
      ctx.drawImage(frameImg, 0, 0, outW, outH);
    }

    return canvas.toDataURL("image/jpeg", 0.84);
  }, [activeProps, currentFilter.cssFilter, currentFrame.id, facing, status, videoRef]);

  // Cuenta atrás ágil 3, 2, 1... ¡PATATA, DANI! + obturador DSLR
  const handleStartCountdown = () => {
    if (countdown !== null || capturedUrl) return;
    clearTimers();
    setSelectedPropUid(null);

    setCountdown(3);
    playCountdownBeep(false);
    speak("Tres");

    timersRef.current.push(
      window.setTimeout(() => {
        setCountdown(2);
        playCountdownBeep(false);
        speak("Dos");
      }, 600)
    );

    timersRef.current.push(
      window.setTimeout(() => {
        setCountdown(1);
        playCountdownBeep(false);
        speak("Uno");
      }, 1200)
    );

    timersRef.current.push(
      window.setTimeout(() => {
        setCountdown(null);
        playCountdownBeep(true);
        playShutter();
        setShutterClosed(true);

        window.setTimeout(async () => {
          const dataUrl = await snapPhotoBase();
          setShutterClosed(false);
          setFlashing(true);
          window.setTimeout(() => setFlashing(false), 160);

          setCapturedUrl(dataUrl);
          setStickers([]);
          burstConfettiAt(0.5, 0.5);

          if (currentConfig.minStickers > 0) {
            speak(
              `¡Patata, Dani! ¡Qué fotaza! Ahora pega ${currentConfig.minStickers} pegatinas tocando tu foto.`
            );
          } else {
            speak(
              "¡Patata, Dani! ¡Qué guapo sales! Toca el botón verde para guardarla."
            );
          }
        }, 100);
      }, 1800)
    );
  };

  const moveDraggingProp = (event: React.PointerEvent<HTMLElement>) => {
    const uid = draggingPropUidRef.current;
    const stage = stageRef.current;
    if (!uid || !stage) return;
    const rect = stage.getBoundingClientRect();
    const xPct = Math.min(0.9, Math.max(0.1, (event.clientX - rect.left) / rect.width));
    const yPct = Math.min(0.88, Math.max(0.12, (event.clientY - rect.top) / rect.height));
    setActiveProps((prev) =>
      prev.map((p) => (p.uid === uid ? { ...p, xPct, yPct } : p))
    );
  };

  // Estampar pegatina de vinilo sobre la foto
  const handleStampSticker = (event: React.MouseEvent<HTMLElement>) => {
    if (!capturedUrl) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const xPct = Math.min(0.92, Math.max(0.08, (event.clientX - rect.left) / rect.width));
    const yPct = Math.min(0.9, Math.max(0.1, (event.clientY - rect.top) / rect.height));

    playStickerStamp();
    setStickers((prev) => [
      ...prev,
      {
        id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        stickerId: activeStickerId,
        xPct,
        yPct,
        rotation: Math.round((Math.random() - 0.5) * 26),
      },
    ]);
  };

  // Combinar foto base + pegatinas de vinilo vectoriales y guardar
  const handleSaveDecoratedPhoto = useCallback(async () => {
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
      speakDaniLevelWin(currentConfig.level, "¡Qué foto tan espectacular, Dani!");
      setShowVictory(true);
    };

    if (stickers.length === 0) {
      finalize(capturedUrl);
      return;
    }

    const baseImg = await new Promise<HTMLImageElement | null>((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = capturedUrl;
    });

    if (!baseImg) {
      finalize(capturedUrl);
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = baseImg.width || 720;
    canvas.height = baseImg.height || 540;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      finalize(capturedUrl);
      return;
    }

    ctx.drawImage(baseImg, 0, 0, canvas.width, canvas.height);

    for (const s of stickers) {
      const stkImg = await loadSvgImage(getVinylStickerSvg(s.stickerId));
      if (!stkImg) continue;
      const size = 96;
      ctx.save();
      ctx.translate(s.xPct * canvas.width, s.yPct * canvas.height);
      ctx.rotate((s.rotation * Math.PI) / 180);
      ctx.drawImage(stkImg, -size / 2, -size / 2, size, size);
      ctx.restore();
    }

    finalize(canvas.toDataURL("image/jpeg", 0.84));
  }, [capturedUrl, currentConfig, currentFrame.emoji, currentFrame.name, stickers]);

  const stickersReady = stickers.length >= currentConfig.minStickers;
  const frameSvgUrl = svgToDataUrl(getPhotoFrameSvg(currentFrame.id));

  return (
    <main className="safe-screen flex flex-col gap-2.5 overflow-hidden bg-gradient-to-br from-fuchsia-100 via-rose-100 to-amber-100">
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

      {/* Consigna del estudio */}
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
              ? `¡Pega pegatinas tocando tu foto! (${stickers.length}/${currentConfig.minStickers})`
              : currentConfig.objective}
          </span>
          <Volume2 className="w-6 h-6 text-pink-500" strokeWidth={2.7} />
        </button>
      </div>

      {/* Área principal del Estudio */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row gap-3">
        {/* Panel lateral izquierdo: Pestañas de Disfraces / Marcos / Filtros o Pegatinas de vinilo */}
        <aside className="shrink-0 md:w-[196px] rounded-[2rem] bg-white/90 border-4 border-white shadow-xl p-2.5 flex flex-row md:flex-col items-center gap-2 overflow-x-auto md:overflow-visible">
          {!capturedUrl ? (
            <>
              {/* 3 pestañas visuales grandes */}
              <div className="flex md:grid md:grid-cols-3 gap-1.5 w-auto md:w-full shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setStudioTab("props");
                  }}
                  aria-label="Disfraces"
                  className={`w-[54px] md:w-full h-[52px] rounded-2xl text-2xl flex items-center justify-center border-2 transition-all ${
                    studioTab === "props"
                      ? "bg-amber-400 border-amber-500 text-white shadow-md scale-105"
                      : "bg-slate-100 border-white"
                  }`}
                >
                  👑
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setStudioTab("frames");
                  }}
                  aria-label="Marcos de estudio"
                  className={`w-[54px] md:w-full h-[52px] rounded-2xl text-2xl flex items-center justify-center border-2 transition-all ${
                    studioTab === "frames"
                      ? "bg-pink-500 border-pink-600 text-white shadow-md scale-105"
                      : "bg-slate-100 border-white"
                  }`}
                >
                  🖼️
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setStudioTab("filters");
                  }}
                  aria-label="Filtros mágicos"
                  className={`w-[54px] md:w-full h-[52px] rounded-2xl flex items-center justify-center border-2 transition-all ${
                    studioTab === "filters"
                      ? "bg-violet-500 border-violet-600 text-white shadow-md scale-105"
                      : "bg-slate-100 border-white text-violet-600"
                  }`}
                >
                  <Wand2 className="w-6 h-6" strokeWidth={2.6} />
                </button>
              </div>

              {/* Contenido de la pestaña activa */}
              {studioTab === "props" && (
                <div className="flex md:grid md:grid-cols-2 gap-1.5 shrink-0 w-auto md:w-full">
                  {PHOTO_PROPS.slice(0, 8).map((prop) => {
                    const isOn = activeProps.some((p) => p.propId === prop.id);
                    return (
                      <button
                        key={prop.id}
                        type="button"
                        onClick={() => handleToggleProp(prop.id, prop.name)}
                        aria-label={prop.name}
                        className={`w-[64px] h-[64px] md:w-full rounded-2xl border-3 p-1.5 flex items-center justify-center transition-all active:scale-90 ${
                          isOn
                            ? "bg-amber-100 border-amber-400 ring-3 ring-yellow-300 shadow-md scale-105"
                            : "bg-slate-50 border-white hover:bg-slate-100"
                        }`}
                      >
                        <img
                          src={svgToDataUrl(getPhotoPropSvg(prop.id))}
                          alt={prop.name}
                          className="w-full h-full object-contain"
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              {studioTab === "frames" && (
                <div className="flex md:grid md:grid-cols-2 gap-1.5 shrink-0 w-auto md:w-full">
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
                        className={`w-[64px] h-[64px] md:w-full rounded-2xl border-4 bg-white flex flex-col items-center justify-center gap-0.5 shadow-sm transition-transform active:scale-90 ${
                          active
                            ? "scale-105 ring-4 ring-yellow-300 shadow-md"
                            : "opacity-85"
                        }`}
                      >
                        <span className="text-2xl leading-none">{frame.emoji}</span>
                        <span className="text-[10px] font-black text-slate-700 leading-none truncate max-w-full px-1">
                          {frame.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {studioTab === "filters" && (
                <div className="flex md:grid md:grid-cols-2 gap-1.5 shrink-0 w-auto md:w-full">
                  {CAMERA_FILTERS.map((flt) => {
                    const active = flt.id === filterId;
                    return (
                      <button
                        key={flt.id}
                        type="button"
                        onClick={() => {
                          playSparkle();
                          setFilterId(flt.id);
                          speak(`Filtro ${flt.name}`);
                        }}
                        aria-label={`Filtro ${flt.name}`}
                        className={`w-[64px] h-[64px] md:w-full rounded-2xl bg-gradient-to-br ${flt.swatchClass} border-4 border-white text-white flex flex-col items-center justify-center gap-0.5 shadow-md transition-transform active:scale-90 ${
                          active ? "scale-105 ring-4 ring-yellow-300" : "opacity-85"
                        }`}
                      >
                        <span className="text-2xl leading-none">{flt.emoji}</span>
                        <span className="text-[10px] font-black leading-none drop-shadow-xs">
                          {flt.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Controles de tamaño del disfraz seleccionado */}
              {selectedPropUid && (
                <div className="hidden md:flex items-center justify-center gap-1.5 w-full pt-1 mt-auto border-t-2 border-slate-100">
                  <button
                    type="button"
                    onClick={() => adjustSelectedPropScale(-0.15)}
                    aria-label="Hacer disfraz más pequeño"
                    className="flex-1 h-12 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center active:scale-90"
                  >
                    <Minus className="w-6 h-6" strokeWidth={3} />
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustSelectedPropScale(0.15)}
                    aria-label="Hacer disfraz más grande"
                    className="flex-1 h-12 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center active:scale-90"
                  >
                    <Plus className="w-6 h-6" strokeWidth={3} />
                  </button>
                  <button
                    type="button"
                    onClick={removeSelectedProp}
                    aria-label="Quitar disfraz"
                    className="flex-1 h-12 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center active:scale-90"
                  >
                    <Trash2 className="w-5 h-5" strokeWidth={2.6} />
                  </button>
                </div>
              )}
            </>
          ) : (
            /* Bandeja de pegatinas troqueladas de vinilo */
            <div className="flex md:grid md:grid-cols-2 gap-2 shrink-0 w-full justify-items-center">
              {VINYL_STICKERS.map((stk) => {
                const active = activeStickerId === stk.id;
                return (
                  <button
                    key={stk.id}
                    type="button"
                    onClick={() => {
                      playTap();
                      setActiveStickerId(stk.id);
                    }}
                    aria-label={`Pegatina ${stk.name}`}
                    className={`w-[68px] h-[68px] md:w-full rounded-2xl border-4 p-1 flex items-center justify-center shadow-md transition-transform active:scale-90 ${
                      active
                        ? "bg-yellow-100 border-amber-400 scale-105 ring-4 ring-yellow-300"
                        : "bg-slate-50 border-white"
                    }`}
                  >
                    <img
                      src={svgToDataUrl(getVinylStickerSvg(stk.id))}
                      alt={stk.name}
                      className="w-full h-full object-contain drop-shadow-sm"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Visor Principal de Estudio Fotográfico */}
        <section
          ref={stageRef}
          onPointerMove={(e) => {
            if (draggingPropUidRef.current && !capturedUrl) {
              moveDraggingProp(e);
            }
          }}
          onPointerUp={() => {
            draggingPropUidRef.current = null;
          }}
          onPointerCancel={() => {
            draggingPropUidRef.current = null;
          }}
          onClick={capturedUrl ? handleStampSticker : undefined}
          className="relative flex-1 min-h-0 rounded-[2.25rem] border-[6px] border-white shadow-2xl overflow-hidden bg-slate-900"
        >
          {!capturedUrl ? (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ filter: currentFilter.cssFilter }}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                  status === "ready" ? "opacity-100" : "opacity-0"
                } ${facing === "user" ? "-scale-x-100" : ""}`}
              />

              {/* Fondo estudio si no hay cámara conectada */}
              {status !== "ready" && (
                <div
                  style={{ filter: currentFilter.cssFilter }}
                  className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-100 via-pink-100 to-sky-200 flex items-center justify-center"
                >
                  <img
                    src="/dani-avatar.png"
                    alt="Dani en el fotomatón"
                    className="w-48 h-48 sm:w-64 sm:h-64 rounded-full object-cover object-[50%_20%] border-8 border-white shadow-2xl"
                  />
                </div>
              )}

              {/* Disfraces vectoriales arrastrables y combinables */}
              {activeProps.map((prop) => {
                const isSelected = selectedPropUid === prop.uid;
                return (
                  <button
                    key={prop.uid}
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      draggingPropUidRef.current = prop.uid;
                      setSelectedPropUid(prop.uid);
                      playTap();
                    }}
                    aria-label="Mover disfraz"
                    style={{
                      left: `${prop.xPct * 100}%`,
                      top: `${prop.yPct * 100}%`,
                      width: `${Math.round(170 * prop.scale)}px`,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-grab active:cursor-grabbing rounded-2xl transition-shadow ${
                      isSelected ? "ring-4 ring-yellow-300/80 bg-white/10" : ""
                    }`}
                  >
                    <img
                      src={svgToDataUrl(getPhotoPropSvg(prop.propId))}
                      alt={prop.propId}
                      draggable={false}
                      className="w-full h-auto object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.38)]"
                    />
                  </button>
                );
              })}

              {/* Marco ilustrado de estudio a pantalla completa */}
              <img
                src={frameSvgUrl}
                alt={`Marco ${currentFrame.name}`}
                draggable={false}
                className="pointer-events-none absolute inset-0 z-10 w-full h-full object-fill"
              />

              {/* Cuenta atrás gigante */}
              {countdown !== null && (
                <div className="pointer-events-none absolute inset-0 z-30 bg-black/25 flex items-center justify-center">
                  <span className="text-[9rem] sm:text-[11rem] font-black text-yellow-300 drop-shadow-[0_8px_20px_rgba(0,0,0,0.55)] animate-star-pop">
                    {countdown}
                  </span>
                </div>
              )}

              {/* Cortinillas mecánicas del obturador */}
              <div
                className={`pointer-events-none absolute inset-x-0 top-0 z-40 bg-slate-950 transition-all duration-100 ${
                  shutterClosed ? "h-1/2" : "h-0"
                }`}
              />
              <div
                className={`pointer-events-none absolute inset-x-0 bottom-0 z-40 bg-slate-950 transition-all duration-100 ${
                  shutterClosed ? "h-1/2" : "h-0"
                }`}
              />

              {flashing && (
                <div className="pointer-events-none absolute inset-0 z-40 bg-white/95" />
              )}
            </>
          ) : (
            /* Estudio de pegatinas de vinilo sobre la foto revelada */
            <div className="relative w-full h-full cursor-pointer bg-slate-950 flex items-center justify-center">
              <img
                src={capturedUrl}
                alt="Foto de Dani lista para decorar"
                className="w-full h-full object-contain"
              />
              {stickers.map((s) => (
                <img
                  key={s.id}
                  src={svgToDataUrl(getVinylStickerSvg(s.stickerId))}
                  alt="Pegatina"
                  draggable={false}
                  style={{
                    left: `${s.xPct * 100}%`,
                    top: `${s.yPct * 100}%`,
                    transform: `translate(-50%, -50%) rotate(${s.rotation}deg)`,
                  }}
                  className="pointer-events-none absolute w-20 h-20 sm:w-24 sm:h-24 drop-shadow-[0_8px_12px_rgba(0,0,0,0.35)] animate-star-pop"
                />
              ))}
            </div>
          )}
        </section>

        {/* Controles derechos: Disparador gigante o Guardar / Deshacer / Repetir */}
        <div className="shrink-0 flex md:flex-col items-center justify-center gap-3 md:w-[138px] rounded-[2rem] bg-white/85 border-4 border-white p-3 shadow-xl">
          {!capturedUrl ? (
            <button
              type="button"
              disabled={countdown !== null}
              onClick={handleStartCountdown}
              aria-label="Hacer foto con cuenta atrás"
              className="w-[104px] h-[104px] sm:w-[114px] sm:h-[114px] rounded-full bg-gradient-to-b from-pink-400 via-rose-500 to-red-600 border-[7px] border-white ring-6 ring-pink-300/75 shadow-2xl flex items-center justify-center active:scale-90 transition-transform animate-pulse-soft"
            >
              <Camera
                className="w-14 h-14 text-white drop-shadow-md"
                strokeWidth={2.4}
              />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => void handleSaveDecoratedPhoto()}
                aria-label="Guardar foto y completar nivel"
                className={`w-[96px] h-[96px] sm:w-[106px] sm:h-[106px] rounded-full border-[6px] border-white shadow-2xl flex items-center justify-center text-white active:scale-90 transition-all ${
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

              {stickers.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setStickers((prev) => prev.slice(0, -1));
                  }}
                  aria-label="Quitar última pegatina"
                  className="w-[70px] h-[70px] rounded-3xl bg-sky-100 border-4 border-white border-b-[6px] border-b-sky-300 text-sky-700 shadow-lg flex items-center justify-center active:translate-y-0.5"
                >
                  <Undo2 className="w-8 h-8" strokeWidth={2.8} />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  playTap();
                  setCapturedUrl(null);
                  setStickers([]);
                  speak("¡Hagamos otra foto, Dani!");
                }}
                aria-label="Repetir foto"
                className="w-[70px] h-[70px] rounded-3xl bg-gradient-to-b from-amber-400 to-orange-500 border-4 border-white border-b-[6px] border-b-orange-700 shadow-lg flex items-center justify-center text-white active:translate-y-0.5"
              >
                <RotateCcw className="w-8 h-8" strokeWidth={2.8} />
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
