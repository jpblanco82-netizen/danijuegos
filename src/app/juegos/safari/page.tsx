/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  Focus,
  Images,
  SwitchCamera,
  Volume2,
  ZoomIn,
} from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { PhotoAlbumModal } from "@/components/PhotoAlbumModal";
import { useTabletCamera } from "@/hooks/useTabletCamera";
import { SAFARI_LEVELS, type SafariCreature } from "@/lib/levels";
import {
  getSafariCreatureSvg,
  loadSvgImage,
  svgToDataUrl,
} from "@/lib/cameraArt";
import { savePhoto } from "@/lib/photos";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playFocusLock,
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
  svgUrl: string;
}

interface CreatureMotion {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
}

const ZOOM_STEPS = [1, 1.4, 1.8] as const;

export default function SafariGamePage() {
  const { videoRef, facing, status, toggleFacing } = useTabletCamera("environment");

  const [level, setLevel] = useState(1);
  const [creatures, setCreatures] = useState<RoamingCreature[]>([]);
  const [photosTaken, setPhotosTaken] = useState(0);
  const [targetInFrame, setTargetInFrame] = useState(false);
  const [zoomIdx, setZoomIdx] = useState(0);
  const [shutterClosed, setShutterClosed] = useState(false);
  const [flashing, setFlashing] = useState(false);
  const [lastSnapUrl, setLastSnapUrl] = useState<string | null>(null);
  const [albumOpen, setAlbumOpen] = useState(false);
  const [showVictory, setShowVictory] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const creatureElsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const motionsRef = useRef<Map<string, CreatureMotion>>(new Map());
  const inFrameRef = useRef(false);
  const lastFocusBeepRef = useRef(0);
  const lockTimerRef = useRef<number | null>(null);
  const isLockedRef = useRef(false);

  const zoom = ZOOM_STEPS[zoomIdx];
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
        size: 152,
        svgUrl: svgToDataUrl(getSafariCreatureSvg(cfg.target.id)),
      },
      ...cfg.distractors.map((d, idx) => ({
        uid: `dist-${cfg.level}-${idx}-${d.id}`,
        creature: d,
        isTarget: false,
        size: 124,
        svgUrl: svgToDataUrl(getSafariCreatureSvg(d.id)),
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

  // Posiciones iniciales naturales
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
            ? width * 0.5 + (Math.random() - 0.5) * width * 0.3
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
          phase: Math.random() * Math.PI * 2,
        });
      }
    });
  }, [creatures, currentConfig.speedBase]);

  // Movimiento orgánico con paso/respiración a 60fps + pitido real de AF-LOCK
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
          m.phase += dt * 5.2;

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
            const margin = m.size * 0.25;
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
            const walkBob = Math.sin(m.phase) * 7;
            const tilt = Math.sin(m.phase * 0.5) * 4;
            el.style.transform = `translate3d(${m.x - m.size / 2}px, ${
              m.y - m.size / 2 + walkBob
            }px, 0) scaleX(${flipX}) rotate(${tilt}deg)`;
          }
        }

        if (nextTargetInFrame !== inFrameRef.current) {
          inFrameRef.current = nextTargetInFrame;
          setTargetInFrame(nextTargetInFrame);
          if (nextTargetInFrame && now - lastFocusBeepRef.current > 1400) {
            lastFocusBeepRef.current = now;
            playFocusLock();
          }
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [currentConfig.viewfinderScale]);

  // Captura de alta definición 720x540 con criaturas vectoriales nítidas + Polaroid real
  const captureCompositePhoto = useCallback(async (): Promise<string> => {
    const outW = 720;
    const outH = 540;
    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";

    // Fondo blanco Polaroid exterior
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, outW, outH);

    const photoX = 24;
    const photoY = 24;
    const photoW = outW - 48;
    const photoH = outH - 96;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(photoX, photoY, photoW, photoH, 18);
    ctx.clip();

    const video = videoRef.current;
    if (status === "ready" && video && video.videoWidth > 0 && video.videoHeight > 0) {
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      const scale = Math.max(photoW / vw, photoH / vh) * zoom;
      const drawW = vw * scale;
      const drawH = vh * scale;
      const dx = photoX + (photoW - drawW) / 2;
      const dy = photoY + (photoH - drawH) / 2;

      ctx.save();
      if (facing === "user") {
        ctx.translate(photoX + photoW, photoY);
        ctx.scale(-1, 1);
        ctx.drawImage(video, -(drawW - photoW) / 2, (photoH - drawH) / 2, drawW, drawH);
      } else {
        ctx.drawImage(video, dx, dy, drawW, drawH);
      }
      ctx.restore();
    } else {
      // Paisaje ilustrado de selva/parque safari si no hay cámara
      const sky = ctx.createLinearGradient(0, photoY, 0, photoY + photoH);
      sky.addColorStop(0, "#38BDF8");
      sky.addColorStop(0.58, "#BAE6FD");
      sky.addColorStop(1, "#FEF08A");
      ctx.fillStyle = sky;
      ctx.fillRect(photoX, photoY, photoW, photoH);

      ctx.fillStyle = "#22C55E";
      ctx.beginPath();
      ctx.ellipse(photoX + photoW * 0.25, photoY + photoH * 0.94, photoW * 0.45, photoH * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#16A34A";
      ctx.beginPath();
      ctx.ellipse(photoX + photoW * 0.78, photoY + photoH * 0.98, photoW * 0.48, photoH * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dibujar las criaturas SVG de alta calidad exactamente donde estaban en la habitación
    const stage = stageRef.current;
    const stageW = stage?.clientWidth || photoW;
    const stageH = stage?.clientHeight || photoH;

    for (const c of creatures) {
      const m = motionsRef.current.get(c.uid);
      if (!m) continue;
      const svgImg = await loadSvgImage(getSafariCreatureSvg(c.creature.id));
      if (!svgImg) continue;

      const drawSize = (m.size / stageH) * photoH;
      const px = photoX + (m.x / stageW) * photoW;
      const py = photoY + (m.y / stageH) * photoH;

      ctx.save();
      ctx.translate(px, py);
      if (m.vx < 0) ctx.scale(-1, 1);
      ctx.drawImage(svgImg, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
      ctx.restore();
    }

    ctx.restore();

    // Pie de foto Polaroid realista de Dani
    ctx.fillStyle = "#1E293B";
    ctx.font = "900 26px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(
      `📸 Safari de Dani · ${currentConfig.target.name}`,
      34,
      outH - 36
    );

    ctx.fillStyle = "#D97706";
    ctx.font = "800 22px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`Nivel ${currentConfig.level} ⭐`, outW - 34, outH - 36);

    return canvas.toDataURL("image/jpeg", 0.82);
  }, [creatures, currentConfig.level, currentConfig.target.name, facing, status, videoRef, zoom]);

  const handleTakePhoto = useCallback(
    async (forceSuccess = false) => {
      if (isLockedRef.current || showVictory) return;

      // Efecto mecánico de obturador DSLR + flash real
      playShutter();
      setShutterClosed(true);
      window.setTimeout(() => {
        setShutterClosed(false);
        setFlashing(true);
        window.setTimeout(() => setFlashing(false), 160);
      }, 95);

      if (forceSuccess || inFrameRef.current) {
        isLockedRef.current = true;
        const dataUrl = await captureCompositePhoto();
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
          }, 520);
        } else {
          playSuccess();
          speak(
            `¡Fotaza, Dani! ¡Atrapaste ${currentConfig.target.article}! Faltan ${
              currentConfig.goalPhotos - nextCount
            }.`
          );
          const targetKey = `target-${currentConfig.level}-${currentConfig.target.id}`;
          const m = motionsRef.current.get(targetKey);
          if (m) {
            m.vx = -m.vx * 1.05;
            m.vy = -m.vy * 1.05;
          }
          lockTimerRef.current = window.setTimeout(() => {
            isLockedRef.current = false;
          }, 850);
        }
      } else {
        playGentleTryAgain();
        speak(
          `¡Casi, Dani! Espera a que el cuadro se ponga verde con ${currentConfig.target.name}.`
        );
      }
    },
    [captureCompositePhoto, currentConfig, photosTaken, showVictory]
  );

  const targetSvgPreview = svgToDataUrl(
    getSafariCreatureSvg(currentConfig.target.id)
  );

  return (
    <main className="safe-screen flex flex-col gap-2.5 overflow-hidden bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900">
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

      {/* Barra de misión con ilustración real del objetivo */}
      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playTap();
            speak(`¡Dani, ${currentConfig.objective}!`);
          }}
          className="pl-2 pr-5 py-1 rounded-full bg-white/95 border-3 border-emerald-300 shadow-lg flex items-center gap-3 active:scale-95 transition-transform"
        >
          <img
            src={targetSvgPreview}
            alt={currentConfig.target.name}
            className="w-12 h-12 rounded-full bg-emerald-50 border-2 border-emerald-200 object-contain p-0.5"
          />
          <span className="text-lg sm:text-2xl font-black text-slate-800">
            {currentConfig.objective}
          </span>
          <Volume2 className="w-6 h-6 text-emerald-500" strokeWidth={2.7} />
        </button>

        <div className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-800/90 border-2 border-slate-600 shadow-md">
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

      {/* Cuerpo realista de Cámara Explorador DSLR */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row gap-3">
        <section
          ref={stageRef}
          className="relative flex-1 min-h-0 rounded-[2rem] border-[8px] border-slate-800 ring-4 ring-slate-600/60 shadow-2xl overflow-hidden bg-slate-900"
        >
          {/* Vídeo real con Zoom fluido */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{
              transform: `${facing === "user" ? "scaleX(-1) " : ""}scale(${zoom})`,
            }}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-300 ${
              status === "ready" ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Escenario ilustrado cinematográfico si juega sin cámara */}
          {status !== "ready" && (
            <div
              style={{ transform: `scale(${zoom})` }}
              className="pointer-events-none absolute inset-0 transition-transform duration-300 bg-gradient-to-b from-sky-400 via-sky-200 to-amber-100"
            >
              <svg
                viewBox="0 0 800 500"
                preserveAspectRatio="none"
                className="w-full h-full"
                aria-hidden="true"
              >
                <circle cx="670" cy="82" r="48" fill="#FEF08A" opacity="0.9" />
                <ellipse cx="160" cy="88" rx="68" ry="26" fill="#FFFFFF" opacity="0.85" />
                <ellipse cx="420" cy="68" rx="54" ry="20" fill="#FFFFFF" opacity="0.75" />
                <path d="M0 370 Q200 250 420 350 T800 330 V500 H0 Z" fill="#4ADE80" />
                <path d="M0 410 Q280 320 560 400 T800 385 V500 H0 Z" fill="#22C55E" />
                <path d="M0 455 Q340 405 800 455 V500 H0 Z" fill="#15803D" />
              </svg>
            </div>
          )}

          {/* Viñeta óptica realista de lente de cámara + regla de tercios */}
          <div
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background:
                "radial-gradient(circle at center, transparent 58%, rgba(2,6,23,0.48) 100%)",
            }}
          />
          <div className="pointer-events-none absolute inset-0 z-10 opacity-20 grid grid-cols-3 grid-rows-3">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div key={idx} className="border border-white/60" />
            ))}
          </div>

          {/* Telemetría HUD de cámara real */}
          <div className="pointer-events-none absolute top-3 inset-x-4 z-20 flex items-center justify-between text-xs sm:text-sm font-black tracking-wider text-white/90 drop-shadow-md">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-black/45 backdrop-blur-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <span>SAFARI CAM</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-black/45 backdrop-blur-xs">
              <Focus className="w-4 h-4 text-emerald-400" />
              <span className={targetInFrame ? "text-emerald-300" : "text-amber-200"}>
                {targetInFrame ? "AF LOCK" : "BUSCANDO..."}
              </span>
              <span className="text-sky-300 ml-1">{zoom.toFixed(1)}×</span>
            </div>
          </div>

          {/* Esquinas de enfoque DSLR reales (se contraen y brillan en verde al enfocar) */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
            <div
              style={{
                width: `${Math.round(currentConfig.viewfinderScale * 100)}%`,
                height: `${Math.round(currentConfig.viewfinderScale * 100)}%`,
              }}
              className={`relative transition-all duration-200 ${
                targetInFrame ? "scale-95" : "scale-100"
              }`}
            >
              {/* 4 esquinas metálicas de visor DSLR */}
              <span
                className={`absolute top-0 left-0 w-10 h-10 sm:w-14 sm:h-14 border-t-[6px] border-l-[6px] rounded-tl-2xl transition-colors ${
                  targetInFrame
                    ? "border-emerald-400 shadow-[0_0_16px_#34d399]"
                    : "border-yellow-300/90"
                }`}
              />
              <span
                className={`absolute top-0 right-0 w-10 h-10 sm:w-14 sm:h-14 border-t-[6px] border-r-[6px] rounded-tr-2xl transition-colors ${
                  targetInFrame
                    ? "border-emerald-400 shadow-[0_0_16px_#34d399]"
                    : "border-yellow-300/90"
                }`}
              />
              <span
                className={`absolute bottom-0 left-0 w-10 h-10 sm:w-14 sm:h-14 border-b-[6px] border-l-[6px] rounded-bl-2xl transition-colors ${
                  targetInFrame
                    ? "border-emerald-400 shadow-[0_0_16px_#34d399]"
                    : "border-yellow-300/90"
                }`}
              />
              <span
                className={`absolute bottom-0 right-0 w-10 h-10 sm:w-14 sm:h-14 border-b-[6px] border-r-[6px] rounded-br-2xl transition-colors ${
                  targetInFrame
                    ? "border-emerald-400 shadow-[0_0_16px_#34d399]"
                    : "border-yellow-300/90"
                }`}
              />

              {/* Punto de enfoque central */}
              <div
                className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 transition-all ${
                  targetInFrame
                    ? "border-emerald-400 bg-emerald-400/40 scale-125"
                    : "border-white/70"
                }`}
              />

              {targetInFrame && (
                <div className="absolute -top-9 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-emerald-500 border-2 border-white text-white text-sm sm:text-base font-black shadow-xl animate-bounce whitespace-nowrap">
                  ¡ENFOCADO, DANI! 📸
                </div>
              )}
            </div>
          </div>

          {/* Criaturas ilustradas de alta calidad moviéndose por la sala */}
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
                  void handleTakePhoto(true);
                } else {
                  playGentleTryAgain();
                  speak(
                    `Ese es ${item.creature.name}. ¡Busca ${currentConfig.target.article}!`
                  );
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
              <img
                src={item.svgUrl}
                alt={item.creature.name}
                draggable={false}
                className="w-full h-full object-contain drop-shadow-[0_12px_16px_rgba(0,0,0,0.42)]"
              />
            </button>
          ))}

          {/* Polaroid revelada recién impresa */}
          {lastSnapUrl && (
            <button
              type="button"
              onClick={() => {
                playTap();
                setAlbumOpen(true);
              }}
              aria-label="Ver última foto revelada"
              className="absolute bottom-3 left-3 z-30 w-28 sm:w-36 rounded-xl bg-white p-1.5 border-2 border-amber-300 shadow-2xl -rotate-6 animate-star-pop hover:scale-105 transition-transform"
            >
              <img
                src={lastSnapUrl}
                alt="Última foto de Dani"
                className="w-full aspect-[4/3] rounded-lg object-cover"
              />
            </button>
          )}

          {/* Cortinillas mecánicas del obturador DSLR */}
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

          {/* Flash óptico */}
          {flashing && (
            <div className="pointer-events-none absolute inset-0 z-40 bg-white/90" />
          )}
        </section>

        {/* Empuñadura lateral derecha de la cámara: Zoom + Disparador metálico gigante */}
        <div className="shrink-0 flex md:flex-col items-center justify-center gap-4 md:w-[138px] rounded-[2rem] bg-slate-800/90 border-4 border-slate-700 p-3 shadow-2xl">
          {/* Selector de Zoom real 1x / 1.4x / 1.8x */}
          <button
            type="button"
            onClick={() => {
              playTap();
              const next = (zoomIdx + 1) % ZOOM_STEPS.length;
              setZoomIdx(next);
            }}
            aria-label="Cambiar zoom de cámara"
            className="w-[74px] h-[74px] rounded-2xl bg-slate-700 hover:bg-slate-600 border-3 border-slate-500 text-white flex flex-col items-center justify-center gap-0.5 active:scale-90 transition-transform shadow-md"
          >
            <ZoomIn className="w-7 h-7 text-sky-300" strokeWidth={2.6} />
            <span className="text-sm font-black tabular-nums">
              {zoom.toFixed(1)}×
            </span>
          </button>

          {/* Botón disparador DSLR gigante */}
          <button
            type="button"
            onClick={() => void handleTakePhoto(false)}
            aria-label="Hacer foto"
            className={`w-[104px] h-[104px] sm:w-[114px] sm:h-[114px] rounded-full border-[7px] border-white shadow-2xl flex items-center justify-center active:scale-90 transition-all ${
              targetInFrame
                ? "bg-gradient-to-b from-emerald-400 to-green-600 ring-8 ring-emerald-400/60 scale-105 animate-pulse-soft"
                : "bg-gradient-to-b from-rose-500 to-red-600 ring-6 ring-slate-600"
            }`}
          >
            <Camera
              className="w-14 h-14 text-white drop-shadow-md"
              strokeWidth={2.4}
            />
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
