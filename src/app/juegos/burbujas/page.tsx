"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import {
  BUBBLE_LEVELS,
  NUMBER_WORDS,
  type BubbleLevelConfig,
  type BubbleMode,
} from "@/lib/levels";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playGentleTryAgain,
  playPop,
  playSuccess,
  playTap,
  playVictory,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt, celebrateBig } from "@/lib/confetti";

interface ColorSpec {
  id: string;
  name: string;
  bgGradient: string;
  textColor: string;
  ringColor: string;
}

const ALL_COLORS: ColorSpec[] = [
  { id: "rojo", name: "rojo", bgGradient: "from-rose-400 via-red-500 to-red-600", textColor: "text-white", ringColor: "ring-red-300" },
  { id: "azul", name: "azul", bgGradient: "from-sky-400 via-blue-500 to-blue-600", textColor: "text-white", ringColor: "ring-sky-300" },
  { id: "amarillo", name: "amarillo", bgGradient: "from-yellow-300 via-amber-400 to-amber-500", textColor: "text-amber-950", ringColor: "ring-yellow-200" },
  { id: "verde", name: "verde", bgGradient: "from-lime-400 via-emerald-500 to-green-600", textColor: "text-white", ringColor: "ring-emerald-300" },
  { id: "naranja", name: "naranja", bgGradient: "from-amber-300 via-orange-500 to-orange-600", textColor: "text-white", ringColor: "ring-orange-300" },
  { id: "morado", name: "morado", bgGradient: "from-violet-400 via-purple-500 to-purple-700", textColor: "text-white", ringColor: "ring-purple-300" },
  { id: "rosa", name: "rosa", bgGradient: "from-pink-300 via-pink-500 to-fuchsia-600", textColor: "text-white", ringColor: "ring-pink-300" },
];

interface BubbleItem {
  id: string;
  number: number;
  color: ColorSpec;
  size: number;
  popping: boolean;
  wiggling: boolean;
}

interface BubbleMotion {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
}

interface TargetChallenge {
  kind: "number" | "color";
  number?: number;
  color?: ColorSpec;
}

