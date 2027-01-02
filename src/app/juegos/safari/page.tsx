/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Images, SwitchCamera, Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { PhotoAlbumModal } from "@/components/PhotoAlbumModal";
import { useTabletCamera } from "@/hooks/useTabletCamera";
import { SAFARI_LEVELS, type SafariCreature } from "@/lib/levels";
import { savePhoto } from "@/lib/photos";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playGentleTryAgain,
  playShutter,
  playSuccess,
  playTap,
  playVictory,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt, celebrateBig } from "@/lib/confetti";

interface RoamingCreature {
  uid: string;
  creature: SafariCreature;
  isTarget: boolean;
  size: number;
}

interface CreatureMotion {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
}

export default function SafariGamePage() {
  const { videoRef, facing, status, toggleFacing } = useTabletCamera("environment");

  const [level, setLevel] = useState(1);
  const [creatures, setCreatures] = useState<RoamingCreature[]>([]);
  const [photosTaken, setPhotosTaken] = useState(0);
  const [targetInFrame, setTargetInFrame] = useState(false);
  const [flashing, setFlashing] = useState(false);
  const [lastSnapUrl, setLastSnapUrl] = useState<string | null>(null);
  const [albumOpen, setAlbumOpen] = useState(false);
  const [showVictory, setShowVictory] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const creatureElsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const motionsRef = useRef<Map<string, CreatureMotion>>(new Map());
  const inFrameRef = useRef(false);
  const lockTimerRef = useRef<number | null>(null);
  const isLockedRef = useRef(false);

  const currentConfig =
    SAFARI_LEVELS.find((l) => l.level === level) ?? SAFARI_LEVELS[0];

  const startLevel = useCallback((nextLevel: number, shouldSpeak = true) => {
    if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
    isLockedRef.current = false;
    motionsRef.current.clear();

    const cfg =
      SAFARI_LEVELS.find((l) => l.level === nextLevel) ?? SAFARI_LEVELS[0];

    const list: RoamingCreature[] = [
      {
        uid: `target-${cfg.level}-${cfg.target.id}`,
        creature: cfg.target,
        isTarget: true,
        size: 112,
      },
      ...cfg.distractors.map((d, idx) => ({
        uid: `dist-${cfg.level}-${idx}-${d.id}`,
        creature: d,
        isTarget: false,
        size: 96,
      })),
    ];

    setLevel(cfg.level);
    setCreatures(list);
    setPhotosTaken(0);
    setLastSnapUrl(null);
    setShowVictory(false);

    if (shouldSpeak) {
      speak(`Nivel ${cfg.level}. ¡Dani, ${cfg.objective}!`);
    }
  }, []);

  useEffect(() => {
    const suggested = getSuggestedLevel("safari", SAFARI_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
      stopSpeaking();
    };
  }, [startLevel]);

  // Inicializar posiciones suaves de las criaturas
  useEffect(() => {
    const stage = stageRef.current;
    const width = stage?.clientWidth || 760;
    const height = stage?.clientHeight || 420;
    const motions = motionsRef.current;
    const activeIds = new Set(creatures.map((c) => c.uid));

    for (const key of Array.from(motions.keys())) {
      if (!activeIds.has(key)) motions.delete(key);
    }

    creatures.forEach((c, index) => {
      if (!motions.has(c.uid)) {
        const pad = c.size / 2 + 24;
        const x =
          index === 0
            ? width * 0.5 + (Math.random() - 0.5) * width * 0.25
            : pad + Math.random() * Math.max(40, width - pad * 2);
        const y = pad + Math.random() * Math.max(40, height - pad * 2);
        const angle = Math.random() * Math.PI * 2;
        const speed = currentConfig.speedBase + Math.random() * 18;
        motions.set(c.uid, {
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: c.size,
        });
      }
    });
  }, [creatures, currentConfig.speedBase]);

  // Animación 60fps de los animales sobre la cámara
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const stage = stageRef.current;
      if (stage) {
        const width = stage.clientWidth;
        const height = stage.clientHeight;
        const entries = Array.from(motionsRef.current.entries());

        const boxW = width * currentConfig.viewfinderScale;
        const boxH = height * currentConfig.viewfinderScale;
        const minX = (width - boxW) / 2;
        const maxX = (width + boxW) / 2;
        const minY = (height - boxH) / 2;
        const maxY = (height + boxH) / 2;

        let nextTargetInFrame = false;

        for (const [uid, m] of entries) {
          m.x += m.vx * dt;
          m.y += m.vy * dt;

          const r = m.size / 2 + 12;
          if (m.x < r) {
            m.x = r;
            m.vx = Math.abs(m.vx);
          } else if (m.x > width - r) {
            m.x = width - r;
            m.vx = -Math.abs(m.vx);
          }

          if (m.y < r) {
            m.y = r;
            m.vy = Math.abs(m.vy);
          } else if (m.y > height - r) {
            m.y = height - r;
            m.vy = -Math.abs(m.vy);
          }

          if (uid.startsWith("target-")) {
            // Margen generoso de encuadre para niño de 4 años
            const margin = m.size * 0.28;
            if (
              m.x >= minX - margin &&
              m.x <= maxX + margin &&
              m.y >= minY - margin &&
              m.y <= maxY + margin
            ) {
              nextTargetInFrame = true;
            }
          }

          const el = creatureElsRef.current.get(uid);
          if (el) {
            const flipX = m.vx < 0 ? -1 : 1;
            el.style.transform = `translate3d(${m.x - m.size / 2}px, ${m.y - m.size / 2}px, 0) scaleX(${flipX})`;
          }
        }

        if (nextTargetInFrame !== inFrameRef.current) {
          inFrameRef.current = nextTargetInFrame;
          setTargetInFrame(nextTargetInFrame);
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [currentConfig.viewfinderScale]);

  // Captura la foto real combinando la cámara en vivo + los animales AR
  const captureCompositePhoto = useCallback((): string => {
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
      // Fondo ilustrado de safari si juega sin cámara
      const grad = ctx.createLinearGradient(0, 0, outW, outH);
      grad.addColorStop(0, "#7DD3FC");
      grad.addColorStop(0.55, "#BAE6FD");
      grad.addColorStop(1, "#86EFAC");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, outW, outH);
      ctx.fillStyle = "#4ADE80";
      ctx.beginPath();
      ctx.ellipse(outW * 0.5, outH * 0.96, outW * 0.7, outH * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dibujar los animales en sus posiciones reales del visor
    const stage = stageRef.current;
    const stageW = stage?.clientWidth || outW;
    const stageH = stage?.clientHeight || outH;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    creatures.forEach((c) => {
      const m = motionsRef.current.get(c.uid);
      if (!m) return;
      const px = (m.x / stageW) * outW;
      const py = (m.y / stageH) * outH;
      const fontSize = Math.round((m.size / stageH) * outH * 0.85);
      ctx.font = `${Math.max(42, fontSize)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
      ctx.fillText(c.creature.emoji, px, py);
    });

    // Marco y sello "Safari de Dani"
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, outW - 14, outH - 14);

    ctx.fillStyle = "rgba(15, 23, 42, 0.65)";
    ctx.fillRect(18, outH - 46, 210, 28);
    ctx.fillStyle = "#FDE047";
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`📸 Safari de Dani · ${currentConfig.target.name}`, 28, outH - 32);

    return canvas.toDataURL("image/jpeg", 0.76);
  }, [creatures, currentConfig.target.name, facing, status, videoRef]);

  const handleTakePhoto = useCallback(
    (forceSuccess = false) => {
      if (isLockedRef.current || showVictory) return;

      playShutter();
      setFlashing(true);
      window.setTimeout(() => setFlashing(false), 180);

      if (forceSuccess || inFrameRef.current) {
        isLockedRef.current = true;
        const dataUrl = captureCompositePhoto();
        if (dataUrl) {
          savePhoto({
            dataUrl,
            game: "safari",
            level: currentConfig.level,
            label: `${currentConfig.target.emoji} ${currentConfig.target.name}`,
          });
          setLastSnapUrl(dataUrl);
        }

        const nextCount = photosTaken + 1;
        setPhotosTaken(nextCount);
        burstConfettiAt(0.5, 0.5);

        if (nextCount >= currentConfig.goalPhotos) {
          completeLevel(
            "safari",
            currentConfig.level,
            currentConfig.starsReward,
            "safariPhotos"
          );
          lockTimerRef.current = window.setTimeout(() => {
            playVictory();
            celebrateBig();
            speakDaniLevelWin(
              currentConfig.level,
              `¡Qué fotaza ${currentConfig.target.article}, Dani!`
            );
            setShowVictory(true);
          }, 500);
        } else {
          playSuccess();
          speak(
            `¡Genial, Dani! ¡Foto ${currentConfig.target.article}! Faltan ${
              currentConfig.goalPhotos - nextCount
            }.`
          );
          // Mover un poco al objetivo para la siguiente foto
          const targetKey = `target-${currentConfig.level}-${currentConfig.target.id}`;
          const m = motionsRef.current.get(targetKey);
          if (m) {
            m.vx = -m.vx;
            m.vy = -m.vy;
          }
          lockTimerRef.current = window.setTimeout(() => {
            isLockedRef.current = false;
          }, 850);
        }
      } else {
        playGentleTryAgain();
        speak(
          `¡Casi, Dani! Espera a que entre ${currentConfig.target.name} en el cuadro.`
        );
      }
    },
    [captureCompositePhoto, currentConfig, photosTaken, showVictory]
  );

  return (
    <main className="safe-screen flex flex-col gap-2.5 overflow-hidden bg-gradient-to-br from-emerald-100 via-lime-100 to-sky-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="safari"
            levels={SAFARI_LEVELS}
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

            <button
              type="button"
              onClick={() => {
                playTap();
                toggleFacing();
              }}
              aria-label="Cambiar cámara delantera o trasera"
              className="w-[64px] h-[64px] rounded-3xl bg-gradient-to-b from-sky-400 to-blue-500 border-4 border-white border-b-[6px] border-b-blue-700 shadow-lg flex items-center justify-center text-white active:translate-y-1 transition-transform"
            >
              <SwitchCamera className="w-8 h-8" strokeWidth={2.6} />
            </button>
          </div>
        }
      />

      {/* Objetivo de la misión de safari */}
      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playTap();
            speak(`¡Dani, ${currentConfig.objective}!`);
          }}
          className="px-5 py-1.5 rounded-full bg-white/95 border-3 border-white shadow-md flex items-center gap-2.5 active:scale-95 transition-transform"
        >
          <span className="text-3xl leading-none">{currentConfig.target.emoji}</span>
          <span className="text-lg sm:text-2xl font-black text-slate-700">
            {currentConfig.objective}
          </span>
          <Volume2 className="w-6 h-6 text-emerald-500" strokeWidth={2.7} />
        </button>

        <div className="flex items-center gap-1 px-4 py-2 rounded-full bg-white/85 border-2 border-white shadow-sm">
          {Array.from({ length: currentConfig.goalPhotos }).map((_, i) => (
            <span
              key={i}
              className={`text-xl sm:text-2xl transition-transform ${
                i < photosTaken ? "scale-110" : "opacity-25 grayscale"
              }`}
            >
              📸
            </span>
          ))}
        </div>
      </div>

      {/* Visor de cámara + botón disparador gigante */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row gap-3">
        <section
          ref={stageRef}
          className={`relative flex-1 min-h-0 rounded-[2.25rem] border-[6px] border-white shadow-2xl overflow-hidden bg-gradient-to-br ${currentConfig.sceneGradient}`}
        >
          {/* Vídeo real de la tablet */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
              status === "ready" ? "opacity-100" : "opacity-0"
            } ${facing === "user" ? "-scale-x-100" : ""}`}
          />

          {/* Decoración de parque safari cuando juega sin cámara */}
          {status !== "ready" && (
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -bottom-16 inset-x-0 h-36 rounded-t-[100%] bg-emerald-400/50" />
              <span className="absolute top-4 left-5 text-5xl opacity-65">☁️</span>
              <span className="absolute top-6 right-8 text-5xl opacity-75">☀️</span>
              <span className="absolute bottom-3 left-6 text-5xl opacity-75">🌴</span>
              <span className="absolute bottom-3 right-6 text-5xl opacity-75">🌿</span>
            </div>
          )}

          {/* Recuadro de enfoque central (brilla verde cuando el animal está dentro!) */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10">
            <div
              style={{
                width: `${Math.round(currentConfig.viewfinderScale * 100)}%`,
                height: `${Math.round(currentConfig.viewfinderScale * 100)}%`,
              }}
              className={`relative rounded-[2rem] border-[6px] border-dashed transition-all duration-200 ${
                targetInFrame
                  ? "border-emerald-400 bg-emerald-400/15 shadow-[0_0_30px_rgba(52,211,153,0.65)] scale-[1.02]"
                  : "border-yellow-300/90 bg-black/5"
              }`}
            >
              {targetInFrame && (
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-emerald-500 text-white text-sm sm:text-base font-black shadow-lg animate-bounce whitespace-nowrap">
                  ¡AHORA, DANI! 📸
                </div>
              )}
            </div>
          </div>

          {/* Criaturas animadas flotando por el visor */}
          {creatures.map((item) => (
            <button
              key={item.uid}
              ref={(el) => {
                if (el) creatureElsRef.current.set(item.uid, el);
                else creatureElsRef.current.delete(item.uid);
              }}
              type="button"
              onClick={() => {
                if (item.isTarget) {
                  handleTakePhoto(true);
                } else {
                  playGentleTryAgain();
                  speak(`Ese es ${item.creature.name}. ¡Busca ${currentConfig.target.article}!`);
                }
              }}
              aria-label={item.creature.name}
              style={{
                width: `${item.size}px`,
                height: `${item.size}px`,
                position: "absolute",
                top: 0,
                left: 0,
                willChange: "transform",
              }}
              className="z-20 flex items-center justify-center focus:outline-none active:scale-90"
            >
              <span
                className={`leading-none drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)] select-none ${
                  item.isTarget ? "text-7xl sm:text-8xl" : "text-6xl sm:text-7xl"
                }`}
              >
                {item.creature.emoji}
              </span>
            </button>
          ))}

          {/* Mini Polaroid de la última foto recién sacada */}
          {lastSnapUrl && (
            <button
              type="button"
              onClick={() => {
                playTap();
                setAlbumOpen(true);
              }}
              aria-label="Ver última foto"
              className="absolute bottom-3 left-3 z-30 w-24 sm:w-28 rounded-2xl bg-white p-1.5 border-2 border-amber-300 shadow-2xl -rotate-6 animate-star-pop"
            >
              <img
                src={lastSnapUrl}
                alt="Última foto de Dani"
                className="w-full aspect-[4/3] rounded-xl object-cover"
              />
            </button>
          )}

          {/* Flash blanco al hacer foto */}
          {flashing && (
            <div className="pointer-events-none absolute inset-0 z-40 bg-white/90" />
          )}
        </section>

        {/* Botón gigante disparador de cámara */}
        <div className="shrink-0 flex md:flex-col items-center justify-center gap-3 md:w-[132px]">
          <button
            type="button"
            onClick={() => handleTakePhoto(false)}
            aria-label="Hacer foto"
            className={`w-[104px] h-[104px] sm:w-[116px] sm:h-[116px] rounded-full border-[7px] border-white shadow-2xl flex items-center justify-center active:scale-90 transition-all ${
              targetInFrame
                ? "bg-gradient-to-b from-emerald-400 to-green-600 ring-8 ring-emerald-300/70 scale-105 animate-pulse-soft"
                : "bg-gradient-to-b from-rose-400 to-red-600 ring-4 ring-white/60"
            }`}
          >
            <Camera className="w-14 h-14 text-white drop-shadow-md" strokeWidth={2.5} />
          </button>
        </div>
      </div>

      <PhotoAlbumModal
        open={albumOpen}
        onClose={() => setAlbumOpen(false)}
        filterGame="safari"
      />

      <CelebrationOverlay
        visible={showVictory}
        starsEarned={currentConfig.starsReward}
        emoji={currentConfig.target.emoji}
        level={currentConfig.level}
        totalLevels={SAFARI_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < SAFARI_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
