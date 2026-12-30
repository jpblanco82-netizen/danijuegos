"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import {
  LABERINTO_LEVELS,
  type LaberintoLevelConfig,
} from "@/lib/extraLevels";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playGentleTryAgain,
  playPop,
  playSparkle,
  playTap,
  playVictory,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt, celebrateBig } from "@/lib/confetti";

interface MazeCell {
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
}

interface MazeData {
  cols: number;
  rows: number;
  grid: MazeCell[][];
  starKeys: string[];
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Genera un laberinto perfecto (100% resoluble siempre) de forma determinista por nivel */
function generateMaze(
  cols: number,
  rows: number,
  seed: number,
  bonusStars: number
): MazeData {
  const rand = mulberry32(seed);
  const grid: MazeCell[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      top: true,
      right: true,
      bottom: true,
      left: true,
    }))
  );
  const visited: boolean[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => false)
  );

  const stack: Array<{ r: number; c: number }> = [{ r: 0, c: 0 }];
  visited[0][0] = true;

  const dirs = [
    { dr: -1, dc: 0, wall: "top" as const, opp: "bottom" as const },
    { dr: 0, dc: 1, wall: "right" as const, opp: "left" as const },
    { dr: 1, dc: 0, wall: "bottom" as const, opp: "top" as const },
    { dr: 0, dc: -1, wall: "left" as const, opp: "right" as const },
  ];

  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const neighbors = dirs
      .map((d) => ({ ...d, nr: cur.r + d.dr, nc: cur.c + d.dc }))
      .filter(
        (n) =>
          n.nr >= 0 &&
          n.nr < rows &&
          n.nc >= 0 &&
          n.nc < cols &&
          !visited[n.nr][n.nc]
      );

    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const pick = neighbors[Math.floor(rand() * neighbors.length)];
      grid[cur.r][cur.c][pick.wall] = false;
      grid[pick.nr][pick.nc][pick.opp] = false;
      visited[pick.nr][pick.nc] = true;
      stack.push({ r: pick.nr, c: pick.nc });
    }
  }

  // Colocar estrellas decorativas en celdas interiores aleatorias
  const candidates: string[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r === 0 && c === 0) || (r === rows - 1 && c === cols - 1)) continue;
      candidates.push(`${r}-${c}`);
    }
  }
  const starKeys: string[] = [];
  for (let i = 0; i < bonusStars && candidates.length > 0; i++) {
    const pickIdx = Math.floor(rand() * candidates.length);
    starKeys.push(candidates.splice(pickIdx, 1)[0]);
  }

  return { cols, rows, grid, starKeys };
}