interface FloatingStar {
  id: string;
  x: number;
  y: number;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function createBubble(
  cfg: BubbleLevelConfig,
  usedNumbers: Set<number>,
  usedColors: Set<string>
): BubbleItem {
  const palette = ALL_COLORS.slice(0, cfg.colorCount);
  const allNums = Array.from({ length: cfg.maxNumber }, (_, i) => i + 1);

  const availableNums = allNums.filter((n) => !usedNumbers.has(n));
  const number = availableNums.length > 0 ? pickRandom(availableNums) : pickRandom(allNums);

  const availableColors = palette.filter((c) => !usedColors.has(c.id));
  const color = availableColors.length > 0 ? pickRandom(availableColors) : pickRandom(palette);

  const minSize = cfg.bubbleCount >= 8 ? 88 : 96;
  const maxSize = cfg.bubbleCount >= 8 ? 104 : 114;

  return {
    id: `b-${Math.random().toString(36).slice(2, 9)}`,
    number,
    color,
    size: randomInt(minSize, maxSize),
    popping: false,
    wiggling: false,
  };
}

function createInitialBubbles(cfg: BubbleLevelConfig): BubbleItem[] {
  const usedNumbers = new Set<number>();
  const usedColors = new Set<string>();
  const list: BubbleItem[] = [];
  for (let i = 0; i < cfg.bubbleCount; i++) {
    const b = createBubble(cfg, usedNumbers, usedColors);
    usedNumbers.add(b.number);
    usedColors.add(b.color.id);
    list.push(b);
  }
  return list;
}

function pickChallenge(
  bubbles: BubbleItem[],
  mode: BubbleMode,
  prev?: TargetChallenge
): TargetChallenge {
  const active = bubbles.filter((b) => !b.popping);
  const pool = active.length > 0 ? active : bubbles;

  let kind: "number" | "color";
  if (mode === "numbers") kind = "number";
  else if (mode === "colors") kind = "color";
  else kind = prev?.kind === "number" ? "color" : "number";

  if (kind === "number") {
    const candidates = pool.filter((b) => b.number !== prev?.number);
    const chosen = pickRandom(candidates.length > 0 ? candidates : pool);
    return { kind: "number", number: chosen.number };
  }

  const candidates = pool.filter((b) => b.color.id !== prev?.color?.id);
  const chosen = pickRandom(candidates.length > 0 ? candidates : pool);
  return { kind: "color", color: chosen.color };
}

function promptTextForChallenge(challenge: TargetChallenge): string {
  if (challenge.kind === "number" && challenge.number !== undefined) {
    return `Toca el número ${NUMBER_WORDS[challenge.number]}`;
  }
  if (challenge.kind === "color" && challenge.color) {
    return `Toca el color ${challenge.color.name}`;
  }
  return "¡Toca una burbuja!";
}

export default function BurbujasGamePage() {
  const [level, setLevel] = useState(1);
  const [bubbles, setBubbles] = useState<BubbleItem[]>([]);
  const [challenge, setChallenge] = useState<TargetChallenge | null>(null);
  const [poppedCount, setPoppedCount] = useState(0);
  const [floatingStars, setFloatingStars] = useState<FloatingStar[]>([]);
  const [showVictory, setShowVictory] = useState(false);

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const bubbleElsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const motionsRef = useRef<Map<string, BubbleMotion>>(new Map());
  const nextPromptTimerRef = useRef<number | null>(null);
  const isTransitioningRef = useRef(false);

  const currentConfig =
    BUBBLE_LEVELS.find((l) => l.level === level) ?? BUBBLE_LEVELS[0];

  const startLevel = useCallback((nextLevel: number) => {
    if (nextPromptTimerRef.current !== null) {
      window.clearTimeout(nextPromptTimerRef.current);
      nextPromptTimerRef.current = null;
    }
    isTransitioningRef.current = false;
    motionsRef.current.clear();

    const cfg =
      BUBBLE_LEVELS.find((l) => l.level === nextLevel) ?? BUBBLE_LEVELS[0];
    const initialBubbles = createInitialBubbles(cfg);
    const first = pickChallenge(initialBubbles, cfg.mode);

    setLevel(cfg.level);
    setBubbles(initialBubbles);
    setChallenge(first);
    setPoppedCount(0);
    setShowVictory(false);

    nextPromptTimerRef.current = window.setTimeout(() => {
      speak(`Nivel ${cfg.level}. ${promptTextForChallenge(first)}`);
    }, 320);
  }, []);

  useEffect(() => {
    const suggested = getSuggestedLevel("burbujas", BUBBLE_LEVELS.length);
    startLevel(suggested);
    return () => {
      if (nextPromptTimerRef.current !== null) {
        window.clearTimeout(nextPromptTimerRef.current);
      }
      stopSpeaking();
    };
  }, [startLevel]);

  // Physics initialization
  useEffect(() => {
    const arena = arenaRef.current;
    const width = arena?.clientWidth || 800;
    const height = arena?.clientHeight || 460;
    const motions = motionsRef.current;
    const activeIds = new Set(bubbles.map((b) => b.id));

    for (const key of Array.from(motions.keys())) {
      if (!activeIds.has(key)) {
        motions.delete(key);
      }
    }

    bubbles.forEach((b, index) => {
      if (!motions.has(b.id)) {
        const pad = b.size / 2 + 16;
        const cols = Math.min(4, Math.max(1, bubbles.length));
        const col = index % cols;
        const row = Math.floor(index / cols);
        const cellW = Math.max(110, (width - pad * 2) / cols);
        const cellH = Math.max(110, (height - pad * 2) / 2);

        const x = Math.min(
          width - pad,
          Math.max(pad, pad + col * cellW + Math.random() * Math.max(20, cellW * 0.5))
        );
        const y = Math.min(
          height - pad,
          Math.max(pad, pad + row * cellH + Math.random() * Math.max(20, cellH * 0.5))
        );

        const angle = Math.random() * Math.PI * 2;
        const speed = currentConfig.speedBase + Math.random() * 16;
        motions.set(b.id, {
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: b.size,
        });
      }
    });
  }, [bubbles, currentConfig.speedBase]);

  // 60fps smooth floating loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const arena = arenaRef.current;
      if (arena) {
        const width = arena.clientWidth;
        const height = arena.clientHeight;
        const entries = Array.from(motionsRef.current.entries());

        for (const [, m] of entries) {
          m.x += m.vx * dt;
          m.y += m.vy * dt;

          const r = m.size / 2 + 8;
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
        }

        for (let i = 0; i < entries.length; i++) {
          for (let j = i + 1; j < entries.length; j++) {
            const a = entries[i][1];
            const b = entries[j][1];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy) || 1;
            const minDist = (a.size + b.size) * 0.54;
            if (dist < minDist) {
              const overlap = (minDist - dist) * 0.5;
              const nx = dx / dist;
              const ny = dy / dist;
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;

              const tempVx = a.vx;
              const tempVy = a.vy;
              a.vx = b.vx;
              a.vy = b.vy;
              b.vx = tempVx;
              b.vy = tempVy;
            }
          }
        }

        for (const [id, m] of entries) {
          const el = bubbleElsRef.current.get(id);
          if (el) {
            el.style.transform = `translate3d(${m.x - m.size / 2}px, ${m.y - m.size / 2}px, 0)`;
          }
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleBubbleTap = (
    bubble: BubbleItem,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (!challenge || bubble.popping || isTransitioningRef.current) return;

    const isCorrect =
      (challenge.kind === "number" && bubble.number === challenge.number) ||
      (challenge.kind === "color" && bubble.color.id === challenge.color?.id);

    if (isCorrect) {
      isTransitioningRef.current = true;
      const rect = event.currentTarget.getBoundingClientRect();
      const xRatio = (rect.left + rect.width / 2) / window.innerWidth;
      const yRatio = (rect.top + rect.height / 2) / window.innerHeight;

      const arenaRect = arenaRef.current?.getBoundingClientRect();
      if (arenaRect) {
        const starId = `s-${Date.now()}-${Math.random()}`;
        setFloatingStars((prev) => [
          ...prev,
          {
            id: starId,
            x: rect.left + rect.width / 2 - arenaRect.left,
            y: rect.top + rect.height / 2 - arenaRect.top,
          },
        ]);
        window.setTimeout(() => {
          setFloatingStars((prev) => prev.filter((s) => s.id !== starId));
        }, 900);
      }

      playPop();
      burstConfettiAt(xRatio, yRatio);

      const nextPopped = poppedCount + 1;
      setPoppedCount(nextPopped);

      setBubbles((prev) =>
        prev.map((b) => (b.id === bubble.id ? { ...b, popping: true } : b))
      );

      if (nextPopped >= currentConfig.goalPops) {
        completeLevel(
          "burbujas",
          currentConfig.level,
          currentConfig.starsReward,
          "bubblesPopped"
        );
        nextPromptTimerRef.current = window.setTimeout(() => {
          playVictory();
          celebrateBig();
          speakDaniLevelWin(currentConfig.level);
          setShowVictory(true);
        }, 420);
        return;
      }

      playSuccess();
      if (challenge.kind === "number") {
        speak(`¡Muy bien, Dani! El ${NUMBER_WORDS[bubble.number]}`);
      } else {
        speak(`¡Genial, Dani! Color ${bubble.color.name}`);
      }

      nextPromptTimerRef.current = window.setTimeout(() => {
        setBubbles((prev) => {
          const remaining = prev.filter((b) => b.id !== bubble.id);
          const usedNumbers = new Set(remaining.map((b) => b.number));
          const usedColors = new Set(remaining.map((b) => b.color.id));
          const replacement = createBubble(currentConfig, usedNumbers, usedColors);
          const updated = [...remaining, replacement];

          const next = pickChallenge(updated, currentConfig.mode, challenge);
          setChallenge(next);

          nextPromptTimerRef.current = window.setTimeout(() => {
            isTransitioningRef.current = false;
            speak(promptTextForChallenge(next));
          }, 650);

          return updated;
        });
      }, 360);
    } else {
      playGentleTryAgain();
      setBubbles((prev) =>
        prev.map((b) => (b.id === bubble.id ? { ...b, wiggling: true } : b))
      );
      window.setTimeout(() => {
        setBubbles((prev) =>
          prev.map((b) => (b.id === bubble.id ? { ...b, wiggling: false } : b))
        );
      }, 480);

      if (challenge.kind === "number" && challenge.number !== undefined) {
        speak(
          `Ese es el ${NUMBER_WORDS[bubble.number]}. Busca el ${NUMBER_WORDS[challenge.number]}`
        );
      } else if (challenge.kind === "color" && challenge.color) {
        speak(`Ese es ${bubble.color.name}. Busca el color ${challenge.color.name}`);
      }
    }
  };

  return (
    <main className="safe-screen flex flex-col gap-2.5 sm:gap-3 overflow-hidden bg-gradient-to-b from-sky-200 via-cyan-100 to-indigo-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="burbujas"
            levels={BUBBLE_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl)}
          />
        }
      />

      {/* Objetivo visual + progreso de burbujas del nivel */}
      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap z-10">
        <button
          type="button"
          onClick={() => {
            if (!challenge) return;
            playTap();
            speak(promptTextForChallenge(challenge));
          }}
          aria-label={challenge ? promptTextForChallenge(challenge) : "Repetir objetivo"}
          className="min-h-[74px] px-5 py-2 rounded-[2rem] bg-white/95 border-4 border-white border-b-[6px] border-b-sky-300 shadow-lg flex items-center gap-3 active:translate-y-1 transition-transform"
        >
          <span className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
            <Volume2 className="w-7 h-7 animate-pulse-soft" strokeWidth={2.8} />
          </span>

          {challenge?.kind === "number" && challenge.number !== undefined && (
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-400 to-blue-600 border-4 border-white shadow-md flex items-center justify-center text-white text-3xl font-black">
                {challenge.number}
              </div>
              <span className="text-xl sm:text-2xl font-black text-slate-700 capitalize hidden sm:inline">
                {NUMBER_WORDS[challenge.number]}
              </span>
            </div>
          )}

          {challenge?.kind === "color" && challenge.color && (
            <div className="flex items-center gap-3">
              <div
                className={`w-14 h-14 rounded-full bg-gradient-to-br ${challenge.color.bgGradient} border-4 border-white shadow-md ring-4 ${challenge.color.ringColor}`}
              />
              <span className="text-xl sm:text-2xl font-black text-slate-700 capitalize hidden sm:inline">
                {challenge.color.name}
              </span>
            </div>
          )}
        </button>

        {/* Barra de objetivo del nivel */}
        <div className="flex items-center gap-1 px-4 py-2.5 rounded-full bg-white/85 border-2 border-white shadow-md">
          {Array.from({ length: currentConfig.goalPops }).map((_, i) => (
            <span
              key={i}
              className={`text-xl sm:text-2xl transition-transform ${
                i < poppedCount ? "scale-110" : "opacity-25 grayscale"
              }`}
            >
              🫧
            </span>
          ))}
        </div>
      </div>

      {/* Arena de burbujas flotantes */}
      <section
        ref={arenaRef}
        className="relative flex-1 min-h-0 w-full rounded-[2.5rem] bg-gradient-to-b from-white/45 to-sky-200/45 border-4 border-white/80 shadow-inner overflow-hidden"
      >
        {bubbles.map((bubble) => (
          <button
            key={bubble.id}
            ref={(el) => {
              if (el) bubbleElsRef.current.set(bubble.id, el);
              else bubbleElsRef.current.delete(bubble.id);
            }}
            type="button"
            onClick={(e) => handleBubbleTap(bubble, e)}
            aria-label={`Número ${bubble.number}, color ${bubble.color.name}`}
            style={{
              width: `${bubble.size}px`,
              height: `${bubble.size}px`,
              position: "absolute",
              top: 0,
              left: 0,
              willChange: "transform",
            }}
            className="focus:outline-none"
          >
            <div
              className={`relative w-full h-full rounded-full bg-gradient-to-br ${bubble.color.bgGradient} border-[5px] border-white/90 shadow-xl flex items-center justify-center active:scale-90 transition-transform ${
                bubble.popping ? "animate-bubble-burst" : ""
              } ${bubble.wiggling ? "animate-gentle-wiggle" : ""}`}
            >
              <span className="pointer-events-none absolute top-2.5 left-4 w-7 h-4 rounded-full bg-white/55 -rotate-25" />
              <span className="pointer-events-none absolute bottom-3 right-4 w-3 h-3 rounded-full bg-white/40" />
              <span
                className={`text-4xl sm:text-5xl font-black leading-none drop-shadow-sm ${bubble.color.textColor}`}
              >
                {bubble.number}
              </span>
            </div>
          </button>
        ))}

        {floatingStars.map((star) => (
          <div
            key={star.id}
            style={{ left: `${star.x}px`, top: `${star.y}px` }}
            className="pointer-events-none absolute z-20 text-4xl font-black text-amber-500 drop-shadow-md animate-float-up-fade"
          >
            +1 ⭐
          </div>
        ))}
      </section>

      <CelebrationOverlay
        visible={showVictory}
        starsEarned={currentConfig.starsReward}
        emoji={currentConfig.emoji}
        level={currentConfig.level}
        totalLevels={BUBBLE_LEVELS.length}
        onPlayAgain={() => startLevel(level)}
        onNextLevel={
          level < BUBBLE_LEVELS.length
            ? () => startLevel(level + 1)
            : undefined
        }
      />
    </main>
  );
}
