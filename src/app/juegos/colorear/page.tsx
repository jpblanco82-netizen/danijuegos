"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Eraser,
  Sparkles,
  Trash2,
  Undo2,
  Volume2,
  Wand2,
} from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { COLOREAR_LEVELS } from "@/lib/levels";
import {
  COLORING_TEMPLATES,
  type ColoringRegion,
} from "@/lib/coloringTemplates";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playColorNote,
  playErase,
  playPop,
  playSparkle,
  playTap,
  playVictory,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt, celebrateBig } from "@/lib/confetti";

interface CrayonSwatch {
  id: string;
  name: string;
  hex: string;
  ringClass: string;
}

const CRAYONS: CrayonSwatch[] = [
  { id: "rojo", name: "Rojo", hex: "#EF4444", ringClass: "ring-red-300" },
  { id: "naranja", name: "Naranja", hex: "#F97316", ringClass: "ring-orange-300" },
  { id: "amarillo", name: "Amarillo", hex: "#FACC15", ringClass: "ring-yellow-200" },
  { id: "lima", name: "Verde claro", hex: "#84CC16", ringClass: "ring-lime-300" },
  { id: "verde", name: "Verde", hex: "#22C55E", ringClass: "ring-emerald-300" },
  { id: "celeste", name: "Azul claro", hex: "#38BDF8", ringClass: "ring-sky-300" },
  { id: "azul", name: "Azul", hex: "#3B82F6", ringClass: "ring-blue-300" },
  { id: "morado", name: "Morado", hex: "#A855F7", ringClass: "ring-purple-300" },
  { id: "rosa", name: "Rosa", hex: "#EC4899", ringClass: "ring-pink-300" },
  { id: "marron", name: "Marrón", hex: "#B45309", ringClass: "ring-amber-400" },
  { id: "gris", name: "Gris", hex: "#64748B", ringClass: "ring-slate-300" },
];

type PaintTool = "color" | "magic" | "eraser";

interface HistoryStep {
  regionId: string;
  prevHex: string | undefined;
}

function renderRegionElement(
  region: ColoringRegion,
  fill: string,
  isPopped: boolean,
  onTap: (region: ColoringRegion, e: React.MouseEvent<SVGElement>) => void
) {
  const commonProps = {
    fill,
    stroke: "#1E293B",
    strokeWidth: 5.5,
    strokeLinejoin: "round" as const,
    strokeLinecap: "round" as const,
    onClick: (e: React.MouseEvent<SVGElement>) => onTap(region, e),
    role: "button" as const,
    "aria-label": `Colorear ${region.label}`,
    className:
      "cursor-pointer transition-colors duration-200 hover:brightness-95 active:brightness-90",
    style: isPopped
      ? { filter: "drop-shadow(0 0 8px rgba(250, 204, 21, 0.85))" }
      : undefined,
  };

  switch (region.shape.type) {
    case "path":
      return <path key={region.id} d={region.shape.d} {...commonProps} />;
    case "circle":
      return (
        <circle
          key={region.id}
          cx={region.shape.cx}
          cy={region.shape.cy}
          r={region.shape.r}
          {...commonProps}
        />
      );
    case "ellipse":
      return (
        <ellipse
          key={region.id}
          cx={region.shape.cx}
          cy={region.shape.cy}
          rx={region.shape.rx}
          ry={region.shape.ry}
          {...commonProps}
        />
      );
    case "rect":
      return (
        <rect
          key={region.id}
          x={region.shape.x}
          y={region.shape.y}
          width={region.shape.width}
          height={region.shape.height}
          rx={region.shape.rx ?? 0}
          {...commonProps}
        />
      );
    case "polygon":
      return (
        <polygon key={region.id} points={region.shape.points} {...commonProps} />
      );
  }
}

