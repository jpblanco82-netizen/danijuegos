"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Lightbulb, Play, RotateCcw, Undo2, Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import {
  NIEVE_LEVELS,
  NIEVE_WORLD_H,
  NIEVE_WORLD_W,
  type NieveLevelConfig,
  type SnowballRole,
} from "@/lib/levels";
import {
  createDrawnBody,
  createPhysicsWorld,
  nudgeSnowballTowardPartner,
  stepPhysicsWorld,
  STROKE_THICKNESS,
  type PhysicsWorld,
  type SnowballBody,
  type Vec2,
} from "@/lib/snowPhysics";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playGentleTryAgain,
  playIceDraw,
  playPop,
  playSnowBounce,
  playSnowMerge,
  playSparkle,
  playTap,
  playVictory,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt, celebrateBig } from "@/lib/confetti";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

interface BgSnowflake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  drift: number;
  phase: number;
}

interface ViewportTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
}

const MAX_DRAWN_SHAPES = 10;

function createBackgroundSnowflakes(): BgSnowflake[] {
  return Array.from({ length: 42 }, (_, i) => ({
    x: ((i * 73) % NIEVE_WORLD_W) + Math.random() * 20,
    y: (i * 47) % NIEVE_WORLD_H,
    r: 2 + (i % 4) * 1.1,
    speedY: 14 + (i % 5) * 6,
    drift: 8 + (i % 4) * 4,
    phase: i * 0.7,
  }));
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export default function NieveGamePage() {
  const [level, setLevel] = useState(1);
  const [simStarted, setSimStarted] = useState(false);
  const [unitedCount, setUnitedCount] = useState(1);
  const [strokeCount, setStrokeCount] = useState(0);
  const [hintActive, setHintActive] = useState(false);
  const [retryNotice, setRetryNotice] = useState(false);
  const [showVictory, setShowVictory] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<ViewportTransform>({
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    width: NIEVE_WORLD_W,
    height: NIEVE_WORLD_H,
  });

  // Physics world refs
  const worldRef = useRef<PhysicsWorld | null>(null);
  const unitedPairsRef = useRef<Set<string>>(new Set());
  const ufParentRef = useRef<number[]>([]);

  // Interaction & animation refs
  const activePointerIdRef = useRef<number | null>(null);
  const currentStrokeRef = useRef<Vec2[]>([]);
  const simRunningRef = useRef(false);
  const wonRef = useRef(false);
  const winAnimStartRef = useRef<number | null>(null);
  const winCenterRef = useRef<Vec2>({ x: 500, y: 400 });
  const resetScheduledRef = useRef(false);
  const particlesRef = useRef<Particle[]>([]);
  const bgSnowRef = useRef<BgSnowflake[]>(createBackgroundSnowflakes());
  const hintUntilRef = useRef<number>(0);
  const activeConfigRef = useRef<NieveLevelConfig>(NIEVE_LEVELS[0]);
  const timersRef = useRef<number[]>([]);

  const currentConfig =
    NIEVE_LEVELS.find((l) => l.level === level) ?? NIEVE_LEVELS[0];

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const spawnSnowBurst = useCallback(
    (x: number, y: number, count: number, colors: string[]) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 55 + Math.random() * 145;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          size: 4 + Math.random() * 5,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.45,
          color: colors[i % colors.length],
        });
      }
    },
    []
  );

  const buildWorld = useCallback(
    (cfg: NieveLevelConfig, showInitialHint: boolean) => {
      clearTimers();

      const world = createPhysicsWorld(cfg.snowballs, cfg.platforms, cfg.seesaws);
      world.onBouncyHit = (sb) => {
        playSnowBounce();
        spawnSnowBurst(sb.x, sb.y + sb.radius * 0.6, 10, [
          "#F472B6",
          "#FDE047",
          "#FFFFFF",
        ]);
      };

      worldRef.current = world;
      unitedPairsRef.current = new Set();
      ufParentRef.current = cfg.snowballs.map((_, i) => i);
      currentStrokeRef.current = [];
      activePointerIdRef.current = null;
      simRunningRef.current = false;
      wonRef.current = false;
      winAnimStartRef.current = null;
      resetScheduledRef.current = false;
      particlesRef.current = [];
      activeConfigRef.current = cfg;

      setSimStarted(false);
      setUnitedCount(1);
      setStrokeCount(0);
      setRetryNotice(false);
      setShowVictory(false);

      if (showInitialHint) {
        hintUntilRef.current = performance.now() + 7000;
        setHintActive(true);
      } else {
        hintUntilRef.current = 0;
        setHintActive(false);
      }
    },
    [clearTimers, spawnSnowBurst]
  );

  const startLevel = useCallback(
    (nextLevel: number, shouldSpeak = true) => {
      const cfg =
        NIEVE_LEVELS.find((l) => l.level === nextLevel) ?? NIEVE_LEVELS[0];
      setLevel(cfg.level);
      // En los 5 primeros niveles mostramos la guía punteada automática para que aprenda jugando
      buildWorld(cfg, cfg.level <= 5);
      if (shouldSpeak) {
        const t = window.setTimeout(() => {
          speak(
            cfg.level <= 5
              ? `Nivel ${cfg.level}. ${cfg.hintText}.`
              : `Nivel ${cfg.level}: ${cfg.title}. ${cfg.objective}.`
          );
        }, 260);
        timersRef.current.push(t);
      }
    },
    [buildWorld]
  );

  useEffect(() => {
    const suggested = getSuggestedLevel("nieve", NIEVE_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      clearTimers();
      stopSpeaking();
    };
  }, [startLevel, clearTimers]);

  const handleShowHint = () => {
    playSparkle();
    hintUntilRef.current = performance.now() + 5000;
    setHintActive(true);
    speak(currentConfig.hintText);
  };

  const handleUndoStroke = () => {
    const world = worldRef.current;
    if (!world || world.drawn.length === 0 || wonRef.current) return;
    playTap();
    world.drawn.pop();
    setStrokeCount(world.drawn.length);
  };

  const handleStartPhysics = () => {
    if (wonRef.current) return;
    playTap();
    simRunningRef.current = true;
    setSimStarted(true);
  };

  const handleReset = useCallback(() => {
    playTap();
    buildWorld(activeConfigRef.current, false);
  }, [buildWorld]);

  const toWorldPoint = (event: React.PointerEvent<HTMLCanvasElement>): Vec2 => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const vp = viewportRef.current;
    const lx = event.clientX - rect.left;
    const ly = event.clientY - rect.top;
    return {
      x: Math.max(12, Math.min(NIEVE_WORLD_W - 12, (lx - vp.offsetX) / vp.scale)),
      y: Math.max(12, Math.min(NIEVE_WORLD_H - 12, (ly - vp.offsetY) / vp.scale)),
    };
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (wonRef.current || resetScheduledRef.current) return;
    event.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas || activePointerIdRef.current !== null) return;

    canvas.setPointerCapture(event.pointerId);
    activePointerIdRef.current = event.pointerId;
    currentStrokeRef.current = [toWorldPoint(event)];
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== event.pointerId) return;
    event.preventDefault();
    const pt = toWorldPoint(event);
    const pts = currentStrokeRef.current;
    const last = pts[pts.length - 1];
    if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 8) {
      pts.push(pt);
    }
  };

  const finishDrawingStroke = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== event.pointerId) return;
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
    activePointerIdRef.current = null;

    const rawPoints = currentStrokeRef.current;
    currentStrokeRef.current = [];
    const world = worldRef.current;
    if (!world || rawPoints.length === 0 || wonRef.current) return;

    // Si Dani toca directamente encima de una bola de nieve (toque corto), le da un empujoncito alegre
    const firstPt = rawPoints[0];
    const lastPt = rawPoints[rawPoints.length - 1];
    const isShortTap =
      rawPoints.length <= 4 &&
      Math.hypot(lastPt.x - firstPt.x, lastPt.y - firstPt.y) < 26;

    if (isShortTap) {
      const tappedBall = world.snowballs.find(
        (sb) => Math.hypot(firstPt.x - sb.x, firstPt.y - sb.y) <= sb.radius + 18
      );
      if (tappedBall) {
        if (!simRunningRef.current) {
          simRunningRef.current = true;
          setSimStarted(true);
        }
        nudgeSnowballTowardPartner(world, tappedBall.index);
        playPop();
        spawnSnowBurst(tappedBall.x, tappedBall.y, 10, [
          "#FFFFFF",
          "#BAE6FD",
          "#FDE047",
        ]);
        return;
      }
    }

    const shape = createDrawnBody(rawPoints, world.snowballs, world.platforms);
    if (shape) {
      if (world.drawn.length >= MAX_DRAWN_SHAPES) {
        world.drawn.shift();
      }
      world.drawn.push(shape);
      setStrokeCount(world.drawn.length);
      playIceDraw();

      const midPt = rawPoints[Math.floor(rawPoints.length / 2)];
      spawnSnowBurst(midPt.x, midPt.y, 7, ["#E0F2FE", "#7DD3FC", "#FFFFFF"]);
    }

    // Despertar la gravedad automáticamente al terminar el primer dibujo
    if (!simRunningRef.current) {
      simRunningRef.current = true;
      setSimStarted(true);
    }
  };

  // Main 60fps simulation & winter canvas renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const updateCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      const scale = Math.min(
        rect.width / NIEVE_WORLD_W,
        rect.height / NIEVE_WORLD_H
      );
      viewportRef.current = {
        scale,
        offsetX: (rect.width - NIEVE_WORLD_W * scale) / 2,
        offsetY: (rect.height - NIEVE_WORLD_H * scale) / 2,
        width: rect.width,
        height: rect.height,
      };
    };

    updateCanvasSize();
    const resizeObserver = new ResizeObserver(updateCanvasSize);
    resizeObserver.observe(container);

    const findRoot = (i: number): number => {
      const parent = ufParentRef.current;
      let cur = i;
      while (parent[cur] !== cur) {
        parent[cur] = parent[parent[cur]];
        cur = parent[cur];
      }
      return cur;
    };

    const unionNodes = (a: number, b: number): boolean => {
      const ra = findRoot(a);
      const rb = findRoot(b);
      if (ra === rb) return false;
      ufParentRef.current[ra] = rb;
      return true;
    };

    const renderSnowball = (
      ctx: CanvasRenderingContext2D,
      sb: SnowballBody,
      nowSec: number,
      overridePos?: Vec2,
      overrideAngle?: number
    ) => {
      const x = overridePos ? overridePos.x : sb.x;
      const idleBob = !simRunningRef.current
        ? Math.sin(nowSec * 3.1 + sb.index * 1.4) * 2.2
        : 0;
      const y = (overridePos ? overridePos.y : sb.y) + idleBob;
      const angle = overrideAngle !== undefined ? overrideAngle : sb.angle;
      const r = sb.radius;

      ctx.save();
      ctx.translate(x, y);

      // Sombra suave de contacto
      ctx.fillStyle = "rgba(15, 23, 42, 0.12)";
      ctx.beginPath();
      ctx.ellipse(2, r * 0.92, r * 0.72, r * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Esfera de nieve con degradado luminoso
      const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.15, 0, 0, r);
      grad.addColorStop(0, "#FFFFFF");
      grad.addColorStop(0.7, "#F0F9FF");
      grad.addColorStop(1, "#BAE6FD");

      ctx.fillStyle = grad;
      ctx.strokeStyle = "#7DD3FC";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Brillo superior
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.beginPath();
      ctx.ellipse(-r * 0.34, -r * 0.36, r * 0.26, r * 0.15, -0.5, 0, Math.PI * 2);
      ctx.fill();

      if (sb.role === "base") {
        ctx.rotate(angle);
        ctx.fillStyle = "#E0F2FE";
        ctx.beginPath();
        ctx.arc(r * 0.35, r * 0.2, r * 0.14, 0, Math.PI * 2);
        ctx.arc(-r * 0.28, r * 0.32, r * 0.11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#334155";
        ctx.beginPath();
        ctx.arc(0, -r * 0.22, 3.6, 0, Math.PI * 2);
        ctx.arc(0, r * 0.18, 3.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (sb.role === "body") {
        ctx.rotate(angle * 0.45);
        // Bufanda roja y amarilla
        ctx.fillStyle = "#EF4444";
        drawRoundedRectPath(ctx, -r * 0.78, -r * 0.72, r * 1.56, r * 0.36, 7);
        ctx.fill();
        ctx.fillStyle = "#FACC15";
        drawRoundedRectPath(ctx, -r * 0.65, -r * 0.6, r * 1.3, r * 0.1, 3);
        ctx.fill();
        // Dos botones de carbón
        ctx.fillStyle = "#1E293B";
        ctx.beginPath();
        ctx.arc(0, -r * 0.08, 4, 0, Math.PI * 2);
        ctx.arc(0, r * 0.34, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Cabeza con ojos parpadeantes, nariz zanahoria y gorrito invernal
        ctx.rotate(Math.sin(angle) * 0.35);

        ctx.fillStyle = "#EF4444";
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-r * 0.72, -r * 0.62);
        ctx.quadraticCurveTo(0, -r * 1.6, r * 0.72, -r * 0.62);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#FFFFFF";
        drawRoundedRectPath(ctx, -r * 0.82, -r * 0.75, r * 1.64, r * 0.28, 6);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, -r * 1.24, r * 0.24, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(251, 113, 133, 0.45)";
        ctx.beginPath();
        ctx.arc(-r * 0.44, r * 0.14, r * 0.17, 0, Math.PI * 2);
        ctx.arc(r * 0.44, r * 0.14, r * 0.17, 0, Math.PI * 2);
        ctx.fill();

        const blinking = Math.sin(nowSec * 1.7 + sb.index) > 0.96;
        ctx.fillStyle = "#0F172A";
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 2.5;
        if (blinking) {
          ctx.beginPath();
          ctx.moveTo(-r * 0.42, -r * 0.12);
          ctx.lineTo(-r * 0.18, -r * 0.12);
          ctx.moveTo(r * 0.18, -r * 0.12);
          ctx.lineTo(r * 0.42, -r * 0.12);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(-r * 0.3, -r * 0.14, 3.6, 0, Math.PI * 2);
          ctx.arc(r * 0.3, -r * 0.14, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.arc(-r * 0.33, -r * 0.19, 1.3, 0, Math.PI * 2);
          ctx.arc(r * 0.27, -r * 0.19, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Nariz zanahoria
        ctx.fillStyle = "#F97316";
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.02);
        ctx.lineTo(r * 0.62, r * 0.12);
        ctx.lineTo(0, r * 0.22);
        ctx.closePath();
        ctx.fill();

        // Sonrisa feliz
        ctx.strokeStyle = "#1E293B";
        ctx.lineWidth = 2.3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, r * 0.18, r * 0.32, 0.25 * Math.PI, 0.75 * Math.PI);
        ctx.stroke();
      }

      ctx.restore();
    };

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dtMs = Math.min(32, now - lastTime);
      lastTime = now;
      const dtSec = dtMs / 1000;
      const nowSec = now / 1000;

      if (hintUntilRef.current > 0 && now > hintUntilRef.current) {
        hintUntilRef.current = 0;
        setHintActive(false);
      }

      const world = worldRef.current;

      if (world && simRunningRef.current && !wonRef.current) {
        stepPhysicsWorld(world, dtSec);

        // Comprobar unión magnética entre bolas de nieve
        const balls = world.snowballs;
        for (let i = 0; i < balls.length; i++) {
          for (let j = i + 1; j < balls.length; j++) {
            const a = balls[i];
            const b = balls[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist <= a.radius + b.radius + 9) {
              const pairKey = `${i}-${j}`;
              if (!unitedPairsRef.current.has(pairKey)) {
                unitedPairsRef.current.add(pairKey);
                const newlyMerged = unionNodes(i, j);
                world.bonds.push({
                  a: i,
                  b: j,
                  restLength: a.radius + b.radius - 2,
                });

                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2;
                spawnSnowBurst(mx, my, 18, [
                  "#FFFFFF",
                  "#FDE047",
                  "#38BDF8",
                  "#F472B6",
                ]);

                if (newlyMerged) {
                  playSnowMerge();
                  const counts = new Map<number, number>();
                  let maxGroup = 1;
                  for (let k = 0; k < balls.length; k++) {
                    const root = findRoot(k);
                    const nextC = (counts.get(root) ?? 0) + 1;
                    counts.set(root, nextC);
                    if (nextC > maxGroup) maxGroup = nextC;
                  }
                  setUnitedCount(maxGroup);

                  if (maxGroup >= balls.length && !wonRef.current) {
                    wonRef.current = true;
                    winAnimStartRef.current = now;

                    let avgX = 0;
                    let maxY = 0;
                    for (const sb of balls) {
                      avgX += sb.x;
                      if (sb.y + sb.radius > maxY) {
                        maxY = sb.y + sb.radius;
                      }
                    }
                    winCenterRef.current = {
                      x: Math.max(120, Math.min(NIEVE_WORLD_W - 120, avgX / balls.length)),
                      y: Math.max(240, Math.min(NIEVE_WORLD_H - 40, maxY)),
                    };

                    const cfg = activeConfigRef.current;
                    completeLevel("nieve", cfg.level, cfg.starsReward, "snowmenBuilt");

                    const vp = viewportRef.current;
                    const rect = canvas.getBoundingClientRect();
                    const screenX =
                      (rect.left + vp.offsetX + winCenterRef.current.x * vp.scale) /
                      window.innerWidth;
                    const screenY =
                      (rect.top + vp.offsetY + (winCenterRef.current.y - 60) * vp.scale) /
                      window.innerHeight;
                    burstConfettiAt(
                      Math.max(0.15, Math.min(0.85, screenX)),
                      Math.max(0.2, Math.min(0.8, screenY))
                    );

                    const winTimer = window.setTimeout(() => {
                      playVictory();
                      celebrateBig();
                      speakDaniLevelWin(
                        cfg.level,
                        "¡Muñeco de nieve completado!",
                        NIEVE_LEVELS.length
                      );
                      setShowVictory(true);
                    }, 780);
                    timersRef.current.push(winTimer);
                  }
                }
              }
            }
          }
        }

        // Auto-reinicio amable si alguna bola cae fuera de pantalla
        if (!wonRef.current && !resetScheduledRef.current) {
          const fellOut = balls.some(
            (sb) =>
              sb.y > NIEVE_WORLD_H + 85 ||
              sb.x < -110 ||
              sb.x > NIEVE_WORLD_W + 110
          );
          if (fellOut) {
            resetScheduledRef.current = true;
            setRetryNotice(true);
            playGentleTryAgain();
            const retryTimer = window.setTimeout(() => {
              buildWorld(activeConfigRef.current, false);
            }, 850);
            timersRef.current.push(retryTimer);
          }
        }
      }

      // Animación de pulso en camas elásticas
      if (world) {
        for (const plat of world.platforms) {
          if (plat.bouncePulse > 0) {
            plat.bouncePulse = Math.max(0, plat.bouncePulse - dtSec * 3.8);
          }
        }
      }

      // Partículas
      const aliveParticles: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += dtSec;
        if (p.life < p.maxLife) {
          p.x += p.vx * dtSec;
          p.y += p.vy * dtSec;
          p.vy += 260 * dtSec;
          aliveParticles.push(p);
        }
      }
      particlesRef.current = aliveParticles;

      // Nieve ambiental
      for (const flake of bgSnowRef.current) {
        flake.y += flake.speedY * dtSec;
        flake.x += Math.sin(nowSec * 1.1 + flake.phase) * flake.drift * dtSec;
        if (flake.y > NIEVE_WORLD_H + 10) {
          flake.y = -10;
          flake.x = (flake.x + NIEVE_WORLD_W) % NIEVE_WORLD_W;
        }
      }

      // === RENDER CANVAS ===
      const ctx = canvas.getContext("2d");
      if (ctx && world) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const vp = viewportRef.current;

        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // Cielo invernal
        const sky = ctx.createLinearGradient(0, 0, 0, vp.height);
        sky.addColorStop(0, "#BAE6FD");
        sky.addColorStop(0.55, "#E0F2FE");
        sky.addColorStop(1, "#F8FAFC");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, vp.width, vp.height);

        ctx.translate(vp.offsetX, vp.offsetY);
        ctx.scale(vp.scale, vp.scale);

        // Montañas nevadas suaves de fondo extendidas hasta el borde inferior del lienzo
        const bottomWorldY = (vp.height - vp.offsetY) / vp.scale + 40;
        ctx.fillStyle = "rgba(186, 230, 253, 0.55)";
        ctx.beginPath();
        ctx.moveTo(-80, bottomWorldY);
        ctx.lineTo(140, 380);
        ctx.lineTo(350, bottomWorldY);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "rgba(191, 219, 254, 0.45)";
        ctx.beginPath();
        ctx.moveTo(200, bottomWorldY);
        ctx.lineTo(520, 320);
        ctx.lineTo(840, bottomWorldY);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "rgba(186, 230, 253, 0.55)";
        ctx.beginPath();
        ctx.moveTo(640, bottomWorldY);
        ctx.lineTo(880, 365);
        ctx.lineTo(1100, bottomWorldY);
        ctx.closePath();
        ctx.fill();

        // Copitos de nieve flotando
        ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
        for (const flake of bgSnowRef.current) {
          ctx.beginPath();
          ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Pista visual animada
        if (hintUntilRef.current > now && !wonRef.current) {
          const hints = activeConfigRef.current.hintStrokes;
          for (const stroke of hints) {
            if (stroke.length < 2) continue;
            ctx.save();
            ctx.strokeStyle = "rgba(245, 158, 11, 0.85)";
            ctx.lineWidth = 10;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.setLineDash([16, 14]);
            ctx.lineDashOffset = -nowSec * 36;
            ctx.beginPath();
            ctx.moveTo(stroke[0].x, stroke[0].y);
            for (let i = 1; i < stroke.length; i++) {
              ctx.lineTo(stroke[i].x, stroke[i].y);
            }
            ctx.stroke();
            ctx.setLineDash([]);

            const progress = (nowSec * 0.55) % 1;
            const segIdx = Math.min(
              stroke.length - 2,
              Math.floor(progress * (stroke.length - 1))
            );
            const localT = progress * (stroke.length - 1) - segIdx;
            const gx =
              stroke[segIdx].x +
              (stroke[segIdx + 1].x - stroke[segIdx].x) * localT;
            const gy =
              stroke[segIdx].y +
              (stroke[segIdx + 1].y - stroke[segIdx].y) * localT;

            ctx.fillStyle = "#FEF08A";
            ctx.strokeStyle = "#F59E0B";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(gx, gy, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.font = "20px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("✏️", gx + 14, gy - 16);
            ctx.restore();
          }
        }

        // Plataformas estáticas
        for (const plat of world.platforms) {
          const { spec, bouncePulse } = plat;
          ctx.save();
          ctx.translate(plat.x, plat.y);
          ctx.rotate(plat.angle);

          const scaleY =
            bouncePulse > 0 ? 1 + Math.sin(bouncePulse * Math.PI) * 0.25 : 1;
          ctx.scale(1, scaleY);

          const hw = plat.hw;
          const hh = plat.hh;

          if (spec.kind === "bouncy") {
            ctx.fillStyle = "#EC4899";
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 3.5;
            drawRoundedRectPath(ctx, -hw, -hh, spec.w, spec.h, 12);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#FDE047";
            const stripeCount = Math.max(3, Math.floor(spec.w / 32));
            for (let i = 0; i < stripeCount; i++) {
              const sx =
                -hw + 14 + (i * (spec.w - 28)) / Math.max(1, stripeCount - 1);
              drawRoundedRectPath(ctx, sx - 5, -hh + 4, 10, spec.h - 8, 4);
              ctx.fill();
            }
          } else if (spec.kind === "ice") {
            const iceGrad = ctx.createLinearGradient(0, -hh, 0, hh);
            iceGrad.addColorStop(0, "#E0F2FE");
            iceGrad.addColorStop(0.45, "#7DD3FC");
            iceGrad.addColorStop(1, "#0284C7");
            ctx.fillStyle = iceGrad;
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 3;
            drawRoundedRectPath(ctx, -hw, -hh, spec.w, spec.h, 10);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
            drawRoundedRectPath(
              ctx,
              -hw + 8,
              -hh + 3,
              spec.w - 16,
              Math.max(4, spec.h * 0.25),
              4
            );
            ctx.fill();
          } else if (spec.kind === "wood") {
            const woodGrad = ctx.createLinearGradient(0, -hh, 0, hh);
            woodGrad.addColorStop(0, "#D97706");
            woodGrad.addColorStop(1, "#92400E");
            ctx.fillStyle = woodGrad;
            ctx.strokeStyle = "#FEF3C7";
            ctx.lineWidth = 2.5;
            drawRoundedRectPath(ctx, -hw, -hh, spec.w, spec.h, 9);
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.fillStyle = "#64748B";
            drawRoundedRectPath(ctx, -hw, -hh, spec.w, spec.h, 11);
            ctx.fill();

            ctx.fillStyle = "#FFFFFF";
            drawRoundedRectPath(
              ctx,
              -hw - 2,
              -hh - 2,
              spec.w + 4,
              Math.max(12, spec.h * 0.56),
              10
            );
            ctx.fill();

            ctx.strokeStyle = "#BAE6FD";
            ctx.lineWidth = 2;
            drawRoundedRectPath(ctx, -hw, -hh, spec.w, spec.h, 11);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Balancines giratorios
        for (const ss of world.seesaws) {
          ctx.save();
          ctx.fillStyle = "#64748B";
          ctx.beginPath();
          ctx.moveTo(ss.x, ss.y);
          ctx.lineTo(ss.x - 18, ss.y + 34);
          ctx.lineTo(ss.x + 18, ss.y + 34);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          ctx.save();
          ctx.translate(ss.x, ss.y);
          ctx.rotate(ss.angle);
          const grad = ctx.createLinearGradient(0, -ss.hh, 0, ss.hh);
          grad.addColorStop(0, "#F59E0B");
          grad.addColorStop(1, "#B45309");
          ctx.fillStyle = grad;
          ctx.strokeStyle = "#FEF3C7";
          ctx.lineWidth = 3;
          drawRoundedRectPath(ctx, -ss.hw, -ss.hh, ss.hw * 2, ss.hh * 2, 10);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#E2E8F0";
          ctx.strokeStyle = "#475569";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Líneas y bloques de hielo dibujados por Dani
        for (const shape of world.drawn) {
          ctx.save();
          ctx.translate(shape.x, shape.y);
          ctx.rotate(shape.angle);

          if (shape.kind === "boulder") {
            const g = ctx.createRadialGradient(-6, -6, 3, 0, 0, shape.radius);
            g.addColorStop(0, "#FFFFFF");
            g.addColorStop(0.55, "#38BDF8");
            g.addColorStop(1, "#0369A1");
            ctx.fillStyle = g;
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, shape.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (shape.localPoints.length >= 2) {
            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            ctx.strokeStyle = "#0284C7";
            ctx.lineWidth = STROKE_THICKNESS + 4;
            ctx.beginPath();
            ctx.moveTo(shape.localPoints[0].x, shape.localPoints[0].y);
            for (let i = 1; i < shape.localPoints.length; i++) {
              ctx.lineTo(shape.localPoints[i].x, shape.localPoints[i].y);
            }
            ctx.stroke();

            ctx.strokeStyle = "#38BDF8";
            ctx.lineWidth = STROKE_THICKNESS - 1;
            ctx.stroke();

            ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
            ctx.lineWidth = 4;
            ctx.stroke();
          }
          ctx.restore();
        }

        // Trazo actual mientras se dibuja
        if (currentStrokeRef.current.length >= 1) {
          const pts = currentStrokeRef.current;
          ctx.save();
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          if (pts.length === 1) {
            ctx.fillStyle = "rgba(56, 189, 248, 0.65)";
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(pts[0].x, pts[0].y, 18, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.strokeStyle = "rgba(2, 132, 199, 0.5)";
            ctx.lineWidth = STROKE_THICKNESS + 4;
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y);
            for (let i = 1; i < pts.length; i++) {
              ctx.lineTo(pts[i].x, pts[i].y);
            }
            ctx.stroke();

            ctx.strokeStyle = "rgba(224, 242, 254, 0.95)";
            ctx.lineWidth = STROKE_THICKNESS - 4;
            ctx.stroke();
          }
          ctx.restore();
        }

        // Bolas de nieve (o muñeco ensamblado celebrando)
        if (wonRef.current && winAnimStartRef.current !== null) {
          const t = Math.min(1, (now - winAnimStartRef.current) / 420);
          const ease = 1 - Math.pow(1 - t, 3);
          const ordered = [...world.snowballs].sort((a, b) => {
            const rank: Record<SnowballRole, number> = { base: 0, body: 1, head: 2 };
            return rank[a.role] - rank[b.role];
          });

          const bounce = Math.abs(Math.sin(nowSec * 9)) * 10 * ease;
          let stackY = winCenterRef.current.y - bounce;
          for (const sb of ordered) {
            const targetY = stackY - sb.radius;
            const targetX = winCenterRef.current.x;
            const drawX = sb.x + (targetX - sb.x) * ease;
            const drawY = sb.y + (targetY - sb.y) * ease;

            if (
              (ordered.length === 3 && sb.role === "body") ||
              (ordered.length === 2 && sb.role === "base")
            ) {
              const wave = Math.sin(nowSec * 12) * 0.28;
              ctx.save();
              ctx.strokeStyle = "#78350F";
              ctx.lineWidth = 6;
              ctx.lineCap = "round";
              ctx.beginPath();
              ctx.moveTo(drawX - sb.radius * 0.85, drawY - 4);
              ctx.lineTo(drawX - sb.radius * 1.9, drawY - 26 + wave * 34);
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(drawX + sb.radius * 0.85, drawY - 4);
              ctx.lineTo(drawX + sb.radius * 1.9, drawY - 26 - wave * 34);
              ctx.stroke();
              ctx.restore();
            }

            renderSnowball(ctx, sb, nowSec, { x: drawX, y: drawY }, 0);
            stackY -= sb.radius * 1.72;
          }
        } else {
          for (const sb of world.snowballs) {
            renderSnowball(ctx, sb, nowSec);
          }
        }

        // Partículas
        for (const p of particlesRef.current) {
          const alpha = Math.max(0, 1 - p.life / p.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [buildWorld, spawnSnowBurst]);

  const totalBalls = currentConfig.snowballs.length;

  return (
    <main className="safe-screen flex flex-col gap-2 sm:gap-2.5 overflow-hidden bg-gradient-to-br from-sky-200 via-cyan-100 to-indigo-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="nieve"
            levels={NIEVE_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
        rightExtra={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShowHint}
              aria-label="Ver pista"
              className={`w-[62px] h-[62px] sm:w-[66px] sm:h-[66px] rounded-3xl border-4 border-white border-b-[6px] shadow-lg flex items-center justify-center active:translate-y-1 transition-all ${
                hintActive
                  ? "bg-gradient-to-b from-yellow-300 to-amber-400 border-b-amber-600 text-amber-950 ring-4 ring-yellow-200 scale-105"
                  : "bg-gradient-to-b from-amber-300 to-yellow-400 border-b-amber-600 text-amber-950"
              }`}
            >
              <Lightbulb className="w-8 h-8" strokeWidth={2.7} />
            </button>

            <button
              type="button"
              onClick={handleUndoStroke}
              disabled={strokeCount === 0}
              aria-label="Deshacer último trazo"
              className={`w-[62px] h-[62px] sm:w-[66px] sm:h-[66px] rounded-3xl border-4 border-white border-b-[6px] shadow-lg flex items-center justify-center transition-all ${
                strokeCount > 0
                  ? "bg-gradient-to-b from-sky-400 to-blue-500 border-b-blue-700 text-white active:translate-y-1"
                  : "bg-slate-200 border-b-slate-300 text-slate-400 opacity-65"
              }`}
            >
              <Undo2 className="w-8 h-8" strokeWidth={2.8} />
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reiniciar nivel"
              className="w-[62px] h-[62px] sm:w-[66px] sm:h-[66px] rounded-3xl bg-gradient-to-b from-orange-400 to-rose-500 border-4 border-white border-b-[6px] border-b-rose-700 shadow-lg flex items-center justify-center text-white active:translate-y-1 transition-transform"
            >
              <RotateCcw className="w-8 h-8" strokeWidth={2.8} />
            </button>
          </div>
        }
      />

      {/* Barra visual del reto: consigna + progreso de bolas unidas */}
      <div className="shrink-0 flex items-center justify-center gap-2.5 sm:gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playTap();
            speak(`Nivel ${currentConfig.level}: ${currentConfig.hintText}.`);
          }}
          className="px-4 py-1.5 rounded-full bg-white/95 border-3 border-white shadow-md flex items-center gap-2.5 active:scale-95 transition-transform"
        >
          <span className="text-2xl leading-none">{currentConfig.emoji}</span>
          <span className="text-base sm:text-xl font-black text-slate-700">
            {currentConfig.objective}
          </span>
          <Volume2 className="w-5 h-5 text-sky-500" strokeWidth={2.7} />
        </button>

        {/* Indicador de bolas de nieve unidas */}
        <div className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/85 border-2 border-white shadow-sm">
          {Array.from({ length: totalBalls }).map((_, i) => (
            <span
              key={i}
              className={`text-xl sm:text-2xl transition-transform ${
                i < unitedCount ? "scale-110" : "opacity-35 grayscale"
              }`}
            >
              ⛄
            </span>
          ))}
        </div>

        {/* Botón opcional Soltar */}
        {!simStarted && (
          <button
            type="button"
            onClick={handleStartPhysics}
            aria-label="Soltar bolas de nieve"
            className="px-4 py-1.5 rounded-full bg-gradient-to-b from-emerald-400 to-green-500 border-3 border-white border-b-4 border-b-green-700 text-white text-base sm:text-lg font-black shadow-md flex items-center gap-1.5 active:translate-y-0.5 transition-transform"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>¡Soltar!</span>
          </button>
        )}
      </div>

      {/* Lienzo interactivo de física invernal */}
      <section
        ref={containerRef}
        className="relative flex-1 min-h-0 w-full max-w-6xl mx-auto rounded-[2.25rem] bg-sky-100 border-[6px] border-white shadow-2xl overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrawingStroke}
          onPointerCancel={finishDrawingStroke}
          className="block w-full h-full touch-none cursor-crosshair"
        />

        {!simStarted && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-5 py-2 rounded-full bg-white/90 border-2 border-sky-200 shadow-lg flex items-center gap-2 animate-pulse-soft">
            <span className="text-2xl">✏️</span>
            <span className="text-sm sm:text-lg font-black text-sky-700 whitespace-nowrap">
              ¡Dibuja hielo para juntar el muñeco!
            </span>
          </div>
        )}

        {retryNotice && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-sky-900/15">
            <div className="px-7 py-3.5 rounded-full bg-white/95 border-4 border-sky-300 shadow-xl text-2xl sm:text-3xl font-black text-sky-700 animate-star-pop">
              ❄️ ¡Otra vez!
            </div>
          </div>
        )}
      </section>

      <CelebrationOverlay
        visible={showVictory}
        starsEarned={currentConfig.starsReward}
        emoji={currentConfig.emoji}
        level={currentConfig.level}
        totalLevels={NIEVE_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < NIEVE_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
