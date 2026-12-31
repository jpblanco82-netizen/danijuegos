"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, RotateCcw, Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import {
  AVENTURA_LEVELS,
  AVENTURA_VIEW_H,
  AVENTURA_VIEW_W,
  type AventuraLevelConfig,
} from "@/lib/aventuraLevels";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playGentleTryAgain,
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

interface CritterRuntime {
  x: number;
  y: number;
  minX: number;
  maxX: number;
  vx: number;
  emoji: string;
  alive: boolean;
}

interface PlatformRuntime {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  w: number;
  h: number;
  kind: "ground" | "cloud" | "moving";
  moveAxis?: "x" | "y";
  moveRange?: number;
  moveSpeed?: number;
  movePhase?: number;
}

interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  onGround: boolean;
  coyoteTimer: number;
  jumpBuffer: number;
  jumpsLeft: number;
  runCycle: number;
  squashX: number;
  squashY: number;
  invulnTimer: number;
  safeX: number;
  safeY: number;
  bubbleRescue: boolean;
  bubbleTargetX: number;
  bubbleTargetY: number;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export default function AventuraGamePage() {
  const [level, setLevel] = useState(1);
  const [starsCollected, setStarsCollected] = useState(0);
  const [hasKey, setHasKey] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [showVictory, setShowVictory] = useState(false);
  const [earnedStars, setEarnedStars] = useState(2);
  const [keyNotice, setKeyNotice] = useState(false);
  const [leftPressed, setLeftPressed] = useState(false);
  const [rightPressed, setRightPressed] = useState(false);
  const [jumpPressed, setJumpPressed] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const faceImgRef = useRef<HTMLImageElement | null>(null);

  const activeConfigRef = useRef<AventuraLevelConfig>(AVENTURA_LEVELS[0]);
  const playerRef = useRef<PlayerState>({
    x: 96,
    y: 380,
    vx: 0,
    vy: 0,
    w: 44,
    h: 72,
    facing: 1,
    onGround: false,
    coyoteTimer: 0,
    jumpBuffer: 0,
    jumpsLeft: 2,
    runCycle: 0,
    squashX: 1,
    squashY: 1,
    invulnTimer: 0,
    safeX: 96,
    safeY: 380,
    bubbleRescue: false,
    bubbleTargetX: 96,
    bubbleTargetY: 380,
  });

  const platformsRef = useRef<PlatformRuntime[]>([]);
  const crittersRef = useRef<CritterRuntime[]>([]);
  const collectedStarsRef = useRef<Set<number>>(new Set());
  const springPulsesRef = useRef<number[]>([]);
  const hasKeyRef = useRef(false);
  const wonRef = useRef(false);
  const winTimeRef = useRef<number | null>(null);
  const cameraXRef = useRef(0);
  const particlesRef = useRef<Particle[]>([]);
  const keyNoticeCooldownRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  // Multi-touch + keyboard input refs
  const inputRef = useRef({
    leftTouch: false,
    rightTouch: false,
    leftKey: false,
    rightKey: false,
  });

  const currentConfig =
    AVENTURA_LEVELS.find((l) => l.level === level) ?? AVENTURA_LEVELS[0];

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
        const speed = 75 + Math.random() * 175;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 65,
          size: 4 + Math.random() * 5,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.4,
          color: colors[i % colors.length],
        });
      }
    },
    []
  );

  // Cargar imagen recortada de la cara de Dani una sola vez
  useEffect(() => {
    const img = new window.Image();
    img.src = "/dani-face.png";
    img.onload = () => {
      faceImgRef.current = img;
    };
  }, []);

  const initLevelState = useCallback(
    (cfg: AventuraLevelConfig) => {
      clearTimers();
      activeConfigRef.current = cfg;

      platformsRef.current = cfg.platforms.map((p) => ({
        baseX: p.x,
        baseY: p.y,
        x: p.x,
        y: p.y,
        prevX: p.x,
        prevY: p.y,
        w: p.w,
        h: p.h,
        kind: p.kind,
        moveAxis: p.moveAxis,
        moveRange: p.moveRange,
        moveSpeed: p.moveSpeed,
        movePhase: p.movePhase,
      }));

      crittersRef.current = cfg.critters.map((c) => ({
        x: c.x,
        y: c.y,
        minX: c.minX,
        maxX: c.maxX,
        vx: c.speed,
        emoji: c.emoji,
        alive: true,
      }));

      springPulsesRef.current = cfg.springs.map(() => 0);
      collectedStarsRef.current = new Set();
      hasKeyRef.current = !cfg.keyPos;
      wonRef.current = false;
      winTimeRef.current = null;
      cameraXRef.current = 0;
      particlesRef.current = [];
      keyNoticeCooldownRef.current = 0;

      playerRef.current = {
        x: cfg.spawn.x,
        y: cfg.spawn.y,
        vx: 0,
        vy: 0,
        w: 44,
        h: 72,
        facing: 1,
        onGround: false,
        coyoteTimer: 0,
        jumpBuffer: 0,
        jumpsLeft: 2,
        runCycle: 0,
        squashX: 1,
        squashY: 1,
        invulnTimer: 0,
        safeX: cfg.spawn.x,
        safeY: cfg.spawn.y,
        bubbleRescue: false,
        bubbleTargetX: cfg.spawn.x,
        bubbleTargetY: cfg.spawn.y,
      };

      setStarsCollected(0);
      setHasKey(!cfg.keyPos);
      setProgressPct(0);
      setShowVictory(false);
      setKeyNotice(false);
      setEarnedStars(cfg.starsReward);
    },
    [clearTimers]
  );

  const startLevel = useCallback(
    (nextLevel: number, shouldSpeak = true) => {
      const cfg =
        AVENTURA_LEVELS.find((l) => l.level === nextLevel) ?? AVENTURA_LEVELS[0];
      setLevel(cfg.level);
      initLevelState(cfg);
      if (shouldSpeak) {
        const t = window.setTimeout(() => {
          speak(
            cfg.keyPos
              ? `Nivel ${cfg.level}: ${cfg.theme.name}. ¡Busca la llave dorada y rescata ${cfg.theme.friendName}!`
              : `Nivel ${cfg.level}: ${cfg.theme.name}. ¡Vamos Dani, rescata ${cfg.theme.friendName}!`
          );
        }, 260);
        timersRef.current.push(t);
      }
    },
    [initLevelState]
  );

  useEffect(() => {
    const suggested = getSuggestedLevel("aventura", AVENTURA_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      clearTimers();
      stopSpeaking();
    };
  }, [startLevel, clearTimers]);

  const requestJump = useCallback(() => {
    const p = playerRef.current;
    if (wonRef.current || p.bubbleRescue) return;
    p.jumpBuffer = 0.16;
  }, []);

  // Soporte de teclado para PC
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        inputRef.current.leftKey = true;
        setLeftPressed(true);
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        inputRef.current.rightKey = true;
        setRightPressed(true);
      } else if (
        e.key === " " ||
        e.key === "ArrowUp" ||
        e.key === "w" ||
        e.key === "W"
      ) {
        e.preventDefault();
        if (!e.repeat) {
          setJumpPressed(true);
          requestJump();
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        inputRef.current.leftKey = false;
        setLeftPressed(false);
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        inputRef.current.rightKey = false;
        setRightPressed(false);
      } else if (
        e.key === " " ||
        e.key === "ArrowUp" ||
        e.key === "w" ||
        e.key === "W"
      ) {
        setJumpPressed(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [requestJump]);

  // Bucle principal de física y renderizado 60 FPS
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let vpScale = 1;
    let vpOffsetX = 0;
    let vpOffsetY = 0;
    let vpW = AVENTURA_VIEW_W;
    let vpH = AVENTURA_VIEW_H;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      vpW = Math.max(320, Math.floor(rect.width));
      vpH = Math.max(220, Math.floor(rect.height));

      canvas.width = Math.floor(vpW * dpr);
      canvas.height = Math.floor(vpH * dpr);
      canvas.style.width = `${vpW}px`;
      canvas.style.height = `${vpH}px`;

      vpScale = Math.min(vpW / AVENTURA_VIEW_W, vpH / AVENTURA_VIEW_H);
      vpOffsetX = (vpW - AVENTURA_VIEW_W * vpScale) / 2;
      vpOffsetY = (vpH - AVENTURA_VIEW_H * vpScale) / 2;
    };

    resizeCanvas();
    const ro = new ResizeObserver(resizeCanvas);
    ro.observe(container);

    let animId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastPctReported = -1;

    const triggerWin = (cfg: AventuraLevelConfig) => {
      if (wonRef.current) return;
      wonRef.current = true;
      winTimeRef.current = performance.now();

      const allStarsBonus =
        collectedStarsRef.current.size >= cfg.stars.length ? 1 : 0;
      const totalEarned = cfg.starsReward + allStarsBonus;
      setEarnedStars(totalEarned);
      setProgressPct(100);

      spawnBurst(cfg.goal.x, cfg.goal.y - 45, 30, [
        "#FACC15",
        "#FB7185",
        "#34D399",
        "#38BDF8",
        "#C084FC",
        "#FFFFFF",
      ]);

      burstConfettiAt(0.75, 0.4);
      completeLevel("aventura", cfg.level, totalEarned, "aventuraWins");

      const t1 = window.setTimeout(() => {
        playVictory();
        celebrateBig();
        speakDaniLevelWin(
          cfg.level,
          `¡Rescataste ${cfg.theme.friendName}!`,
          AVENTURA_LEVELS.length
        );
      }, 420);

      const t2 = window.setTimeout(() => {
        setShowVictory(true);
      }, 1150);

      timersRef.current.push(t1, t2);
    };

    const drawHeroDani = (p: PlayerState, cfg: AventuraLevelConfig, now: number) => {
      const cx = p.x + p.w / 2;
      const footY = p.y + p.h;

      ctx.save();
      ctx.translate(cx, footY);

      // Parpadeo suave si acaba de rebotar con un bichito
      if (p.invulnTimer > 0 && Math.floor(now / 80) % 2 === 0) {
        ctx.globalAlpha = 0.65;
      }

      // Squash & stretch al saltar/aterrizar
      ctx.scale(p.squashX, p.squashY);

      // Sombra en el suelo si está cerca
      ctx.beginPath();
      ctx.ellipse(0, 0, 19, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
      ctx.fill();

      // Mirar a izquierda o derecha
      const dir = p.facing;
      const stride = p.onGround ? Math.sin(p.runCycle) : 0.7;
      const isMoving = Math.abs(p.vx) > 25;
      const legSwing = isMoving ? stride * 9 : 0;
      const armSwing = isMoving ? -stride * 8 : 0;

      // Capa de superhéroe aventurero ondeando detrás
      ctx.save();
      ctx.beginPath();
      const capeWave = Math.sin(now * 0.015) * 4 + (isMoving ? 8 : 2);
      ctx.moveTo(-dir * 4, -36);
      ctx.quadraticCurveTo(
        -dir * (20 + capeWave),
        -24,
        -dir * (22 + capeWave),
        -8
      );
      ctx.lineTo(-dir * 4, -14);
      ctx.closePath();
      ctx.fillStyle = "#EF4444";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#FACC15";
      ctx.stroke();
      ctx.restore();

      // Piernitas y botas deportivas
      ctx.lineCap = "round";
      ctx.lineWidth = 8;
      ctx.strokeStyle = "#1D4ED8";
      ctx.beginPath();
      ctx.moveTo(-6, -16);
      ctx.lineTo(-6 - legSwing, -4);
      ctx.moveTo(6, -16);
      ctx.lineTo(6 + legSwing, -4);
      ctx.stroke();

      // Zapatillas rojas con suela blanca
      ctx.fillStyle = "#EF4444";
      ctx.beginPath();
      ctx.ellipse(-6 - legSwing + dir * 2, -3, 7, 4.5, 0, 0, Math.PI * 2);
      ctx.ellipse(6 + legSwing + dir * 2, -3, 7, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cuerpo / camiseta de explorador con estrella dorada
      drawRoundedRect(ctx, -14, -40, 28, 26, 10);
      const shirtGrad = ctx.createLinearGradient(0, -40, 0, -14);
      shirtGrad.addColorStop(0, "#38BDF8");
      shirtGrad.addColorStop(1, "#2563EB");
      ctx.fillStyle = shirtGrad;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#FFFFFF";
      ctx.stroke();

      // Estrellita en el pecho
      ctx.font = '12px "Segoe UI Emoji","Apple Color Emoji",sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("⭐", 0, -27);

      // Bracito delantero
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(dir * 10, -34);
      ctx.lineTo(dir * 16 + armSwing, -22);
      ctx.stroke();

      // CABEZA DE DANI RECORTADA (¡100% su carita limpia sin fondo!)
      const headSize = 58;
      const headY = -63 + (isMoving && p.onGround ? Math.abs(Math.sin(p.runCycle)) * -2.5 : 0);

      ctx.save();
      ctx.translate(0, headY);
      if (dir === -1) {
        ctx.scale(-1, 1);
      }

      if (faceImgRef.current) {
        // Sombra suave detrás de la cabeza para destacar sobre cualquier cielo
        ctx.shadowColor = "rgba(15, 23, 42, 0.28)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 2;
        ctx.drawImage(
          faceImgRef.current,
          -headSize / 2,
          -headSize / 2,
          headSize,
          headSize
        );
        ctx.shadowColor = "transparent";
      } else {
        // Fallback mientras carga la imagen
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fillStyle = "#FED7AA";
        ctx.fill();
      }
      ctx.restore();

      // Sombrerito temático o corona si ya ganó / tiene llave
      if (wonRef.current) {
        ctx.font = '26px "Segoe UI Emoji","Apple Color Emoji",sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("👑", 0, headY - 34 + Math.sin(now * 0.01) * 3);
      } else {
        ctx.font = '20px "Segoe UI Emoji","Apple Color Emoji",sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(cfg.theme.hatEmoji, dir * 4, headY - 31);
      }

      // Burbuja mágica de rescate cuando vuelve a una plataforma segura
      if (p.bubbleRescue) {
        ctx.beginPath();
        ctx.arc(0, -42, 52, 0, Math.PI * 2);
        const bGrad = ctx.createRadialGradient(-16, -58, 6, 0, -42, 52);
        bGrad.addColorStop(0, "rgba(255,255,255,0.65)");
        bGrad.addColorStop(0.65, "rgba(56,189,248,0.22)");
        bGrad.addColorStop(1, "rgba(244,114,182,0.45)");
        ctx.fillStyle = bGrad;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(255,255,255,0.9)";
        ctx.stroke();
      }

      ctx.restore();

      // Si tiene la llave dorada, flota alegre siguiéndole detrás del hombro
      if (cfg.keyPos && hasKeyRef.current && !wonRef.current) {
        const kx = cx - dir * 34;
        const ky = p.y - 6 + Math.sin(now * 0.006) * 5;
        ctx.save();
        ctx.font = '28px "Segoe UI Emoji","Apple Color Emoji",sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🔑", kx, ky);
        ctx.restore();
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const cfg = activeConfigRef.current;
      const p = playerRef.current;
      const platforms = platformsRef.current;
      const critters = crittersRef.current;

      // 1. Mover plataformas móviles
      for (const pl of platforms) {
        pl.prevX = pl.x;
        pl.prevY = pl.y;
        if (pl.kind === "moving" && pl.moveRange && pl.moveSpeed) {
          const offset =
            Math.sin(elapsed * pl.moveSpeed + (pl.movePhase ?? 0)) * pl.moveRange;
          if (pl.moveAxis === "x") {
            pl.x = pl.baseX + offset;
          } else {
            pl.y = pl.baseY + offset;
          }
        }
      }

      // Decaer pulsos de muelles
      for (let i = 0; i < springPulsesRef.current.length; i++) {
        if (springPulsesRef.current[i] > 0) {
          springPulsesRef.current[i] = Math.max(
            0,
            springPulsesRef.current[i] - dt * 4
          );
        }
      }

      if (keyNoticeCooldownRef.current > 0) {
        keyNoticeCooldownRef.current = Math.max(
          0,
          keyNoticeCooldownRef.current - dt
        );
      }

      // 2. Física del jugador Dani
      if (!wonRef.current) {
        if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
        p.squashX += (1 - p.squashX) * Math.min(1, dt * 12);
        p.squashY += (1 - p.squashY) * Math.min(1, dt * 12);

        if (p.bubbleRescue) {
          // Volar suave en burbuja mágica hasta la última plataforma segura
          const dx = p.bubbleTargetX - p.x;
          const dy = p.bubbleTargetY - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 14) {
            p.x = p.bubbleTargetX;
            p.y = p.bubbleTargetY;
            p.vx = 0;
            p.vy = 0;
            p.bubbleRescue = false;
            p.jumpsLeft = 2;
            playPop();
            spawnBurst(p.x + p.w / 2, p.y + p.h / 2, 12, [
              "#38BDF8",
              "#F472B6",
              "#FFFFFF",
            ]);
          } else {
            const speed = Math.max(260, dist * 3.8);
            p.x += (dx / dist) * speed * dt;
            p.y += (dy / dist) * speed * dt;
          }
        } else {
          const moveLeft = inputRef.current.leftTouch || inputRef.current.leftKey;
          const moveRight =
            inputRef.current.rightTouch || inputRef.current.rightKey;
          const moveDir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);

          const maxSpeed = 295;
          if (moveDir !== 0) {
            p.facing = moveDir > 0 ? 1 : -1;
            p.vx += moveDir * 1900 * dt;
            if (Math.abs(p.vx) > maxSpeed) {
              p.vx = Math.sign(p.vx) * maxSpeed;
            }
            p.runCycle += dt * 15;
          } else {
            const drag = p.onGround ? 0.78 : 0.92;
            p.vx *= Math.pow(drag, dt * 60);
            if (Math.abs(p.vx) < 8) p.vx = 0;
          }

          if (p.onGround) {
            p.coyoteTimer = 0.15;
            p.jumpsLeft = 2;
          } else {
            p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
          }

          if (p.jumpBuffer > 0) {
            p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
            if (p.coyoteTimer > 0) {
              // Primer salto
              p.vy = -560;
              p.onGround = false;
              p.coyoteTimer = 0;
              p.jumpBuffer = 0;
              p.jumpsLeft = 1;
              p.squashX = 0.84;
              p.squashY = 1.2;
              playTap();
              spawnBurst(p.x + p.w / 2, p.y + p.h, 6, ["#FFFFFF", "#FDE047"]);
            } else if (p.jumpsLeft > 0) {
              // Doble salto mágico en el aire
              p.vy = -505;
              p.jumpBuffer = 0;
              p.jumpsLeft = 0;
              p.squashX = 0.82;
              p.squashY = 1.22;
              playSparkle();
              spawnBurst(p.x + p.w / 2, p.y + p.h, 10, [
                "#FDE047",
                "#38BDF8",
                "#F472B6",
                "#FFFFFF",
              ]);
            }
          }

          // Gravedad suave
          p.vy = Math.min(780, p.vy + 1280 * dt);

          const prevBottom = p.y + p.h;
          p.x += p.vx * dt;
          p.x = Math.max(12, Math.min(cfg.worldWidth - p.w - 12, p.x));
          p.y += p.vy * dt;

          const wasOnGround = p.onGround;
          p.onGround = false;

          // Colisión con plataformas (one-way amigable desde arriba para que nunca se golpee la cabeza)
          const footLeft = p.x + 8;
          const footRight = p.x + p.w - 8;
          const currBottom = p.y + p.h;

          for (const pl of platforms) {
            const overlapX = footRight > pl.x && footLeft < pl.x + pl.w;
            if (
              overlapX &&
              p.vy >= 0 &&
              prevBottom <= pl.prevY + 18 &&
              currBottom >= pl.y
            ) {
              p.y = pl.y - p.h;
              p.vy = 0;
              p.onGround = true;

              // Arrastrar al jugador con plataformas móviles
              if (pl.kind === "moving") {
                p.x += pl.x - pl.prevX;
              } else if (pl.kind === "ground") {
                // Guardar último punto seguro para rescate en burbuja
                p.safeX = Math.max(
                  pl.x + 24,
                  Math.min(pl.x + pl.w - p.w - 24, p.x)
                );
                p.safeY = pl.y - p.h - 14;
              }

              if (!wasOnGround) {
                p.squashX = 1.18;
                p.squashY = 0.84;
              }
              break;
            }
          }

          // Muelles / camas elásticas 🍄
          for (let sIdx = 0; sIdx < cfg.springs.length; sIdx++) {
            const sp = cfg.springs[sIdx];
            if (
              p.vy >= 0 &&
              p.x + p.w > sp.x - 4 &&
              p.x < sp.x + sp.w + 4 &&
              p.y + p.h >= sp.y - 20 &&
              p.y + p.h <= sp.y + 18
            ) {
              p.vy = -785;
              p.onGround = false;
              p.jumpsLeft = 1;
              p.squashX = 0.78;
              p.squashY = 1.28;
              springPulsesRef.current[sIdx] = 1;
              playSnowBounce();
              spawnBurst(sp.x + sp.w / 2, sp.y - 10, 12, [
                "#F472B6",
                "#FDE047",
                "#FFFFFF",
              ]);
            }
          }

          // Estrellas coleccionables ⭐
          const pcx = p.x + p.w / 2;
          const pcy = p.y + p.h / 2;
          for (let i = 0; i < cfg.stars.length; i++) {
            if (collectedStarsRef.current.has(i)) continue;
            const st = cfg.stars[i];
            if (Math.hypot(pcx - st.x, pcy - st.y) <= 44) {
              collectedStarsRef.current.add(i);
              setStarsCollected(collectedStarsRef.current.size);
              const scaleNotes = [0, 2, 4, 5, 7];
              playXylophoneNote(
                scaleNotes[(collectedStarsRef.current.size - 1) % scaleNotes.length]
              );
              spawnBurst(st.x, st.y, 10, ["#FDE047", "#F59E0B", "#FFFFFF"]);
            }
          }

          // Llave dorada 🔑
          if (cfg.keyPos && !hasKeyRef.current) {
            if (Math.hypot(pcx - cfg.keyPos.x, pcy - cfg.keyPos.y) <= 48) {
              hasKeyRef.current = true;
              setHasKey(true);
              setKeyNotice(false);
              playSnowMerge();
              spawnBurst(cfg.keyPos.x, cfg.keyPos.y, 18, [
                "#FDE047",
                "#F59E0B",
                "#FFFFFF",
              ]);
              speak("¡Genial! ¡Tienes la llave dorada!");
            }
          }

          // Bichitos amigables patrullando
          for (const cr of critters) {
            if (!cr.alive) continue;
            cr.x += cr.vx * dt;
            if (cr.x <= cr.minX) {
              cr.x = cr.minX;
              cr.vx = Math.abs(cr.vx);
            } else if (cr.x >= cr.maxX) {
              cr.x = cr.maxX;
              cr.vx = -Math.abs(cr.vx);
            }

            const crCenterY = cr.y - 20;
            const dist = Math.hypot(pcx - cr.x, pcy - crCenterY);
            if (dist < 42) {
              if (p.vy > 40 && p.y + p.h < cr.y - 4) {
                // ¡Saltó encima! Rebote divertido
                cr.alive = false;
                p.vy = -490;
                p.jumpsLeft = 1;
                playPop();
                spawnBurst(cr.x, crCenterY, 14, [
                  "#FDE047",
                  "#34D399",
                  "#FFFFFF",
                ]);
              } else if (p.invulnTimer <= 0) {
                // Toque lateral inofensivo: solo hace un pequeño "¡boing!" atrás sin perder vida
                p.invulnTimer = 1.1;
                p.vy = -340;
                p.vx = pcx < cr.x ? -240 : 240;
                playGentleTryAgain();
                spawnBurst(pcx, pcy, 8, ["#FDE047", "#F472B6"]);
              }
            }
          }

          // Si cae por un hueco -> ¡Rescate en burbuja mágica! (cero Game Over)
          if (p.y > AVENTURA_VIEW_H + 55) {
            p.bubbleRescue = true;
            p.bubbleTargetX = p.safeX;
            p.bubbleTargetY = p.safeY;
            p.vx = 0;
            p.vy = 0;
            playPop();
          }

          // Meta y rescate del amigo 🏁
          if (Math.hypot(pcx - cfg.goal.x, pcy - (cfg.goal.y - 42)) <= 66) {
            if (hasKeyRef.current) {
              triggerWin(cfg);
            } else if (keyNoticeCooldownRef.current <= 0) {
              keyNoticeCooldownRef.current = 2.6;
              setKeyNotice(true);
              playGentleTryAgain();
              speak("¡Busca la llave dorada para liberar a tu amigo!");
              const t = window.setTimeout(() => setKeyNotice(false), 2400);
              timersRef.current.push(t);
            }
          }

          // Actualizar barra de avance (0..99%)
          const pct = Math.max(
            0,
            Math.min(
              99,
              Math.round(
                ((p.x - cfg.spawn.x) / Math.max(1, cfg.goal.x - cfg.spawn.x)) *
                  100
              )
            )
          );
          if (Math.abs(pct - lastPctReported) >= 3) {
            lastPctReported = pct;
            setProgressPct(pct);
          }
        }
      } else {
        // Baile de victoria de Dani en la meta
        p.vx = 0;
        p.runCycle += dt * 10;
      }

      // Cámara suave siguiendo a Dani
      const targetCamX = Math.max(
        0,
        Math.min(cfg.worldWidth - AVENTURA_VIEW_W, p.x - AVENTURA_VIEW_W * 0.34)
      );
      cameraXRef.current +=
        (targetCamX - cameraXRef.current) * Math.min(1, dt * 7);

      // Partículas
      const nextParticles: Particle[] = [];
      for (const pt of particlesRef.current) {
        pt.life += dt;
        if (pt.life < pt.maxLife) {
          pt.vy += 420 * dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          nextParticles.push(pt);
        }
      }
      particlesRef.current = nextParticles;

      // 3. Renderizado
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, vpW, vpH);

      // Cielo
      const skyGrad = ctx.createLinearGradient(0, 0, 0, vpH);
      skyGrad.addColorStop(0, cfg.theme.skyTop);
      skyGrad.addColorStop(0.55, cfg.theme.skyMid);
      skyGrad.addColorStop(1, cfg.theme.skyBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, vpW, vpH);

      ctx.translate(vpOffsetX, vpOffsetY);
      ctx.scale(vpScale, vpScale);

      // Recortar al viewport lógico
      ctx.beginPath();
      ctx.rect(0, 0, AVENTURA_VIEW_W, AVENTURA_VIEW_H);
      ctx.clip();

      const camX = cameraXRef.current;

      // Parallax: Nubes o estrellas nocturnas
      for (let i = 0; i < 10; i++) {
        const px = ((i * 220 - camX * 0.2) % (AVENTURA_VIEW_W + 240) + (AVENTURA_VIEW_W + 240)) % (AVENTURA_VIEW_W + 240) - 120;
        const py = 55 + (i % 3) * 44;
        if (cfg.theme.isNight) {
          const alpha = 0.4 + 0.5 * Math.sin(now * 0.003 + i);
          ctx.beginPath();
          ctx.arc(px, py, 2.5 + (i % 3), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(254, 240, 138, ${alpha})`;
          ctx.fill();
        } else {
          ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
          ctx.beginPath();
          ctx.arc(px, py, 24, 0, Math.PI * 2);
          ctx.arc(px + 22, py - 8, 28, 0, Math.PI * 2);
          ctx.arc(px + 46, py, 22, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Parallax: Colinas de fondo
      for (let i = -1; i < 5; i++) {
        const hx = i * 360 - ((camX * 0.35) % 360);
        ctx.beginPath();
        ctx.arc(hx + 180, AVENTURA_VIEW_H + 60, 220, Math.PI, 0);
        ctx.fillStyle = cfg.theme.hillBack;
        ctx.globalAlpha = 0.5;
        ctx.fill();

        const fx = i * 300 - ((camX * 0.55) % 300);
        ctx.beginPath();
        ctx.arc(fx + 150, AVENTURA_VIEW_H + 95, 195, Math.PI, 0);
        ctx.fillStyle = cfg.theme.hillFront;
        ctx.globalAlpha = 0.42;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Mundo desplazado por cámara
      ctx.save();
      ctx.translate(-camX, 0);

      // Plataformas
      for (const pl of platforms) {
        if (pl.x + pl.w < camX - 80 || pl.x > camX + AVENTURA_VIEW_W + 80) {
          continue;
        }
        if (pl.kind === "ground") {
          drawRoundedRect(ctx, pl.x, pl.y, pl.w, pl.h, 18);
          ctx.fillStyle = cfg.theme.groundBody;
          ctx.fill();
          ctx.lineWidth = 4;
          ctx.strokeStyle = cfg.theme.groundBorder;
          ctx.stroke();

          // Franja superior de césped / nieve / arena
          drawRoundedRect(ctx, pl.x - 2, pl.y - 2, pl.w + 4, 24, 12);
          ctx.fillStyle = cfg.theme.groundTop;
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = "#FFFFFF";
          ctx.stroke();
        } else if (pl.kind === "moving") {
          drawRoundedRect(ctx, pl.x, pl.y, pl.w, pl.h, 14);
          const mg = ctx.createLinearGradient(pl.x, pl.y, pl.x, pl.y + pl.h);
          mg.addColorStop(0, "#FACC15");
          mg.addColorStop(1, "#F97316");
          ctx.fillStyle = mg;
          ctx.fill();
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = "#FFFFFF";
          ctx.stroke();
        } else {
          drawRoundedRect(ctx, pl.x, pl.y, pl.w, pl.h, 15);
          ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
          ctx.fill();
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = cfg.theme.groundTop;
          ctx.stroke();
        }
      }

      // Muelles trampolín 🍄
      for (let i = 0; i < cfg.springs.length; i++) {
        const sp = cfg.springs[i];
        const pulse = springPulsesRef.current[i] ?? 0;
        const h = 18 + pulse * 14;
        ctx.save();
        drawRoundedRect(ctx, sp.x, sp.y - h, sp.w, h, 9);
        ctx.fillStyle = "#EC4899";
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#FDE047";
        ctx.stroke();
        ctx.font = '20px "Segoe UI Emoji","Apple Color Emoji",sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("⬆️", sp.x + sp.w / 2, sp.y - h - 10);
        ctx.restore();
      }

      // Estrellas coleccionables ⭐
      for (let i = 0; i < cfg.stars.length; i++) {
        if (collectedStarsRef.current.has(i)) continue;
        const st = cfg.stars[i];
        if (st.x < camX - 60 || st.x > camX + AVENTURA_VIEW_W + 60) continue;
        const bob = Math.sin(now * 0.005 + i) * 6;
        ctx.save();
        ctx.translate(st.x, st.y + bob);
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(250, 204, 21, 0.28)";
        ctx.fill();
        ctx.font = '32px "Segoe UI Emoji","Apple Color Emoji",sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("⭐", 0, 2);
        ctx.restore();
      }

      // Llave dorada 🔑
      if (cfg.keyPos && !hasKeyRef.current) {
        const bob = Math.sin(now * 0.006) * 7;
        ctx.save();
        ctx.translate(cfg.keyPos.x, cfg.keyPos.y + bob);
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(250, 204, 21, 0.38)";
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#FFFFFF";
        ctx.stroke();
        ctx.font = '38px "Segoe UI Emoji","Apple Color Emoji",sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🔑", 0, 2);
        ctx.restore();
      }

      // Bichitos amigables
      for (const cr of critters) {
        if (!cr.alive) continue;
        const hop = Math.abs(Math.sin(now * 0.006 + cr.x * 0.02)) * 5;
        ctx.save();
        ctx.translate(cr.x, cr.y - 20 - hop);
        if (cr.vx > 0) ctx.scale(-1, 1);
        ctx.font = '38px "Segoe UI Emoji","Apple Color Emoji",sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(cr.emoji, 0, 0);
        ctx.restore();
      }

      // Bandera de meta + Amigo a rescatar 🏁
      {
        const gx = cfg.goal.x;
        const gy = cfg.goal.y;

        // Mástil de bandera
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(gx + 34, gy - 128, 8, 128);
        ctx.font = '40px "Segoe UI Emoji","Apple Color Emoji",sans-serif';
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText("🏁", gx + 38, gy - 110);

        // Amigo rescatado (saltando feliz si ya ganó o esperando en burbuja si falta la llave)
        const friendBounce = wonRef.current
          ? Math.abs(Math.sin(now * 0.012)) * 22
          : Math.sin(now * 0.004) * 5;

        ctx.save();
        ctx.translate(gx - 12, gy - 36 - friendBounce);

        if (!hasKeyRef.current) {
          // Burbuja cerrada con candadito hasta recoger la llave
          ctx.beginPath();
          ctx.arc(0, 0, 42, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
          ctx.fill();
          ctx.lineWidth = 4;
          ctx.strokeStyle = "#FACC15";
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, 42, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(250, 204, 21, 0.3)";
          ctx.fill();
        }

        ctx.font = '50px "Segoe UI Emoji","Apple Color Emoji",sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(cfg.theme.friendEmoji, 0, 2);

        if (!hasKeyRef.current) {
          ctx.font = '22px "Segoe UI Emoji","Apple Color Emoji",sans-serif';
          ctx.fillText("🔒", 28, -26);
        } else if (wonRef.current) {
          ctx.font = '26px "Segoe UI Emoji","Apple Color Emoji",sans-serif';
          ctx.fillText("💖", 0, -46);
        }
        ctx.restore();
      }

      // Dibujar al héroe Dani con su cara recortada
      drawHeroDani(p, cfg, now);

      // Partículas
      for (const pt of particlesRef.current) {
        const alpha = 1 - pt.life / pt.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
      ctx.restore();

      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, [spawnBurst]);

  return (
    <main className="safe-screen flex flex-col gap-2 sm:gap-2.5 overflow-hidden bg-gradient-to-b from-sky-200 via-emerald-50 to-amber-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="aventura"
            levels={AVENTURA_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
        rightExtra={
          <button
            type="button"
            onClick={() => {
              playTap();
              initLevelState(activeConfigRef.current);
            }}
            aria-label="Reiniciar nivel"
            className="w-[64px] h-[64px] sm:w-[68px] sm:h-[68px] rounded-3xl bg-gradient-to-b from-amber-400 to-orange-500 border-4 border-white border-b-[6px] border-b-orange-700 shadow-lg flex items-center justify-center text-white active:translate-y-1 transition-transform"
          >
            <RotateCcw className="w-8 h-8" strokeWidth={2.8} />
          </button>
        }
      />

      {/* Barra de misión compacta: mundo, estrellas, llave y progreso hacia la meta */}
      <div className="shrink-0 flex items-center justify-between gap-2 flex-wrap px-1">
        <button
          type="button"
          onClick={() => {
            playTap();
            speak(currentConfig.objective);
          }}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border-2 border-white shadow-md active:scale-95 transition-transform"
        >
          <Volume2 className="w-5 h-5 text-sky-600 shrink-0" strokeWidth={2.7} />
          <span className="text-sm sm:text-base font-black text-slate-700">
            {currentConfig.theme.worldEmoji} {currentConfig.theme.name}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs sm:text-sm font-black tabular-nums">
            ⭐ {starsCollected}/{currentConfig.stars.length}
          </span>
          {currentConfig.keyPos && (
            <span
              className={`px-2 py-0.5 rounded-full text-xs sm:text-sm font-black ${
                hasKey
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-100 text-slate-400"
              }`}
            >
              {hasKey ? "🔑 ¡Lista!" : "🔑"}
            </span>
          )}
        </button>

        {/* Mini barra de avance hacia la meta */}
        <div className="flex items-center gap-2 flex-1 max-w-xs min-w-[140px]">
          <div className="flex-1 h-4 rounded-full bg-white/90 border-2 border-white shadow-inner overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-sky-400 to-amber-400 transition-all duration-200"
              style={{ width: `${Math.max(8, progressPct)}%` }}
            />
          </div>
          <span className="text-xl leading-none">
            {currentConfig.theme.friendEmoji}
          </span>
        </div>
      </div>

      {/* Escenario interactivo 2D + Controles multitáctiles gigantes */}
      <div
        ref={containerRef}
        className="relative flex-1 min-h-0 w-full rounded-[2.25rem] border-[6px] border-white shadow-2xl overflow-hidden bg-sky-200 select-none touch-none"
      >
        <canvas ref={canvasRef} className="block w-full h-full touch-none" />

        {/* Aviso si llega a la meta antes de recoger la llave */}
        {keyNotice && (
          <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-3xl bg-amber-400 border-4 border-white shadow-xl text-amber-950 text-base sm:text-xl font-black animate-bounce whitespace-nowrap">
            🔑 ¡Busca la llave dorada primero!
          </div>
        )}

        {/* Botones táctiles grandes Izquierda / Derecha (abajo izquierda) */}
        <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-20 flex items-center gap-3">
          <button
            type="button"
            aria-label="Mover a la izquierda"
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              inputRef.current.leftTouch = true;
              setLeftPressed(true);
            }}
            onPointerUp={() => {
              inputRef.current.leftTouch = false;
              setLeftPressed(false);
            }}
            onPointerCancel={() => {
              inputRef.current.leftTouch = false;
              setLeftPressed(false);
            }}
            className={`touch-none w-[78px] h-[78px] sm:w-[92px] sm:h-[92px] rounded-full border-4 border-white border-b-[7px] shadow-xl flex items-center justify-center text-white transition-transform ${
              leftPressed
                ? "bg-sky-600 border-b-sky-800 scale-95 translate-y-1"
                : "bg-sky-500/90 border-b-sky-700"
            }`}
          >
            <ArrowLeft className="w-11 h-11 sm:w-12 sm:h-12" strokeWidth={3.2} />
          </button>

          <button
            type="button"
            aria-label="Mover a la derecha"
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              inputRef.current.rightTouch = true;
              setRightPressed(true);
            }}
            onPointerUp={() => {
              inputRef.current.rightTouch = false;
              setRightPressed(false);
            }}
            onPointerCancel={() => {
              inputRef.current.rightTouch = false;
              setRightPressed(false);
            }}
            className={`touch-none w-[78px] h-[78px] sm:w-[92px] sm:h-[92px] rounded-full border-4 border-white border-b-[7px] shadow-xl flex items-center justify-center text-white transition-transform ${
              rightPressed
                ? "bg-sky-600 border-b-sky-800 scale-95 translate-y-1"
                : "bg-sky-500/90 border-b-sky-700"
            }`}
          >
            <ArrowRight className="w-11 h-11 sm:w-12 sm:h-12" strokeWidth={3.2} />
          </button>
        </div>

        {/* Botón táctil gigante SALTAR (abajo derecha, con doble salto) */}
        <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20">
          <button
            type="button"
            aria-label="Saltar"
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              setJumpPressed(true);
              requestJump();
            }}
            onPointerUp={() => setJumpPressed(false)}
            onPointerCancel={() => setJumpPressed(false)}
            className={`touch-none w-[90px] h-[90px] sm:w-[108px] sm:h-[108px] rounded-full border-4 border-white border-b-[8px] shadow-2xl flex flex-col items-center justify-center text-white transition-transform ${
              jumpPressed
                ? "bg-emerald-600 border-b-emerald-800 scale-95 translate-y-1"
                : "bg-gradient-to-b from-emerald-400 to-green-500 border-b-green-700"
            }`}
          >
            <ArrowUp className="w-11 h-11 sm:w-13 sm:h-13 -mb-1" strokeWidth={3.4} />
            <span className="text-[11px] sm:text-xs font-black tracking-wide">
              SALTAR
            </span>
          </button>
        </div>
      </div>

      <CelebrationOverlay
        visible={showVictory}
        starsEarned={earnedStars}
        emoji={currentConfig.theme.friendEmoji}
        level={currentConfig.level}
        totalLevels={AVENTURA_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < AVENTURA_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