export default function LaberintoGamePage() {
  const [level, setLevel] = useState(1);
  const [pos, setPos] = useState({ r: 0, c: 0 });
  const [visitedTrail, setVisitedTrail] = useState<string[]>(["0-0"]);
  const [collectedStars, setCollectedStars] = useState<string[]>([]);
  const [bumping, setBumping] = useState(false);
  const [showVictory, setShowVictory] = useState(false);

  const isDraggingRef = useRef(false);
  const wonRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const currentConfig: LaberintoLevelConfig =
    LABERINTO_LEVELS.find((l) => l.level === level) ?? LABERINTO_LEVELS[0];

  const maze = useMemo(
    () =>
      generateMaze(
        currentConfig.cols,
        currentConfig.rows,
        currentConfig.seed,
        currentConfig.bonusStars
      ),
    [currentConfig]
  );

  const startLevel = useCallback((nextLevel: number, shouldSpeak = true) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    wonRef.current = false;
    const cfg =
      LABERINTO_LEVELS.find((l) => l.level === nextLevel) ?? LABERINTO_LEVELS[0];
    setLevel(cfg.level);
    setPos({ r: 0, c: 0 });
    setVisitedTrail(["0-0"]);
    setCollectedStars([]);
    setBumping(false);
    setShowVictory(false);
    if (shouldSpeak) {
      speak(`Nivel ${cfg.level}. ${cfg.objective}.`);
    }
  }, []);

  useEffect(() => {
    const suggested = getSuggestedLevel("laberinto", LABERINTO_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      stopSpeaking();
    };
  }, [startLevel]);

  const tryMove = useCallback(
    (dr: number, dc: number, silentWall = false) => {
      if (wonRef.current) return;
      const cell = maze.grid[pos.r]?.[pos.c];
      if (!cell) return;

      const blocked =
        (dr === -1 && cell.top) ||
        (dr === 1 && cell.bottom) ||
        (dc === -1 && cell.left) ||
        (dc === 1 && cell.right);

      if (blocked) {
        if (!silentWall) {
          playGentleTryAgain();
          setBumping(true);
          window.setTimeout(() => setBumping(false), 320);
        }
        return;
      }

      const nr = pos.r + dr;
      const nc = pos.c + dc;
      if (nr < 0 || nr >= maze.rows || nc < 0 || nc >= maze.cols) return;

      const key = `${nr}-${nc}`;
      setPos({ r: nr, c: nc });
      setVisitedTrail((prev) => (prev.includes(key) ? prev : [...prev, key]));

      if (maze.starKeys.includes(key) && !collectedStars.includes(key)) {
        setCollectedStars((prev) => [...prev, key]);
        playSparkle();
        burstConfettiAt(0.5, 0.45);
      } else {
        playPop();
      }

      if (nr === maze.rows - 1 && nc === maze.cols - 1) {
        wonRef.current = true;
        completeLevel(
          "laberinto",
          currentConfig.level,
          currentConfig.starsReward,
          "mazesSolved"
        );
        timerRef.current = window.setTimeout(() => {
          playVictory();
          celebrateBig();
          speakDaniLevelWin(
            currentConfig.level,
            `¡El ${currentConfig.theme.heroName} llegó hasta ${currentConfig.theme.goalName}!`,
            LABERINTO_LEVELS.length
          );
          setShowVictory(true);
        }, 420);
      }
    },
    [maze, pos, collectedStars, currentConfig]
  );

  // Soporte de teclas de flecha para probar en PC
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp") tryMove(-1, 0);
      else if (e.key === "ArrowDown") tryMove(1, 0);
      else if (e.key === "ArrowLeft") tryMove(0, -1);
      else if (e.key === "ArrowRight") tryMove(0, 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tryMove]);

  const moveTowardCell = useCallback(
    (r: number, c: number, isDrag = false) => {
      const dr = r - pos.r;
      const dc = c - pos.c;
      if (Math.abs(dr) + Math.abs(dc) === 1) {
        tryMove(dr, dc, isDrag);
      }
    },
    [pos, tryMove]
  );

  const handleBoardPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const el = document.elementFromPoint(event.clientX, event.clientY);
    const cellEl = el?.closest("[data-maze-cell]") as HTMLElement | null;
    if (!cellEl) return;
    const r = Number(cellEl.dataset.row);
    const c = Number(cellEl.dataset.col);
    if (Number.isInteger(r) && Number.isInteger(c)) {
      moveTowardCell(r, c, true);
    }
  };

  const denseMaze = maze.cols >= 9;

  return (
    <main
      className={`safe-screen flex flex-col gap-2 sm:gap-2.5 overflow-hidden bg-gradient-to-br ${currentConfig.theme.bgClass}`}
    >
      <GameHeader
        centerContent={
          <LevelBar
            gameId="laberinto"
            levels={LABERINTO_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
        rightExtra={
          <button
            type="button"
            onClick={() => {
              playTap();
              startLevel(level, false);
            }}
            aria-label="Reiniciar laberinto"
            className="w-[62px] h-[62px] sm:w-[66px] sm:h-[66px] rounded-3xl bg-gradient-to-b from-amber-300 to-orange-400 border-4 border-white border-b-[6px] border-b-orange-600 shadow-lg flex items-center justify-center text-white active:translate-y-1 transition-transform"
          >
            <RotateCcw className="w-8 h-8" strokeWidth={2.8} />
          </button>
        }
      />

      {/* Consigna */}
      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playTap();
            speak(currentConfig.objective);
          }}
          className="px-5 py-1.5 rounded-full bg-white/95 border-3 border-white shadow-md flex items-center gap-2.5 active:scale-95 transition-transform"
        >
          <span className="text-2xl">{currentConfig.theme.heroEmoji}</span>
          <span className="text-base sm:text-xl font-black text-slate-700">
            {currentConfig.objective}
          </span>
          <span className="text-2xl">{currentConfig.theme.goalEmoji}</span>
          <Volume2 className="w-5 h-5 text-emerald-500" strokeWidth={2.7} />
        </button>
      </div>

      {/* Área principal: Laberinto + Cruceta grande para tablet */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row items-center justify-center gap-3 sm:gap-5 px-1">
        {/* Tablero del laberinto (permite arrastrar con el dedo o tocar casillas) */}
        <div
          onPointerMove={handleBoardPointerMove}
          onPointerUp={() => {
            isDraggingRef.current = false;
          }}
          onPointerCancel={() => {
            isDraggingRef.current = false;
          }}
          onPointerLeave={() => {
            isDraggingRef.current = false;
          }}
          className="w-full max-w-[600px] h-full max-h-[470px] rounded-[2rem] bg-white p-3 sm:p-4 border-[6px] border-white shadow-2xl flex items-center justify-center touch-none"
        >
          <div
            className="w-full h-full grid rounded-2xl overflow-hidden border-[5px] border-slate-700"
            style={{
              gridTemplateColumns: `repeat(${maze.cols}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${maze.rows}, minmax(0, 1fr))`,
            }}
          >
            {maze.grid.map((row, r) =>
              row.map((cell, c) => {
                const key = `${r}-${c}`;
                const isHero = pos.r === r && pos.c === c;
                const isGoal = r === maze.rows - 1 && c === maze.cols - 1;
                const hasStar =
                  maze.starKeys.includes(key) && !collectedStars.includes(key);
                const isTrail = visitedTrail.includes(key);
                const isAdjacentOpen =
                  Math.abs(r - pos.r) + Math.abs(c - pos.c) === 1 &&
                  !(
                    (r < pos.r && maze.grid[pos.r][pos.c].top) ||
                    (r > pos.r && maze.grid[pos.r][pos.c].bottom) ||
                    (c < pos.c && maze.grid[pos.r][pos.c].left) ||
                    (c > pos.c && maze.grid[pos.r][pos.c].right)
                  );

                return (
                  <div
                    key={key}
                    data-maze-cell="true"
                    data-row={r}
                    data-col={c}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      isDraggingRef.current = true;
                      moveTowardCell(r, c, false);
                    }}
                    className={`relative flex items-center justify-center select-none transition-colors ${
                      currentConfig.theme.pathClass
                    } ${isTrail ? "ring-inset" : ""} ${
                      isAdjacentOpen ? "cursor-pointer" : ""
                    }`}
                    style={{
                      borderTop: cell.top ? "4px solid #334155" : "1px solid rgba(148,163,184,0.18)",
                      borderRight: cell.right ? "4px solid #334155" : "1px solid rgba(148,163,184,0.18)",
                      borderBottom: cell.bottom ? "4px solid #334155" : "1px solid rgba(148,163,184,0.18)",
                      borderLeft: cell.left ? "4px solid #334155" : "1px solid rgba(148,163,184,0.18)",
                    }}
                  >
                    {isTrail && !isHero && !isGoal && (
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-300/80" />
                    )}

                    {isAdjacentOpen && !isGoal && !hasStar && (
                      <span className="w-4 h-4 rounded-full bg-emerald-400/40 animate-pulse-soft" />
                    )}

                    {hasStar && !isHero && (
                      <span
                        className={`leading-none animate-pulse-soft ${
                          denseMaze ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"
                        }`}
                      >
                        ⭐
                      </span>
                    )}

                    {isGoal && !isHero && (
                      <span
                        className={`leading-none animate-bounce ${
                          denseMaze ? "text-2xl sm:text-3xl" : "text-4xl sm:text-5xl"
                        }`}
                      >
                        {currentConfig.theme.goalEmoji}
                      </span>
                    )}

                    {isHero && (
                      <span
                        className={`leading-none drop-shadow-md ${
                          denseMaze ? "text-2xl sm:text-3xl" : "text-4xl sm:text-5xl"
                        } ${bumping ? "animate-gentle-wiggle" : "animate-star-pop"}`}
                      >
                        {currentConfig.theme.heroEmoji}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Cruceta táctil gigante para tablet */}
        <aside className="shrink-0 grid grid-cols-3 gap-2 p-3 rounded-[2rem] bg-white/85 border-4 border-white shadow-xl">
          <div />
          <button
            type="button"
            onClick={() => tryMove(-1, 0)}
            aria-label="Mover arriba"
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-b from-sky-400 to-blue-500 border-4 border-white border-b-[7px] border-b-blue-700 text-white shadow-lg flex items-center justify-center active:translate-y-1 transition-transform"
          >
            <ArrowUp className="w-9 h-9" strokeWidth={3.2} />
          </button>
          <div />

          <button
            type="button"
            onClick={() => tryMove(0, -1)}
            aria-label="Mover izquierda"
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-b from-emerald-400 to-green-500 border-4 border-white border-b-[7px] border-b-green-700 text-white shadow-lg flex items-center justify-center active:translate-y-1 transition-transform"
          >
            <ArrowLeft className="w-9 h-9" strokeWidth={3.2} />
          </button>
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-amber-100 border-2 border-amber-200 flex items-center justify-center text-3xl">
            {currentConfig.theme.heroEmoji}
          </div>
          <button
            type="button"
            onClick={() => tryMove(0, 1)}
            aria-label="Mover derecha"
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-b from-emerald-400 to-green-500 border-4 border-white border-b-[7px] border-b-green-700 text-white shadow-lg flex items-center justify-center active:translate-y-1 transition-transform"
          >
            <ArrowRight className="w-9 h-9" strokeWidth={3.2} />
          </button>

          <div />
          <button
            type="button"
            onClick={() => tryMove(1, 0)}
            aria-label="Mover abajo"
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-b from-sky-400 to-blue-500 border-4 border-white border-b-[7px] border-b-blue-700 text-white shadow-lg flex items-center justify-center active:translate-y-1 transition-transform"
          >
            <ArrowDown className="w-9 h-9" strokeWidth={3.2} />
          </button>
          <div />
        </aside>
      </div>

      <CelebrationOverlay
        visible={showVictory}
        starsEarned={currentConfig.starsReward}
        emoji={currentConfig.emoji}
        level={currentConfig.level}
        totalLevels={LABERINTO_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < LABERINTO_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