export default function ColorearGamePage() {
  const [level, setLevel] = useState(1);
  const [selectedColorId, setSelectedColorId] = useState<string>("rojo");
  const [tool, setTool] = useState<PaintTool>("color");
  const [fills, setFills] = useState<Record<string, string>>({});
  const [history, setHistory] = useState<HistoryStep[]>([]);
  const [poppedRegionId, setPoppedRegionId] = useState<string | null>(null);
  const [showVictory, setShowVictory] = useState(false);

  const autoWinTimerRef = useRef<number | null>(null);
  const wonRef = useRef(false);

  const currentConfig =
    COLOREAR_LEVELS.find((l) => l.level === level) ?? COLOREAR_LEVELS[0];
  const template = COLORING_TEMPLATES[currentConfig.templateId];
  const selectedCrayon =
    CRAYONS.find((c) => c.id === selectedColorId) ?? CRAYONS[0];

  const clearAutoTimer = useCallback(() => {
    if (autoWinTimerRef.current !== null) {
      window.clearTimeout(autoWinTimerRef.current);
      autoWinTimerRef.current = null;
    }
  }, []);

  const startLevel = useCallback(
    (nextLevel: number, shouldSpeak = true) => {
      clearAutoTimer();
      wonRef.current = false;
      const cfg =
        COLOREAR_LEVELS.find((l) => l.level === nextLevel) ?? COLOREAR_LEVELS[0];
      const tpl = COLORING_TEMPLATES[cfg.templateId];
      setLevel(cfg.level);
      setFills({});
      setHistory([]);
      setPoppedRegionId(null);
      setShowVictory(false);
      if (shouldSpeak) {
        speak(`Nivel ${cfg.level}: ¡A colorear ${tpl.title}!`);
      }
    },
    [clearAutoTimer]
  );

  useEffect(() => {
    const suggested = getSuggestedLevel("colorear", COLOREAR_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      clearAutoTimer();
      stopSpeaking();
    };
  }, [startLevel, clearAutoTimer]);

  const coloredCount = Object.keys(fills).length;
  const totalRegions = template.regions.length;
  const distinctColorsUsed = new Set(Object.values(fills)).size;
  const missionReady =
    coloredCount >= currentConfig.minRegions &&
    distinctColorsUsed >= Math.min(currentConfig.minColors, coloredCount);

  const triggerVictory = useCallback(
    (cfg = currentConfig) => {
      if (wonRef.current) return;
      wonRef.current = true;
      clearAutoTimer();
      completeLevel("colorear", cfg.level, cfg.starsReward, "drawingsColored");
      playVictory();
      celebrateBig();
      speakDaniLevelWin(cfg.level, "¡Qué dibujo tan bonito has coloreado!");
      setShowVictory(true);
    },
    [currentConfig, clearAutoTimer]
  );

  const handleRegionTap = (
    region: ColoringRegion,
    event: React.MouseEvent<SVGElement>
  ) => {
    if (wonRef.current) return;

    const prevHex = fills[region.id];

    if (tool === "eraser") {
      if (prevHex === undefined) return;
      playErase();
      setHistory((prev) => [...prev.slice(-24), { regionId: region.id, prevHex }]);
      setFills((prev) => {
        const next = { ...prev };
        delete next[region.id];
        return next;
      });
      return;
    }

    const chosenHex =
      tool === "magic" ? region.suggestedHex : selectedCrayon.hex;

    setHistory((prev) => [...prev.slice(-24), { regionId: region.id, prevHex }]);

    const nextFills = { ...fills, [region.id]: chosenHex };
    setFills(nextFills);

    setPoppedRegionId(region.id);
    window.setTimeout(() => {
      setPoppedRegionId((cur) => (cur === region.id ? null : cur));
    }, 260);

    playPop();
    const xRatio = Math.max(0.1, Math.min(0.9, event.clientX / window.innerWidth));
    const yRatio = Math.max(0.1, Math.min(0.9, event.clientY / window.innerHeight));
    burstConfettiAt(xRatio, yRatio);

    // Si ha coloreado TODAS las regiones del dibujo, celebrar automáticamente tras un instante
    const nextCount = Object.keys(nextFills).length;
    if (nextCount >= totalRegions) {
      clearAutoTimer();
      autoWinTimerRef.current = window.setTimeout(() => {
        triggerVictory(currentConfig);
      }, 620);
    }
  };

  const handleMagicHelper = () => {
    if (wonRef.current) return;
    const uncolored = template.regions.filter((r) => !fills[r.id]);
    if (uncolored.length === 0) {
      triggerVictory(currentConfig);
      return;
    }
    const target = uncolored[0];
    playSparkle();
    setHistory((prev) => [
      ...prev.slice(-24),
      { regionId: target.id, prevHex: undefined },
    ]);
    const nextFills = { ...fills, [target.id]: target.suggestedHex };
    setFills(nextFills);
    setPoppedRegionId(target.id);
    window.setTimeout(() => {
      setPoppedRegionId((cur) => (cur === target.id ? null : cur));
    }, 320);

    if (Object.keys(nextFills).length >= totalRegions) {
      clearAutoTimer();
      autoWinTimerRef.current = window.setTimeout(() => {
        triggerVictory(currentConfig);
      }, 650);
    }
  };

  const handleUndo = () => {
    if (history.length === 0 || wonRef.current) return;
    playTap();
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setFills((prev) => {
      const next = { ...prev };
      if (last.prevHex === undefined) {
        delete next[last.regionId];
      } else {
        next[last.regionId] = last.prevHex;
      }
      return next;
    });
  };

  const handleClear = () => {
    if (coloredCount === 0 || wonRef.current) return;
    playErase();
    speak("¡Dibujo limpio para empezar otra vez!");
    setFills({});
    setHistory([]);
  };

  const handleFinishButton = () => {
    if (missionReady) {
      triggerVictory(currentConfig);
    } else if (coloredCount > 0) {
      playTap();
      speak("¡Sigue coloreando un poquito más!");
    } else {
      playTap();
      speak(`¡Elige un color y toca el dibujo de ${template.title}!`);
    }
  };

  return (
    <main className="safe-screen flex flex-col gap-2 sm:gap-2.5 overflow-hidden bg-gradient-to-br from-pink-100 via-amber-100 to-sky-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="colorear"
            levels={COLOREAR_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
        rightExtra={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleMagicHelper}
              aria-label="Colorear una parte mágicamente"
              title="Ayuda mágica"
              className="w-[62px] h-[62px] sm:w-[66px] sm:h-[66px] rounded-3xl bg-gradient-to-b from-fuchsia-400 to-purple-500 border-4 border-white border-b-[6px] border-b-purple-700 shadow-lg flex items-center justify-center text-white active:translate-y-1 transition-transform"
            >
              <Wand2 className="w-8 h-8" strokeWidth={2.6} />
            </button>

            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              aria-label="Deshacer último color"
              className={`w-[62px] h-[62px] sm:w-[66px] sm:h-[66px] rounded-3xl border-4 border-white border-b-[6px] shadow-lg flex items-center justify-center transition-all ${
                history.length > 0
                  ? "bg-gradient-to-b from-amber-300 to-amber-400 border-b-amber-600 text-amber-950 active:translate-y-1"
                  : "bg-slate-200 border-b-slate-300 text-slate-400 opacity-65"
              }`}
            >
              <Undo2 className="w-8 h-8" strokeWidth={2.8} />
            </button>
          </div>
        }
      />

      {/* Barra superior del dibujo: título + contador de zonas + botón ¡Listo! */}
      <div className="shrink-0 flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playTap();
            speak(`Nivel ${currentConfig.level}: ${template.title}. ${currentConfig.objective}.`);
          }}
          className="px-4 py-1.5 rounded-full bg-white/95 border-3 border-white shadow-md flex items-center gap-2.5 active:scale-95 transition-transform"
        >
          <span className="text-2xl leading-none">{template.emoji}</span>
          <span className="text-base sm:text-xl font-black text-slate-700">
            {template.title}
          </span>
          <Volume2 className="w-5 h-5 text-pink-500" strokeWidth={2.7} />
        </button>

        <div className="flex items-center gap-2">
          <span
            className={`px-3.5 py-1.5 rounded-full text-sm sm:text-base font-black border-2 border-white shadow-sm ${
              coloredCount >= currentConfig.minRegions
                ? "bg-emerald-400 text-white"
                : "bg-white/90 text-slate-600"
            }`}
          >
            🖍️ {coloredCount}/{totalRegions}
          </span>

          <button
            type="button"
            onClick={handleFinishButton}
            aria-label="Terminar dibujo"
            className={`min-h-[52px] px-5 rounded-full border-4 border-white border-b-[6px] shadow-lg flex items-center gap-2 text-lg sm:text-xl font-black active:translate-y-0.5 transition-all ${
              missionReady
                ? "bg-gradient-to-b from-emerald-400 to-green-500 border-b-green-700 text-white animate-pulse-soft"
                : "bg-gradient-to-b from-pink-400 to-rose-500 border-b-rose-700 text-white opacity-85"
            }`}
          >
            {missionReady ? (
              <>
                <Check className="w-7 h-7" strokeWidth={3.2} />
                <span>¡Listo! ⭐</span>
              </>
            ) : (
              <Sparkles className="w-6 h-6" strokeWidth={2.6} />
            )}
          </button>
        </div>
      </div>

      {/* Área principal: Paleta de colores + Lámina interactiva */}
      <div className="flex-1 min-h-0 flex flex-col-reverse md:flex-row gap-3">
        {/* Paleta gigante de crayones */}
        <aside className="shrink-0 md:w-[176px] rounded-[2rem] bg-white/90 border-4 border-white shadow-xl p-2.5 flex flex-row md:flex-col items-center justify-between gap-2 overflow-x-auto md:overflow-visible">
          <div className="flex md:grid md:grid-cols-2 gap-1.5 shrink-0">
            {CRAYONS.map((crayon, idx) => {
              const active = tool === "color" && selectedColorId === crayon.id;
              return (
                <button
                  key={crayon.id}
                  type="button"
                  onClick={() => {
                    setSelectedColorId(crayon.id);
                    setTool("color");
                    playColorNote(idx);
                    speak(crayon.name);
                  }}
                  aria-label={`Color ${crayon.name}`}
                  style={{ backgroundColor: crayon.hex }}
                  className={`w-[50px] h-[50px] sm:w-[56px] sm:h-[56px] rounded-full border-4 border-white shadow-md transition-transform active:scale-90 shrink-0 ${
                    active ? `scale-110 ring-4 ${crayon.ringClass} shadow-lg` : ""
                  }`}
                />
              );
            })}

            {/* Botón Color Mágico (pinta cada zona con su color ideal) */}
            <button
              type="button"
              onClick={() => {
                setTool("magic");
                playSparkle();
                speak("¡Color mágico!");
              }}
              aria-label="Color mágico"
              className={`w-[50px] h-[50px] sm:w-[56px] sm:h-[56px] rounded-full bg-[conic-gradient(from_0deg,#ef4444,#f97316,#facc15,#22c55e,#3b82f6,#a855f7,#ec4899,#ef4444)] border-4 border-white shadow-md flex items-center justify-center transition-transform active:scale-90 shrink-0 ${
                tool === "magic" ? "scale-110 ring-4 ring-fuchsia-400 shadow-lg" : ""
              }`}
            >
              <span className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-xl">
                🌈
              </span>
            </button>
          </div>

          {/* Goma blanca + Borrar todo */}
          <div className="flex md:grid md:grid-cols-2 md:w-full gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setTool("eraser");
                playTap();
                speak("Goma blanca");
              }}
              aria-label="Quitar color de una zona"
              className={`w-[56px] h-[54px] md:w-full rounded-2xl border-4 border-white border-b-[6px] shadow-md flex items-center justify-center transition-all active:translate-y-0.5 ${
                tool === "eraser"
                  ? "bg-pink-400 border-b-pink-600 text-white ring-4 ring-pink-300 scale-105"
                  : "bg-pink-100 border-b-pink-300 text-pink-600"
              }`}
            >
              <Eraser className="w-7 h-7" strokeWidth={2.7} />
            </button>

            <button
              type="button"
              onClick={handleClear}
              aria-label="Limpiar todo el dibujo"
              className="w-[56px] h-[54px] md:w-full rounded-2xl bg-gradient-to-b from-rose-400 to-red-500 border-4 border-white border-b-[6px] border-b-red-700 shadow-md flex items-center justify-center text-white active:translate-y-0.5 transition-transform"
            >
              <Trash2 className="w-7 h-7" strokeWidth={2.7} />
            </button>
          </div>
        </aside>

        {/* Hoja blanca de libro para colorear */}
        <section className="relative flex-1 min-h-0 rounded-[2.25rem] bg-white border-[6px] border-white shadow-2xl p-3 sm:p-5 flex items-center justify-center overflow-hidden">
          <svg
            viewBox="0 0 600 420"
            className="w-full h-full max-w-4xl select-none"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label={`Dibujo para colorear: ${template.title}`}
          >
            {template.regions.map((region) =>
              renderRegionElement(
                region,
                fills[region.id] ?? "#FFFFFF",
                poppedRegionId === region.id,
                handleRegionTap
              )
            )}

            {/* Detalles expresivos no interactivos encima (ojos, sonrisas, líneas) */}
            {template.details?.map((det, idx) =>
              det.type === "circle" ? (
                <circle
                  key={`det-${idx}`}
                  cx={det.cx}
                  cy={det.cy}
                  r={det.r}
                  fill={det.fill ?? "none"}
                  stroke={det.stroke ?? "none"}
                  strokeWidth={det.strokeWidth ?? 0}
                  className="pointer-events-none"
                />
              ) : (
                <path
                  key={`det-${idx}`}
                  d={det.d}
                  fill={det.fill ?? "none"}
                  stroke={det.stroke ?? "#1E293B"}
                  strokeWidth={det.strokeWidth ?? 5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="pointer-events-none"
                />
              )
            )}
          </svg>

          {coloredCount === 0 && (
            <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-5 py-1.5 rounded-full bg-amber-50/95 border-2 border-amber-200 shadow-md flex items-center gap-2 animate-pulse-soft">
              <span className="text-xl">👆</span>
              <span className="text-sm sm:text-base font-black text-amber-800 whitespace-nowrap">
                ¡Toca una parte del dibujo para pintarla!
              </span>
            </div>
          )}
        </section>
      </div>

      <CelebrationOverlay
        visible={showVictory}
        starsEarned={currentConfig.starsReward}
        emoji={currentConfig.emoji}
        level={currentConfig.level}
        totalLevels={COLOREAR_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < COLOREAR_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
