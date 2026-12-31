"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Lightbulb, Play, RotateCcw, Undo2, Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import {
  TOBOGAN_LEVELS,
  TOBOGAN_WORLD_H,
  TOBOGAN_WORLD_W,
  type ToboganLevelConfig,
} from "@/lib/toboganLevels";
import {
  createDrawnBody,
  createPhysicsWorld,
  nudgeBallTowardTarget,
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
  playXylophoneNote,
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

interface BgSparkle {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface ViewportTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
}

const MAX_DRAWN_SHAPES = 10;

function createBgSparkles(): BgSparkle[] {
  return Array.from({ length: 34 }, (_, i) => ({
    x: ((i * 89) % TOBOGAN_WORLD_W) + 15,
    y: ((i * 53) % (TOBOGAN_WORLD_H * 0.65)) + 16,
    r: 1.8 + (i % 4) * 1.1,
    phase: i * 0.8,
    speed: 1.5 + (i % 4) * 0.5,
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

export default function ToboganGamePage() {
  const [level, setLevel] = useState(1);
  const [simStarted, setSimStarted] = useState(false);
  const [scoredCount, setScoredCount] = useState(0);
  const [collectedStarsCount, setCollectedStarsCount] = useState(0);
  const [strokeCount, setStrokeCount] = useState(0);
  const [hintActive, setHintActive] = useState(false);
  const [retryNotice, setRetryNotice] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const [earnedStars, setEarnedStars] = useState(2);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<ViewportTransform>({
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    width: TOBOGAN_WORLD_W,
    height: TOBOGAN_WORLD_H,
  });

  const worldRef = useRef<PhysicsWorld | null>(null);
  const scoredIndicesRef = useRef<Set<number>>(new Set());
  const collectedStarIndicesRef = useRef<Set<number>>(new Set());
  const activePointerIdRef = useRef<number | null>(null);
  const currentStrokeRef = useRef<Vec2[]>([]);
  const simRunningRef = useRef(false);
  const wonRef = useRef(false);
  const winAnimStartRef = useRef<number | null>(null);
  const resetScheduledRef = useRef(false);
  const particlesRef = useRef<Particle[]>([]);
  const bgSparklesRef = useRef<BgSparkle[]>(createBgSparkles());
  const hintUntilRef = useRef<number>(0);
  const activeConfigRef = useRef<ToboganLevelConfig>(TOBOGAN_LEVELS[0]);
  const timersRef = useRef<number[]>([]);

  const currentConfig =
    TOBOGAN_LEVELS.find((l) => l.level === level) ?? TOBOGAN_LEVELS[0];

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const spawnBurst = useCallback(
    (x: number, y: number, count: number, colors: string[]) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 60 + Math.random() * 155;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 45,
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
    (cfg: ToboganLevelConfig, showInitialHint: boolean) => {
      clearTimers();

      const world = createPhysicsWorld(
        cfg.balls.map((b, i) => ({
          role: i === 0 ? "head" : "body",
          x: b.x,
          y: b.y,
          radius: b.radius,
        })),
        cfg.platforms,
        cfg.seesaws
      );
      world.enableSnowballMagnet = false;
      world.windZones = cfg.windZones ? cfg.windZones.map((w) => ({ ...w })) : [];
      world.onBouncyHit = (sb) => {
        playSnowBounce();
        spawnBurst(sb.x, sb.y + sb.radius * 0.6, 12, [
          "#F472B6",
          "#FDE047",
          "#38BDF8",
          "#FFFFFF",
        ]);
      };

      worldRef.current = world;
      scoredIndicesRef.current = new Set();
      collectedStarIndicesRef.current = new Set();
      currentStrokeRef.current = [];
      activePointerIdRef.current = null;
      simRunningRef.current = false;
      wonRef.current = false;
      winAnimStartRef.current = null;
      resetScheduledRef.current = false;
      particlesRef.current = [];
      activeConfigRef.current = cfg;

      setSimStarted(false);
      setScoredCount(0);
      setCollectedStarsCount(0);
      setStrokeCount(0);
      setRetryNotice(false);
      setShowVictory(false);
      setEarnedStars(cfg.starsReward);

      if (showInitialHint) {
        hintUntilRef.current = performance.now() + 7000;
        setHintActive(true);
      } else {
        hintUntilRef.current = 0;
        setHintActive(false);
      }
    },
    [clearTimers, spawnBurst]
  );

  const startLevel = useCallback(
    (nextLevel: number, shouldSpeak = true) => {
      const cfg =
        TOBOGAN_LEVELS.find((l) => l.level === nextLevel) ?? TOBOGAN_LEVELS[0];
      setLevel(cfg.level);
      buildWorld(cfg, cfg.level <= 5);
      if (shouldSpeak) {
        const t = window.setTimeout(() => {
          speak(
            cfg.level <= 5
              ? `Nivel ${cfg.level}. ${cfg.hintText}.`
              : `Nivel ${cfg.level}: ${cfg.title}. ${cfg.hintText}.`
          );
        }, 260);
        timersRef.current.push(t);
      }
    },
    [buildWorld]
  );

  useEffect(() => {
    const suggested = getSuggestedLevel("tobogan", TOBOGAN_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      clearTimers();
      stopSpeaking();
    };
  }, [startLevel, clearTimers]);

  const handleShowHint = () => {
    playSparkle();
    hintUntilRef.current = performance.now() + 5500;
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
      x: Math.max(12, Math.min(TOBOGAN_WORLD_W - 12, (lx - vp.offsetX) / vp.scale)),
      y: Math.max(12, Math.min(TOBOGAN_WORLD_H - 12, (ly - vp.offsetY) / vp.scale)),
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

    const cfg = activeConfigRef.current;
    const firstPt = rawPoints[0];
    const lastPt = rawPoints[rawPoints.length - 1];
    const isShortTap =
      rawPoints.length <= 4 &&
      Math.hypot(lastPt.x - firstPt.x, lastPt.y - firstPt.y) < 26;

    // Toque corto directamente sobre una pelota -> empujoncito hacia la meta
    if (isShortTap) {
      for (let i = 0; i < world.snowballs.length; i++) {
        if (scoredIndicesRef.current.has(i)) continue;
        const sb = world.snowballs[i];
        if (Math.hypot(firstPt.x - sb.x, firstPt.y - sb.y) <= sb.radius + 30) {
          nudgeBallTowardTarget(world, i, cfg.goal.x, cfg.goal.y);
          playPop();
          spawnBurst(sb.x, sb.y, 10, ["#FDE047", "#38BDF8", "#F472B6", "#FFFFFF"]);
          if (!simRunningRef.current) {
            simRunningRef.current = true;
            setSimStarted(true);
          }
          return;
        }
      }
    }

    const body = createDrawnBody(rawPoints, world.snowballs, world.platforms);
    if (!body) return;

    if (world.drawn.length >= MAX_DRAWN_SHAPES) {
      world.drawn.shift();
    }
    world.drawn.push(body);
    setStrokeCount(world.drawn.length);
    playIceDraw();

    spawnBurst(body.x, body.y, 8, [
      "#FB7185",
      "#FBBF24",
      "#34D399",
      "#38BDF8",
      "#C084FC",
    ]);

    if (!simRunningRef.current) {
      simRunningRef.current = true;
      setSimStarted(true);
    }
  };

  // Bucle principal de física + renderizado canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(300, Math.floor(rect.width));
      const h = Math.max(220, Math.floor(rect.height));

      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      const scale = Math.min(w / TOBOGAN_WORLD_W, h / TOBOGAN_WORLD_H);
      const offsetX = (w - TOBOGAN_WORLD_W * scale) / 2;
      const offsetY = (h - TOBOGAN_WORLD_H * scale) / 2;

      viewportRef.current = { scale, offsetX, offsetY, width: w, height: h };
    };

    resizeCanvas();
    const ro = new ResizeObserver(resizeCanvas);
    ro.observe(container);

    let animId = 0;
    let lastTime = performance.now();

    const triggerWin = (cfg: ToboganLevelConfig) => {
      if (wonRef.current) return;
      wonRef.current = true;
      winAnimStartRef.current = performance.now();

      const bonusStar =
        collectedStarIndicesRef.current.size >= cfg.collectStars.length ? 1 : 0;
      const totalEarned = cfg.starsReward + bonusStar;
      setEarnedStars(totalEarned);

      spawnBurst(cfg.goal.x, cfg.goal.y, 28, [
        "#FACC15",
        "#FB7185",
        "#34D399",
        "#38BDF8",
        "#C084FC",
        "#FFFFFF",
      ]);

      const vp = viewportRef.current;
      const rect = canvas.getBoundingClientRect();
      const screenX =
        (rect.left + vp.offsetX + cfg.goal.x * vp.scale) / window.innerWidth;
      const screenY =
        (rect.top + vp.offsetY + cfg.goal.y * vp.scale) / window.innerHeight;
      burstConfettiAt(
        Math.max(0.15, Math.min(0.85, screenX)),
        Math.max(0.15, Math.min(0.85, screenY))
      );

      completeLevel("tobogan", cfg.level, totalEarned, "toboganWins");

      const t1 = window.setTimeout(() => {
        playVictory();
        celebrateBig();
        speakDaniLevelWin(cfg.level, cfg.theme.winShout, TOBOGAN_LEVELS.length);
      }, 450);

      const t2 = window.setTimeout(() => {
        setShowVictory(true);
      }, 1050);

      timersRef.current.push(t1, t2);
    };

    const drawRainbowBridge = (pts: Vec2[], isPreview: boolean) => {
      if (pts.length < 2) return;
      const start = pts[0];
      const end = pts[pts.length - 1];
      const grad = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
      grad.addColorStop(0, "#FB7185");
      grad.addColorStop(0.25, "#FBBF24");
      grad.addColorStop(0.5, "#34D399");
      grad.addColorStop(0.75, "#38BDF8");
      grad.addColorStop(1, "#A855F7");

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Borde blanco brillante
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = isPreview ? "rgba(255,255,255,0.85)" : "#FFFFFF";
      ctx.lineWidth = STROKE_THICKNESS + 6;
      ctx.stroke();

      // Relleno arcoíris
      ctx.strokeStyle = grad;
      ctx.lineWidth = STROKE_THICKNESS;
      ctx.globalAlpha = isPreview ? 0.8 : 1;
      ctx.stroke();

      // Brillo superior
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
    };

    const drawHeroBall = (sb: SnowballBody, cfg: ToboganLevelConfig) => {
      ctx.save();
      ctx.translate(sb.x, sb.y);
      ctx.rotate(sb.angle);

      // Sombra suave y halo brillante
      ctx.beginPath();
      ctx.arc(0, 0, sb.radius + 3, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.fill();

      const grad = ctx.createRadialGradient(
        -sb.radius * 0.3,
        -sb.radius * 0.3,
        4,
        0,
        0,
        sb.radius
      );
      grad.addColorStop(0, "#FFFFFF");
      grad.addColorStop(1, cfg.theme.ballTint);

      ctx.beginPath();
      ctx.arc(0, 0, sb.radius, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = "#FFFFFF";
      ctx.stroke();

      // Emoji temático de la pelota / huevo / estrella
      ctx.font = `${Math.round(sb.radius * 1.48)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(cfg.theme.ballEmoji, 0, 2);

      ctx.restore();
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;

      const world = worldRef.current;
      const cfg = activeConfigRef.current;

      if (hintUntilRef.current > 0 && now > hintUntilRef.current) {
        hintUntilRef.current = 0;
        setHintActive(false);
      }

      // 1. Paso de física
      if (world && simRunningRef.current && !wonRef.current) {
        stepPhysicsWorld(world, dt);

        // Decaer pulso de trampolines
        for (const p of world.platforms) {
          if (p.bouncePulse > 0) p.bouncePulse = Math.max(0, p.bouncePulse - dt * 3.5);
        }

        // Imán suave hacia la meta + detección de llegada + estrellas recogibles
        for (let i = 0; i < world.snowballs.length; i++) {
          const sb = world.snowballs[i];
          if (scoredIndicesRef.current.has(i)) {
            // Mantener la bola ya anotada girando feliz dentro de la meta
            sb.x += (cfg.goal.x - sb.x) * Math.min(1, dt * 10);
            sb.y += (cfg.goal.y - sb.y) * Math.min(1, dt * 10);
            sb.vx = 0;
            sb.vy = 0;
            continue;
          }

          // Estrellitas coleccionables en el camino
          for (let sIdx = 0; sIdx < cfg.collectStars.length; sIdx++) {
            if (collectedStarIndicesRef.current.has(sIdx)) continue;
            const st = cfg.collectStars[sIdx];
            if (Math.hypot(sb.x - st.x, sb.y - st.y) <= sb.radius + 28) {
              collectedStarIndicesRef.current.add(sIdx);
              setCollectedStarsCount(collectedStarIndicesRef.current.size);
              const noteMap = [0, 2, 4, 7];
              playXylophoneNote(
                noteMap[(collectedStarIndicesRef.current.size - 1) % noteMap.length]
              );
              spawnBurst(st.x, st.y, 12, ["#FDE047", "#F59E0B", "#FFFFFF"]);
            }
          }

          // Imán suave de la meta cuando la pelota llega muy cerca
          const gdx = cfg.goal.x - sb.x;
          const gdy = cfg.goal.y - sb.y;
          const gDist = Math.hypot(gdx, gdy);
          const magnetDist = cfg.goal.radius + sb.radius + 68;
          if (gDist < magnetDist && gDist > 1) {
            const pull = (1 - gDist / magnetDist) * 460 * dt;
            sb.vx += (gdx / gDist) * pull;
            sb.vy += (gdy / gDist) * pull;
          }

          // ¡Meta alcanzada!
          if (gDist <= cfg.goal.radius + sb.radius * 0.52) {
            scoredIndicesRef.current.add(i);
            setScoredCount(scoredIndicesRef.current.size);
            playSnowMerge();
            spawnBurst(cfg.goal.x, cfg.goal.y, 18, [
              "#FDE047",
              "#34D399",
              "#38BDF8",
              "#FFFFFF",
            ]);

            if (scoredIndicesRef.current.size >= world.snowballs.length) {
              triggerWin(cfg);
              break;
            }
          }
        }

        // Comprobar si alguna bola cayó fuera de la pantalla
        if (!wonRef.current && !resetScheduledRef.current) {
          const out = world.snowballs.some(
            (sb, idx) =>
              !scoredIndicesRef.current.has(idx) &&
              (sb.y > TOBOGAN_WORLD_H + 95 ||
                sb.x < -120 ||
                sb.x > TOBOGAN_WORLD_W + 120)
          );
          if (out) {
            resetScheduledRef.current = true;
            setRetryNotice(true);
            playGentleTryAgain();
            speak("¡Ups, se escapó! ¡Inténtalo otra vez!");
            const t = window.setTimeout(() => {
              buildWorld(activeConfigRef.current, false);
            }, 1050);
            timersRef.current.push(t);
          }
        }
      }

      // Actualizar partículas
      const nextParticles: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += dt;
        if (p.life < p.maxLife) {
          p.vy += 320 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          nextParticles.push(p);
        }
      }
      particlesRef.current = nextParticles;

      // 2. Renderizado
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vp = viewportRef.current;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, vp.width, vp.height);

      // Cielo temático
      const skyGrad = ctx.createLinearGradient(0, 0, 0, vp.height);
      skyGrad.addColorStop(0, cfg.theme.skyTop);
      skyGrad.addColorStop(0.55, cfg.theme.skyMid);
      skyGrad.addColorStop(1, cfg.theme.skyBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, vp.width, vp.height);

      ctx.translate(vp.offsetX, vp.offsetY);
      ctx.scale(vp.scale, vp.scale);

      // Destellos / estrellitas de fondo
      for (const sp of bgSparklesRef.current) {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.002 * sp.speed + sp.phase));
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fillStyle = cfg.theme.isNight
          ? `rgba(254, 240, 138, ${alpha})`
          : `rgba(255, 255, 255, ${alpha * 0.8})`;
        ctx.fill();
      }

      // Colinas suaves de fondo
      ctx.beginPath();
      ctx.moveTo(-80, TOBOGAN_WORLD_H + 40);
      ctx.quadraticCurveTo(250, 445, 560, 520);
      ctx.quadraticCurveTo(820, 455, TOBOGAN_WORLD_W + 80, 535);
      ctx.lineTo(TOBOGAN_WORLD_W + 80, TOBOGAN_WORLD_H + 40);
      ctx.closePath();
      ctx.fillStyle = cfg.theme.hillBack;
      ctx.globalAlpha = 0.45;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-80, TOBOGAN_WORLD_H + 40);
      ctx.quadraticCurveTo(320, 505, 680, 545);
      ctx.quadraticCurveTo(880, 500, TOBOGAN_WORLD_W + 80, 565);
      ctx.lineTo(TOBOGAN_WORLD_W + 80, TOBOGAN_WORLD_H + 40);
      ctx.closePath();
      ctx.fillStyle = cfg.theme.hillFront;
      ctx.globalAlpha = 0.4;
      ctx.fill();
      ctx.globalAlpha = 1;

      if (world) {
        // Zonas de viento mágico (💨)
        if (world.windZones && world.windZones.length > 0) {
          for (const wz of world.windZones) {
            ctx.save();
            const x0 = wz.x - wz.w / 2;
            const y0 = wz.y - wz.h / 2;
            drawRoundedRectPath(ctx, x0, y0, wz.w, wz.h, 28);
            const wGrad = ctx.createLinearGradient(x0, y0 + wz.h, x0 + wz.w, y0);
            wGrad.addColorStop(0, "rgba(56, 189, 248, 0.24)");
            wGrad.addColorStop(0.5, "rgba(186, 230, 253, 0.34)");
            wGrad.addColorStop(1, "rgba(56, 189, 248, 0.14)");
            ctx.fillStyle = wGrad;
            ctx.fill();
            ctx.setLineDash([10, 10]);
            ctx.lineWidth = 3;
            ctx.strokeStyle = "rgba(56, 189, 248, 0.65)";
            ctx.stroke();
            ctx.setLineDash([]);

            // Líneas de brisa animadas en dirección (fx, fy)
            const mag = Math.hypot(wz.fx, wz.fy) || 1;
            const ux = wz.fx / mag;
            const uy = wz.fy / mag;
            const angle = Math.atan2(uy, ux);
            for (let k = 0; k < 5; k++) {
              const prog = ((now * 0.0012 + k * 0.2) % 1) - 0.5;
              const lane = (k - 2) * (Math.min(wz.w, wz.h) * 0.18);
              const px = wz.x + ux * prog * Math.min(wz.w, wz.h) * 0.72 - uy * lane;
              const py = wz.y + uy * prog * Math.min(wz.w, wz.h) * 0.72 + ux * lane;
              ctx.save();
              ctx.translate(px, py);
              ctx.rotate(angle);
              ctx.beginPath();
              ctx.moveTo(-14, -8);
              ctx.lineTo(0, 0);
              ctx.lineTo(-14, 8);
              ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
              ctx.lineWidth = 4;
              ctx.lineCap = "round";
              ctx.lineJoin = "round";
              ctx.stroke();
              ctx.restore();
            }

            ctx.font = '32px "Segoe UI Emoji","Apple Color Emoji",sans-serif';
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("💨", wz.x, wz.y + wz.h * 0.32);
            ctx.restore();
          }
        }

        // Pista punteada animada (si está activa)
        if (hintUntilRef.current > now && cfg.hintStrokes.length > 0) {
          ctx.save();
          ctx.setLineDash([14, 14]);
          ctx.lineDashOffset = -(now * 0.045);
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          for (const stroke of cfg.hintStrokes) {
            if (stroke.length < 2) continue;
            ctx.beginPath();
            ctx.moveTo(stroke[0].x, stroke[0].y);
            for (let i = 1; i < stroke.length; i++) {
              ctx.lineTo(stroke[i].x, stroke[i].y);
            }
            ctx.strokeStyle = "rgba(250, 204, 21, 0.92)";
            ctx.lineWidth = 9;
            ctx.stroke();
          }
          ctx.restore();
        }

        // Plataformas
        for (const p of world.platforms) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          const scalePulse = p.isBouncy ? 1 + p.bouncePulse * 0.12 : 1;
          ctx.scale(scalePulse, 1 / scalePulse);

          drawRoundedRectPath(ctx, -p.hw, -p.hh, p.hw * 2, p.hh * 2, 12);

          if (p.isBouncy) {
            const g = ctx.createLinearGradient(0, -p.hh, 0, p.hh);
            g.addColorStop(0, "#F472B6");
            g.addColorStop(1, "#DB2777");
            ctx.fillStyle = g;
            ctx.fill();
            ctx.lineWidth = 3.5;
            ctx.strokeStyle = "#FDE047";
            ctx.stroke();
          } else if (p.spec.kind === "wood") {
            const g = ctx.createLinearGradient(0, -p.hh, 0, p.hh);
            g.addColorStop(0, "#D97706");
            g.addColorStop(1, "#92400E");
            ctx.fillStyle = g;
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = "#FEF3C7";
            ctx.stroke();
          } else if (p.spec.kind === "ice") {
            const g = ctx.createLinearGradient(0, -p.hh, 0, p.hh);
            g.addColorStop(0, "#7DD3FC");
            g.addColorStop(1, "#0284C7");
            ctx.fillStyle = g;
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = "#FFFFFF";
            ctx.stroke();
          } else {
            const g = ctx.createLinearGradient(0, -p.hh, 0, p.hh);
            g.addColorStop(0, "#4ADE80");
            g.addColorStop(0.45, "#22C55E");
            g.addColorStop(1, "#15803D");
            ctx.fillStyle = g;
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = "#FFFFFF";
            ctx.stroke();
          }
          ctx.restore();
        }

        // Balancines
        for (const ss of world.seesaws) {
          ctx.save();
          ctx.translate(ss.x, ss.y);
          // Pivote triangular
          ctx.beginPath();
          ctx.moveTo(0, 6);
          ctx.lineTo(-22, 42);
          ctx.lineTo(22, 42);
          ctx.closePath();
          ctx.fillStyle = "#F59E0B";
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = "#FFFFFF";
          ctx.stroke();

          ctx.rotate(ss.angle);
          drawRoundedRectPath(ctx, -ss.hw, -ss.hh, ss.hw * 2, ss.hh * 2, 10);
          const sg = ctx.createLinearGradient(0, -ss.hh, 0, ss.hh);
          sg.addColorStop(0, "#FACC15");
          sg.addColorStop(1, "#EA580C");
          ctx.fillStyle = sg;
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = "#FFFFFF";
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(0, 0, 8, 0, Math.PI * 2);
          ctx.fillStyle = "#FFFFFF";
          ctx.fill();
          ctx.restore();
        }

        // Estrellas coleccionables flotantes ⭐
        for (let sIdx = 0; sIdx < cfg.collectStars.length; sIdx++) {
          if (collectedStarIndicesRef.current.has(sIdx)) continue;
          const st = cfg.collectStars[sIdx];
          const bobY = Math.sin(now * 0.004 + sIdx * 1.3) * 6;
          ctx.save();
          ctx.translate(st.x, st.y + bobY);

          ctx.beginPath();
          ctx.arc(0, 0, 24, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(250, 204, 21, 0.28)";
          ctx.fill();

          ctx.font = '34px "Segoe UI Emoji","Apple Color Emoji",sans-serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("⭐", 0, 2);
          ctx.restore();
        }

        // Meta / Canasta / Portería / Nido animada 🎯
        {
          const pulse = 1 + 0.06 * Math.sin(now * 0.005);
          const winPop =
            winAnimStartRef.current !== null
              ? 1 + 0.22 * Math.sin(Math.min(1, (now - winAnimStartRef.current) / 450) * Math.PI)
              : 1;
          ctx.save();
          ctx.translate(cfg.goal.x, cfg.goal.y);
          ctx.scale(pulse * winPop, pulse * winPop);

          // Halo exterior
          ctx.beginPath();
          ctx.arc(0, 0, cfg.goal.radius + 12, 0, Math.PI * 2);
          ctx.fillStyle = cfg.theme.goalGlow;
          ctx.fill();

          // Círculo meta brillante
          ctx.beginPath();
          ctx.arc(0, 0, cfg.goal.radius, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
          ctx.fill();
          ctx.lineWidth = 6;
          ctx.strokeStyle = cfg.theme.goalColor;
          ctx.stroke();

          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(0, 0, cfg.goal.radius - 8, 0, Math.PI * 2);
          ctx.lineWidth = 3;
          ctx.strokeStyle = "#FACC15";
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.font = `${Math.round(cfg.goal.radius * 1.15)}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(
            wonRef.current ? cfg.theme.celebrateEmoji : cfg.theme.goalEmoji,
            0,
            3
          );
          ctx.restore();
        }

        // Rampas arcoíris dibujadas y bolitas de empuje doradas
        for (const d of world.drawn) {
          if (d.kind === "boulder") {
            ctx.save();
            ctx.translate(d.x, d.y);
            ctx.rotate(d.angle);
            const g = ctx.createRadialGradient(-6, -6, 3, 0, 0, d.radius);
            g.addColorStop(0, "#FEF08A");
            g.addColorStop(0.6, "#F59E0B");
            g.addColorStop(1, "#D97706");
            ctx.beginPath();
            ctx.arc(0, 0, d.radius, 0, Math.PI * 2);
            ctx.fillStyle = g;
            ctx.fill();
            ctx.lineWidth = 3.5;
            ctx.strokeStyle = "#FFFFFF";
            ctx.stroke();
            ctx.font = `${Math.round(d.radius * 1.05)}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("✨", 0, 1);
            ctx.restore();
          } else {
            const worldPts = d.localPoints.map((p) => ({
              x: d.x + p.x,
              y: d.y + p.y,
            }));
            drawRainbowBridge(worldPts, false);
          }
        }

        // Trazo actual en progreso
        if (currentStrokeRef.current.length > 1) {
          drawRainbowBridge(currentStrokeRef.current, true);
        }

        // Pelotas / huevos / estrellas rodando
        for (let i = 0; i < world.snowballs.length; i++) {
          if (wonRef.current && scoredIndicesRef.current.has(i)) continue;
          drawHeroBall(world.snowballs[i], cfg);
        }
      }

      // Partículas de celebración
      for (const p of particlesRef.current) {
        const alpha = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
      animId = window.requestAnimationFrame(renderFrame);
    };

    animId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, [buildWorld, spawnBurst]);

  return (
    <main className="safe-screen flex flex-col gap-2 sm:gap-3 overflow-hidden bg-gradient-to-b from-sky-200 via-amber-50 to-emerald-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="tobogan"
            levels={TOBOGAN_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
        rightExtra={
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reiniciar nivel"
            className="w-[64px] h-[64px] sm:w-[68px] sm:h-[68px] rounded-3xl bg-gradient-to-b from-amber-400 to-orange-500 border-4 border-white border-b-[6px] border-b-orange-700 shadow-lg flex items-center justify-center text-white active:translate-y-1 transition-transform"
          >
            <RotateCcw className="w-8 h-8" strokeWidth={2.8} />
          </button>
        }
      />

      {/* Barra de misión y herramientas táctiles grandes */}
      <div className="shrink-0 flex items-center justify-between gap-2 flex-wrap px-1">
        <button
          type="button"
          onClick={() => {
            playTap();
            speak(currentConfig.hintText);
          }}
          className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/95 border-3 border-white shadow-md active:scale-95 transition-transform"
        >
          <Volume2 className="w-6 h-6 text-sky-600 shrink-0" strokeWidth={2.7} />
          <span className="text-sm sm:text-lg font-black text-slate-700">
            {currentConfig.theme.ballEmoji} ➜ {currentConfig.theme.goalEmoji}{" "}
            <span className="text-indigo-600">
              {scoredCount}/{currentConfig.balls.length}
            </span>
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs sm:text-sm font-black tabular-nums">
            ⭐ {collectedStarsCount}/{currentConfig.collectStars.length}
          </span>
        </button>

        <div className="flex items-center gap-2">
          {!simStarted && (
            <button
              type="button"
              onClick={handleStartPhysics}
              className="h-[54px] px-4 rounded-2xl bg-gradient-to-b from-emerald-400 to-green-500 border-3 border-white border-b-[5px] border-b-green-700 text-white font-black text-base sm:text-lg shadow-md flex items-center gap-1.5 active:translate-y-0.5 transition-transform"
            >
              <Play className="w-5 h-5 fill-white" />
              <span>¡Rodar!</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleShowHint}
            aria-label="Ver pista"
            className={`h-[54px] px-3.5 rounded-2xl border-3 border-white border-b-[5px] font-black text-sm sm:text-base shadow-md flex items-center gap-1.5 active:translate-y-0.5 transition-transform ${
              hintActive
                ? "bg-gradient-to-b from-yellow-300 to-amber-400 border-b-amber-600 text-amber-950"
                : "bg-white/95 border-b-slate-300 text-amber-600"
            }`}
          >
            <Lightbulb className="w-5 h-5" strokeWidth={2.7} />
            <span className="hidden sm:inline">Pista</span>
          </button>

          <button
            type="button"
            onClick={handleUndoStroke}
            disabled={strokeCount === 0}
            aria-label="Deshacer último trazo"
            className={`h-[54px] px-3.5 rounded-2xl border-3 border-white border-b-[5px] font-black text-sm sm:text-base shadow-md flex items-center gap-1.5 transition-all ${
              strokeCount > 0
                ? "bg-white/95 border-b-slate-300 text-indigo-600 active:translate-y-0.5"
                : "bg-white/60 border-b-slate-200 text-slate-300 cursor-not-allowed"
            }`}
          >
            <Undo2 className="w-5 h-5" strokeWidth={2.7} />
            <span className="hidden sm:inline">Borrar</span>
          </button>
        </div>
      </div>

      {/* Área principal interactiva de dibujo y física */}
      <div
        ref={containerRef}
        className="relative flex-1 min-h-0 w-full rounded-[2.25rem] border-[6px] border-white shadow-2xl overflow-hidden bg-sky-100"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrawingStroke}
          onPointerCancel={finishDrawingStroke}
          className="block w-full h-full touch-none cursor-crosshair"
        />

        {!simStarted && strokeCount === 0 && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-5 py-2 rounded-full bg-white/90 border-2 border-amber-200 shadow-lg text-sm sm:text-base font-black text-slate-700 whitespace-nowrap animate-pulse-soft">
            🌈 ¡Dibuja un tobogán con el dedo!
          </div>
        )}

        {retryNotice && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-sky-900/20 backdrop-blur-[2px]">
            <div className="px-6 py-3 rounded-3xl bg-white border-4 border-amber-300 shadow-2xl text-2xl font-black text-amber-700 animate-star-pop">
              ¡Ups! ¡Otra vez! 🔄
            </div>
          </div>
        )}
      </div>

      <CelebrationOverlay
        visible={showVictory}
        starsEarned={earnedStars}
        emoji={currentConfig.theme.celebrateEmoji}
        level={currentConfig.level}
        totalLevels={TOBOGAN_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < TOBOGAN_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
