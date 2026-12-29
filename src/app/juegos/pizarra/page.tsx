"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Eraser, Eye, EyeOff, Sparkles, Trash2, Undo2, Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { DrawingGuideSvg } from "@/components/DrawingGuideSvg";
import { PIZARRA_LEVELS } from "@/lib/levels";
import { addStars, completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playColorNote,
  playErase,
  playSparkle,
  playTap,
  playVictory,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { celebrateBig } from "@/lib/confetti";

interface ColorSwatch {
  id: string;
  name: string;
  hex: string;
  ringClass: string;
}

const SWATCHES: ColorSwatch[] = [
  { id: "rojo", name: "Rojo", hex: "#EF4444", ringClass: "ring-red-300" },
  { id: "naranja", name: "Naranja", hex: "#F97316", ringClass: "ring-orange-300" },
  { id: "amarillo", name: "Amarillo", hex: "#FACC15", ringClass: "ring-yellow-200" },
  { id: "verde", name: "Verde", hex: "#22C55E", ringClass: "ring-emerald-300" },
  { id: "azul", name: "Azul", hex: "#3B82F6", ringClass: "ring-sky-300" },
  { id: "morado", name: "Morado", hex: "#9333EA", ringClass: "ring-purple-300" },
  { id: "rosa", name: "Rosa", hex: "#EC4899", ringClass: "ring-pink-300" },
  { id: "negro", name: "Negro", hex: "#1E293B", ringClass: "ring-slate-400" },
];

const BRUSH_SIZES = [
  { id: "small", label: "Pincel pequeño", width: 8, dotSize: "w-3.5 h-3.5" },
  { id: "medium", label: "Pincel mediano", width: 18, dotSize: "w-6 h-6" },
  { id: "large", label: "Pincel grande", width: 34, dotSize: "w-9 h-9" },
] as const;

type ToolMode = "color" | "rainbow" | "eraser";

interface Point {
  x: number;
  y: number;
}

const MAX_UNDO_STEPS = 12;

export default function PizarraGamePage() {
  const [level, setLevel] = useState(1);
  const [showGuide, setShowGuide] = useState(true);
  const [selectedColorId, setSelectedColorId] = useState<string>("amarillo");
  const [toolMode, setToolMode] = useState<ToolMode>("color");
  const [brushSize, setBrushSize] = useState<number>(BRUSH_SIZES[1].width);
  const [canUndo, setCanUndo] = useState(false);

  // Live creative mission progress
  const [usedColors, setUsedColors] = useState<string[]>([]);
  const [usedRainbow, setUsedRainbow] = useState(false);
  const [strokeCount, setStrokeCount] = useState(0);
  const [showVictory, setShowVictory] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const lastPointRef = useRef<Point | null>(null);
  const lastMidPointRef = useRef<Point | null>(null);
  const rainbowHueRef = useRef(0);
  const undoStackRef = useRef<ImageData[]>([]);

  const currentConfig =
    PIZARRA_LEVELS.find((l) => l.level === level) ?? PIZARRA_LEVELS[0];
  const selectedSwatch =
    SWATCHES.find((s) => s.id === selectedColorId) ?? SWATCHES[0];

  const clearCanvasTransparent = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }, []);

  const startLevel = useCallback(
    (nextLevel: number, shouldSpeak = true) => {
      const cfg =
        PIZARRA_LEVELS.find((l) => l.level === nextLevel) ?? PIZARRA_LEVELS[0];
      setLevel(cfg.level);
      setShowGuide(true);
      setUsedColors([]);
      setUsedRainbow(false);
      setStrokeCount(0);
      setShowVictory(false);
      undoStackRef.current = [];
      setCanUndo(false);
      clearCanvasTransparent();

      if (cfg.requiredColorId) {
        setSelectedColorId(cfg.requiredColorId);
        setToolMode("color");
      } else if (cfg.requireRainbow) {
        setToolMode("rainbow");
      }

      if (shouldSpeak) {
        speak(`Nivel ${cfg.level}: ${cfg.title}. ${cfg.objective}.`);
      }
    },
    [clearCanvasTransparent]
  );

  // Initialize HiDPI transparent canvas (preserves strokes on resize, guide stays untouched underneath!)
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetWidth = Math.floor(rect.width * dpr);
      const targetHeight = Math.floor(rect.height * dpr);

      if (canvas.width === targetWidth && canvas.height === targetHeight) return;

      let snapshot: HTMLCanvasElement | null = null;
      if (canvas.width > 0 && canvas.height > 0) {
        snapshot = document.createElement("canvas");
        snapshot.width = canvas.width;
        snapshot.height = canvas.height;
        snapshot.getContext("2d")?.drawImage(canvas, 0, 0);
      }

      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, targetWidth, targetHeight);
      if (snapshot) {
        ctx.drawImage(snapshot, 0, 0, targetWidth, targetHeight);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    };

    resizeCanvas();
    const observer = new ResizeObserver(() => resizeCanvas());
    observer.observe(container);

    const suggested = getSuggestedLevel("pizarra", PIZARRA_LEVELS.length);
    startLevel(suggested, true);

    return () => {
      observer.disconnect();
      stopSpeaking();
    };
  }, [startLevel]);

  const pushUndoSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || canvas.width === 0 || canvas.height === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    try {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
      undoStackRef.current.push(data);
      if (undoStackRef.current.length > MAX_UNDO_STEPS) {
        undoStackRef.current.shift();
      }
      setCanUndo(true);
    } catch {
      // Ignore
    }
  }, []);

  const getLocalPoint = (event: React.PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  };

  const getStrokeStyle = (): string => {
    if (toolMode === "rainbow") {
      rainbowHueRef.current = (rainbowHueRef.current + 4) % 360;
      return `hsl(${rainbowHueRef.current}, 95%, 52%)`;
    }
    return selectedSwatch.hex;
  };

  const getEffectiveWidth = (): number => {
    return toolMode === "eraser" ? Math.max(brushSize * 1.7, 30) : brushSize;
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (isDrawingRef.current && activePointerIdRef.current !== event.pointerId) {
      return;
    }

    pushUndoSnapshot();
    canvas.setPointerCapture(event.pointerId);
    activePointerIdRef.current = event.pointerId;
    isDrawingRef.current = true;

    // Record creative goal progress when painting
    if (toolMode !== "eraser") {
      setStrokeCount((prev) => prev + 1);
      if (toolMode === "rainbow") {
        setUsedRainbow(true);
        setUsedColors((prev) =>
          prev.includes("rainbow") ? prev : [...prev, "rainbow"]
        );
      } else {
        setUsedColors((prev) =>
          prev.includes(selectedColorId) ? prev : [...prev, selectedColorId]
        );
      }
    }

    const point = getLocalPoint(event);
    lastPointRef.current = point;
    lastMidPointRef.current = point;

    const width = getEffectiveWidth();
    ctx.save();
    ctx.globalCompositeOperation =
      toolMode === "eraser" ? "destination-out" : "source-over";
    ctx.beginPath();
    ctx.fillStyle = toolMode === "eraser" ? "rgba(0,0,0,1)" : getStrokeStyle();
    ctx.arc(point.x, point.y, width / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || activePointerIdRef.current !== event.pointerId) {
      return;
    }
    event.preventDefault();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx || !lastPointRef.current || !lastMidPointRef.current) return;

    const currentPoint = getLocalPoint(event);
    const midPoint: Point = {
      x: (lastPointRef.current.x + currentPoint.x) / 2,
      y: (lastPointRef.current.y + currentPoint.y) / 2,
    };

    ctx.save();
    ctx.globalCompositeOperation =
      toolMode === "eraser" ? "destination-out" : "source-over";
    ctx.beginPath();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = getEffectiveWidth();
    ctx.strokeStyle = toolMode === "eraser" ? "rgba(0,0,0,1)" : getStrokeStyle();

    ctx.moveTo(lastMidPointRef.current.x, lastMidPointRef.current.y);
    ctx.quadraticCurveTo(
      lastPointRef.current.x,
      lastPointRef.current.y,
      midPoint.x,
      midPoint.y
    );
    ctx.stroke();
    ctx.restore();

    lastPointRef.current = currentPoint;
    lastMidPointRef.current = midPoint;
  };

  const finishStroke = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== event.pointerId) return;
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
    isDrawingRef.current = false;
    activePointerIdRef.current = null;
    lastPointRef.current = null;
    lastMidPointRef.current = null;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || undoStackRef.current.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    playTap();
    const previous = undoStackRef.current.pop();
    if (previous) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.putImageData(previous, 0, 0);
      ctx.restore();
    }
    setCanUndo(undoStackRef.current.length > 0);
  };

  const handleClear = () => {
    pushUndoSnapshot();
    playErase();
    speak("¡Pizarra limpia!");
    clearCanvasTransparent();
  };

  // Check if level objective is satisfied
  const hasRequiredColor =
    !currentConfig.requiredColorId ||
    usedColors.includes(currentConfig.requiredColorId);
  const hasMinColors = usedColors.length >= currentConfig.minColors;
  const hasRainbowOk = !currentConfig.requireRainbow || usedRainbow;
  const hasMinStrokes = strokeCount >= currentConfig.minStrokes;
  const missionReady =
    hasRequiredColor && hasMinColors && hasRainbowOk && hasMinStrokes;

  const handleFinishMission = () => {
    if (missionReady) {
      completeLevel(
        "pizarra",
        currentConfig.level,
        currentConfig.starsReward,
        "drawingsCelebrated"
      );
      playVictory();
      celebrateBig();
      speakDaniLevelWin(currentConfig.level, "¡Qué dibujo tan bonito!");
      setShowVictory(true);
    } else if (strokeCount > 0) {
      playSparkle();
      addStars(1, "drawingsCelebrated");
      celebrateBig();
      speak(`¡Qué bien pintas, Dani! ${currentConfig.objective}.`);
    } else {
      playTap();
      speak(currentConfig.objective);
    }
  };

  return (
    <main className="safe-screen flex flex-col gap-2.5 overflow-hidden bg-gradient-to-br from-orange-100 via-rose-100 to-amber-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="pizarra"
            levels={PIZARRA_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
        rightExtra={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!canUndo}
              aria-label="Deshacer último trazo"
              className={`w-[64px] h-[64px] rounded-3xl border-4 border-white border-b-[6px] shadow-lg flex items-center justify-center transition-all ${
                canUndo
                  ? "bg-gradient-to-b from-amber-300 to-amber-400 border-b-amber-600 text-amber-950 active:translate-y-1"
                  : "bg-slate-200 border-b-slate-300 text-slate-400 opacity-65"
              }`}
            >
              <Undo2 className="w-8 h-8" strokeWidth={2.8} />
            </button>

            <button
              type="button"
              onClick={() => {
                playTap();
                setShowGuide((prev) => !prev);
              }}
              aria-label={showGuide ? "Ocultar plantilla" : "Mostrar plantilla"}
              className={`w-[64px] h-[64px] rounded-3xl border-4 border-white border-b-[6px] shadow-lg flex items-center justify-center active:translate-y-1 transition-all ${
                showGuide
                  ? "bg-gradient-to-b from-sky-400 to-blue-500 border-b-blue-700 text-white"
                  : "bg-white text-slate-500 border-b-slate-300"
              }`}
            >
              {showGuide ? (
                <Eye className="w-8 h-8" strokeWidth={2.6} />
              ) : (
                <EyeOff className="w-8 h-8" strokeWidth={2.6} />
              )}
            </button>
          </div>
        }
      />

      {/* Barra de objetivo creativo + botón grande ¡Terminé! */}
      <div className="shrink-0 flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playTap();
            speak(`Nivel ${currentConfig.level}: ${currentConfig.objective}`);
          }}
          className="px-4 py-1.5 rounded-full bg-white/95 border-3 border-white shadow-md flex items-center gap-2.5 active:scale-95 transition-transform"
        >
          <span className="text-2xl">{currentConfig.emoji}</span>
          <span className="text-base sm:text-xl font-black text-slate-700">
            {currentConfig.objective}
          </span>
          <Volume2 className="w-5 h-5 text-rose-500" strokeWidth={2.7} />
        </button>

        {/* Indicadores visuales de progreso + botón de completar reto */}
        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1.5 rounded-full text-sm sm:text-base font-black border-2 border-white shadow-sm ${
              hasMinColors
                ? "bg-emerald-400 text-white"
                : "bg-white/85 text-slate-600"
            }`}
          >
            🎨 {Math.min(usedColors.length, currentConfig.minColors)}/{currentConfig.minColors}
          </span>

          {currentConfig.requireRainbow && (
            <span
              className={`px-3 py-1.5 rounded-full text-sm sm:text-base font-black border-2 border-white shadow-sm ${
                usedRainbow
                  ? "bg-emerald-400 text-white"
                  : "bg-white/85 text-slate-600"
              }`}
            >
              🌈 {usedRainbow ? "✓" : "○"}
            </span>
          )}

          <button
            type="button"
            onClick={handleFinishMission}
            aria-label="Completar dibujo"
            className={`min-h-[54px] px-5 rounded-full border-4 border-white border-b-[6px] shadow-lg flex items-center gap-2 text-lg sm:text-xl font-black active:translate-y-0.5 transition-all ${
              missionReady
                ? "bg-gradient-to-b from-emerald-400 to-green-500 border-b-green-700 text-white animate-pulse-soft"
                : "bg-gradient-to-b from-fuchsia-400 to-purple-500 border-b-purple-700 text-white"
            }`}
          >
            {missionReady ? (
              <>
                <Check className="w-7 h-7" strokeWidth={3.2} />
                <span>¡Listo! ⭐</span>
              </>
            ) : (
              <Sparkles className="w-7 h-7" strokeWidth={2.6} />
            )}
          </button>
        </div>
      </div>

      {/* Área principal: Selector lateral + Lienzo */}
      <div className="flex-1 min-h-0 flex flex-col-reverse md:flex-row gap-3">
        <aside className="shrink-0 md:w-[168px] rounded-[2rem] bg-white/85 border-4 border-white shadow-xl p-2 flex flex-row md:flex-col items-center justify-between gap-2 overflow-x-auto md:overflow-visible">
          <div className="grid grid-cols-4 md:grid-cols-2 gap-1.5 shrink-0">
            {SWATCHES.map((swatch, index) => {
              const active =
                toolMode === "color" && selectedColorId === swatch.id;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => {
                    setSelectedColorId(swatch.id);
                    setToolMode("color");
                    playColorNote(index);
                    speak(swatch.name);
                  }}
                  aria-label={`Color ${swatch.name}`}
                  style={{ backgroundColor: swatch.hex }}
                  className={`w-[54px] h-[54px] sm:w-[60px] sm:h-[60px] rounded-full border-4 border-white shadow-md transition-transform active:scale-90 ${
                    active ? `scale-110 ring-4 ${swatch.ringClass} shadow-lg` : ""
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setToolMode("rainbow");
              playSparkle();
              speak("¡Arcoíris mágico!");
            }}
            aria-label="Modo arcoíris"
            className={`w-[60px] md:w-full h-[58px] rounded-2xl bg-[conic-gradient(from_0deg,#ef4444,#f97316,#facc15,#22c55e,#3b82f6,#9333ea,#ec4899,#ef4444)] border-4 border-white shadow-md flex items-center justify-center shrink-0 transition-transform active:scale-95 ${
              toolMode === "rainbow"
                ? "scale-105 ring-4 ring-fuchsia-400 shadow-lg"
                : ""
            }`}
          >
            <span className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center text-2xl shadow-sm">
              🌈
            </span>
          </button>

          <div className="flex md:grid md:grid-cols-3 md:w-full gap-1.5 shrink-0">
            {BRUSH_SIZES.map((size) => {
              const active = brushSize === size.width && toolMode !== "eraser";
              return (
                <button
                  key={size.id}
                  type="button"
                  onClick={() => {
                    setBrushSize(size.width);
                    if (toolMode === "eraser") setToolMode("color");
                    playTap();
                  }}
                  aria-label={size.label}
                  className={`w-[50px] h-[58px] md:w-full rounded-2xl border-4 flex items-center justify-center transition-all active:scale-90 ${
                    active
                      ? "bg-sky-100 border-sky-400 shadow-md scale-105"
                      : "bg-slate-100 border-white"
                  }`}
                >
                  <span
                    className={`rounded-full ${size.dotSize}`}
                    style={{
                      backgroundColor:
                        toolMode === "rainbow" ? "#EC4899" : selectedSwatch.hex,
                    }}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex md:grid md:grid-cols-2 md:w-full gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setToolMode("eraser");
                playTap();
                speak("Goma de borrar");
              }}
              aria-label="Goma de borrar"
              className={`w-[60px] h-[58px] md:w-full rounded-2xl border-4 border-white border-b-[6px] shadow-md flex items-center justify-center transition-all active:translate-y-0.5 ${
                toolMode === "eraser"
                  ? "bg-pink-400 border-b-pink-600 text-white ring-4 ring-pink-300 scale-105"
                  : "bg-pink-100 border-b-pink-300 text-pink-600"
              }`}
            >
              <Eraser className="w-7 h-7" strokeWidth={2.7} />
            </button>

            <button
              type="button"
              onClick={handleClear}
              aria-label="Borrar toda la pizarra"
              className="w-[60px] h-[58px] md:w-full rounded-2xl bg-gradient-to-b from-rose-400 to-red-500 border-4 border-white border-b-[6px] border-b-red-700 shadow-md flex items-center justify-center text-white active:translate-y-0.5 transition-transform"
            >
              <Trash2 className="w-7 h-7" strokeWidth={2.7} />
            </button>
          </div>
        </aside>

        {/* Lienzo blanco con plantilla guía suave debajo del canvas transparente */}
        <div
          ref={containerRef}
          className="relative flex-1 min-h-0 rounded-[2rem] bg-white border-[6px] border-white shadow-2xl overflow-hidden"
        >
          {showGuide && <DrawingGuideSvg kind={currentConfig.guide} />}

          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
            className="relative z-10 block w-full h-full touch-none cursor-crosshair"
          />
        </div>
      </div>

      <CelebrationOverlay
        visible={showVictory}
        starsEarned={currentConfig.starsReward}
        emoji={currentConfig.emoji}
        level={currentConfig.level}
        totalLevels={PIZARRA_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < PIZARRA_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
