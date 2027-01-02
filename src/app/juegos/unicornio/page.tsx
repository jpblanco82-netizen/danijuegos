"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { UnicornPetSvg, type UnicornMood } from "@/components/UnicornPetSvg";
import {
  UNICORN_LEVELS,
  type UnicornLevelConfig,
  type UnicornTaskKind,
} from "@/lib/levels";
import {
  DEFAULT_UNICORN_STATE,
  loadUnicornState,
  saveUnicornState,
  type UnicornAccessoryId,
  type UnicornRoomId,
  type UnicornState,
} from "@/lib/unicornStorage";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playLullaby,
  playMunch,
  playPop,
  playSparkle,
  playSuccess,
  playTap,
  playUnicornMagic,
  playVictory,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt, celebrateBig } from "@/lib/confetti";

type ActivePanel = "none" | "food" | "dress";

interface FloatingParticle {
  id: string;
  emoji: string;
  xPct: number;
  yPct: number;
}

interface BathBubble {
  id: string;
  xPct: number;
  yPct: number;
  size: number;
}

interface PlayToy {
  id: string;
  emoji: string;
  xPct: number;
  yPct: number;
}

const SNACKS = [
  { id: "fresa", emoji: "🍓", name: "Fresa mágica", speech: "¡Ñam ñam! ¡Qué rica la fresa, Dani!" },
  { id: "cupcake", emoji: "🧁", name: "Cupcake arcoíris", speech: "¡Mmm! ¡Me encanta el cupcake, Dani!" },
  { id: "manzana", emoji: "🍎", name: "Manzana crujiente", speech: "¡Ñam ñam! ¡Manzana dulce!" },
  { id: "zanahoria", emoji: "🥕", name: "Zanahoria dorada", speech: "¡Qué rica zanahoria, Dani!" },
];

const ACCESSORIES: Array<{ id: UnicornAccessoryId; emoji: string; name: string }> = [
  { id: "crown", emoji: "👑", name: "Corona real" },
  { id: "wings", emoji: "🦋", name: "Alas de hada" },
  { id: "glasses", emoji: "🕶️", name: "Gafas molonas" },
  { id: "bow", emoji: "🎀", name: "Lazo rosa" },
  { id: "flower", emoji: "🌸", name: "Flor mágica" },
  { id: "scarf", emoji: "🧣", name: "Bufanda calentita" },
  { id: "none", emoji: "✨", name: "Natural" },
];

const ROOM_STYLES: Record<
  UnicornRoomId,
  { bg: string; hill1: string; hill2: string; emoji: string; name: string }
> = {
  meadow: {
    bg: "from-sky-300 via-sky-200 to-amber-100",
    hill1: "#86EFAC",
    hill2: "#4ADE80",
    emoji: "🌈",
    name: "Prado Arcoíris",
  },
  forest: {
    bg: "from-emerald-200 via-teal-100 to-lime-100",
    hill1: "#6EE7B7",
    hill2: "#34D399",
    emoji: "🌸",
    name: "Bosque Mágico",
  },
  clouds: {
    bg: "from-pink-200 via-purple-100 to-sky-200",
    hill1: "#FFFFFF",
    hill2: "#F5D0FE",
    emoji: "☁️",
    name: "Nubes de Algodón",
  },
  castle: {
    bg: "from-violet-300 via-fuchsia-100 to-amber-100",
    hill1: "#DDD6FE",
    hill2: "#C084FC",
    emoji: "🏰",
    name: "Castillo Cristal",
  },
  starry: {
    bg: "from-indigo-400 via-purple-300 to-pink-200",
    hill1: "#A78BFA",
    hill2: "#7C3AED",
    emoji: "🌟",
    name: "Valle Estelar",
  },
};

const PET_PHRASES = [
  "¡Qué cosquillas, Dani!",
  "¡Te quiero mucho, Dani!",
  "¡Jiji! ¡Qué abrazos tan suaves!",
  "¡Eres mi mejor amigo, Dani!",
];

function createBathBubbles(): BathBubble[] {
  return [
    { id: "bb-1", xPct: 38, yPct: 44, size: 78 },
    { id: "bb-2", xPct: 54, yPct: 36, size: 84 },
    { id: "bb-3", xPct: 62, yPct: 54, size: 76 },
    { id: "bb-4", xPct: 45, yPct: 62, size: 82 },
    { id: "bb-5", xPct: 52, yPct: 50, size: 88 },
  ];
}

function createPlayToys(): PlayToy[] {
  const emojis = ["⭐", "🎈", "🌈"];
  return emojis.map((emoji, idx) => ({
    id: `toy-${Date.now()}-${idx}`,
    emoji,
    xPct: 18 + idx * 32 + (Math.random() * 8 - 4),
    yPct: 24 + (idx % 2) * 28,
  }));
}

export default function UnicornioGamePage() {
  const [level, setLevel] = useState(1);
  const [pet, setPet] = useState<UnicornState>(DEFAULT_UNICORN_STATE);
  const [activeMood, setActiveMood] = useState<UnicornMood | null>(null);
  const [activePanel, setActivePanel] = useState<ActivePanel>("none");
  const [isSleeping, setIsSleeping] = useState(false);
  const [bathBubbles, setBathBubbles] = useState<BathBubble[]>([]);
  const [playToys, setPlayToys] = useState<PlayToy[]>([]);
  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const [taskProgress, setTaskProgress] = useState<Record<UnicornTaskKind, number>>({
    feed: 0,
    bath: 0,
    play: 0,
    sleep: 0,
    pet: 0,
    dress: 0,
  });
  const [showVictory, setShowVictory] = useState(false);

  const moodTimerRef = useRef<number | null>(null);
  const sleepTimerRef = useRef<number | null>(null);
  const winTriggeredRef = useRef(false);

  const currentConfig: UnicornLevelConfig =
    UNICORN_LEVELS.find((l) => l.level === level) ?? UNICORN_LEVELS[0];

  const spawnParticles = useCallback((emoji: string, count = 4) => {
    const batch: FloatingParticle[] = Array.from({ length: count }, (_, i) => ({
      id: `pt-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`,
      emoji,
      xPct: 36 + Math.random() * 28,
      yPct: 32 + Math.random() * 26,
    }));
    setParticles((prev) => [...prev, ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((b) => b.id));
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 900);
  }, []);

  const flashMood = useCallback((mood: UnicornMood, ms = 1400) => {
    if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
    setActiveMood(mood);
    moodTimerRef.current = window.setTimeout(() => {
      setActiveMood(null);
    }, ms);
  }, []);

  const updatePet = useCallback((updater: (prev: UnicornState) => UnicornState) => {
    setPet((prev) => {
      const next = updater(prev);
      saveUnicornState(next);
      return next;
    });
  }, []);

  const startLevel = useCallback(
    (nextLevel: number, shouldSpeak = true) => {
      if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
      if (sleepTimerRef.current !== null) window.clearTimeout(sleepTimerRef.current);
      winTriggeredRef.current = false;

      const cfg =
        UNICORN_LEVELS.find((l) => l.level === nextLevel) ?? UNICORN_LEVELS[0];

      setLevel(cfg.level);
      setActiveMood(null);
      setActivePanel("none");
      setIsSleeping(false);
      setBathBubbles([]);
      setPlayToys([]);
      setShowVictory(false);
      setTaskProgress({
        feed: 0,
        bath: 0,
        play: 0,
        sleep: 0,
        pet: 0,
        dress: 0,
      });

      // Ajustar ligeramente la necesidad protagonista del nivel para que sea visualmente obvia
      updatePet((prev) => ({
        ...prev,
        room: cfg.roomHint,
        hunger: cfg.tasks.some((t) => t.kind === "feed") ? Math.min(prev.hunger, 58) : prev.hunger,
        clean: cfg.tasks.some((t) => t.kind === "bath") ? Math.min(prev.clean, 48) : prev.clean,
        fun: cfg.tasks.some((t) => t.kind === "play") ? Math.min(prev.fun, 58) : prev.fun,
        energy: cfg.tasks.some((t) => t.kind === "sleep") ? Math.min(prev.energy, 52) : prev.energy,
      }));

      if (shouldSpeak) {
        const spokenList = cfg.tasks.map((t) => t.label).join(" y ");
        speak(`Nivel ${cfg.level}, Dani. Cuida a tu unicornio: ${spokenList}.`);
      }
    },
    [updatePet]
  );

  useEffect(() => {
    const loaded = loadUnicornState();
    setPet(loaded);
    const suggested = getSuggestedLevel("unicornio", UNICORN_LEVELS.length);
    startLevel(suggested, true);

    return () => {
      if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
      if (sleepTimerRef.current !== null) window.clearTimeout(sleepTimerRef.current);
      stopSpeaking();
    };
  }, [startLevel]);

  // Registrar avance de misión y comprobar si se completó el nivel
  const recordTaskAction = useCallback(
    (kind: UnicornTaskKind) => {
      setTaskProgress((prev) => {
        const next = { ...prev, [kind]: prev[kind] + 1 };
        const allDone = currentConfig.tasks.every(
          (t) => next[t.kind] >= t.target
        );

        if (allDone && !winTriggeredRef.current) {
          winTriggeredRef.current = true;
          completeLevel(
            "unicornio",
            currentConfig.level,
            currentConfig.starsReward,
            "unicornioCared"
          );
          window.setTimeout(() => {
            playVictory();
            celebrateBig();
            speakDaniLevelWin(
              currentConfig.level,
              "¡Tu unicornio está súper feliz, Dani!"
            );
            setShowVictory(true);
          }, 680);
        }
        return next;
      });
    },
    [currentConfig]
  );

  // 1. Acariciar al unicornio directamente
  const handlePetUnicorn = () => {
    if (isSleeping) {
      // Despertar suavemente
      if (sleepTimerRef.current !== null) window.clearTimeout(sleepTimerRef.current);
      setIsSleeping(false);
      playUnicornMagic();
      speak("¡Buenos días, Dani!");
      return;
    }

    playUnicornMagic();
    flashMood("petted", 1200);
    spawnParticles("💖", 5);
    burstConfettiAt(0.5, 0.48);

    updatePet((prev) => ({
      ...prev,
      fun: Math.min(100, prev.fun + 10),
      hugs: prev.hugs + 1,
    }));

    const phrase = PET_PHRASES[Math.floor(Math.random() * PET_PHRASES.length)];
    speak(phrase);
    recordTaskAction("pet");
  };

  // 2. Dar de comer un snack mágico
  const handleFeedSnack = (snack: (typeof SNACKS)[number]) => {
    setIsSleeping(false);
    setActivePanel("none");
    playMunch();
    flashMood("eating", 1500);
    spawnParticles(snack.emoji, 4);
    spawnParticles("💖", 3);

    updatePet((prev) => ({
      ...prev,
      hunger: Math.min(100, prev.hunger + 28),
      energy: Math.min(100, prev.energy + 8),
    }));

    speak(snack.speech);
    recordTaskAction("feed");
  };

  // 3. Baño interactivo de burbujas
  const handleStartBath = () => {
    playTap();
    setIsSleeping(false);
    setActivePanel("none");
    setPlayToys([]);
    setBathBubbles(createBathBubbles());
    flashMood("bathing", 2400);
    speak("¡Toca las burbujas para bañar a tu unicornio, Dani!");
  };

  const handlePopBathBubble = (bubbleId: string) => {
    playPop();
    spawnParticles("✨", 2);
    setBathBubbles((prev) => {
      const remaining = prev.filter((b) => b.id !== bubbleId);
      if (remaining.length === 0) {
        playSuccess();
        burstConfettiAt(0.5, 0.5);
        flashMood("petted", 1400);
        updatePet((p) => ({ ...p, clean: 100 }));
        speak("¡Qué limpio y brillante está tu unicornio, Dani!");
        recordTaskAction("bath");
      } else {
        updatePet((p) => ({ ...p, clean: Math.min(98, p.clean + 12) }));
      }
      return remaining;
    });
  };

  // 4. Jugar con estrellas mágicas flotantes
  const handleStartPlay = () => {
    playSparkle();
    setIsSleeping(false);
    setActivePanel("none");
    setBathBubbles([]);
    setPlayToys(createPlayToys());
    flashMood("playing", 1800);
    speak("¡Toca las estrellas para jugar con tu unicornio, Dani!");
  };

  const handleCatchToy = (
    toy: PlayToy,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    playSparkle();
    burstConfettiAt(
      (rect.left + rect.width / 2) / window.innerWidth,
      (rect.top + rect.height / 2) / window.innerHeight
    );
    flashMood("playing", 1000);
    spawnParticles(toy.emoji, 3);

    updatePet((prev) => ({
      ...prev,
      fun: Math.min(100, prev.fun + 16),
      energy: Math.max(30, prev.energy - 4),
    }));

    setPlayToys((prev) => {
      const remaining = prev.filter((t) => t.id !== toy.id);
      if (remaining.length === 0) {
        playSuccess();
        speak("¡Qué divertido, Dani! ¡Me encanta jugar contigo!");
      }
      return remaining;
    });

    recordTaskAction("play");
  };

  // 5. Acostar a dormir con nana suave y cielo estrellado
  const handleSleepToggle = () => {
    setActivePanel("none");
    setBathBubbles([]);
    setPlayToys([]);

    if (isSleeping) {
      if (sleepTimerRef.current !== null) window.clearTimeout(sleepTimerRef.current);
      setIsSleeping(false);
      playUnicornMagic();
      speak("¡Buenos días, Dani!");
      return;
    }

    setIsSleeping(true);
    playLullaby();
    speak("¡Dulces sueños, unicornio!");

    sleepTimerRef.current = window.setTimeout(() => {
      updatePet((prev) => ({ ...prev, energy: 100 }));
      setIsSleeping(false);
      playSuccess();
      spawnParticles("🌟", 5);
      burstConfettiAt(0.5, 0.45);
      speak("¡Buenos días, Dani! ¡Qué bien he dormido!");
      recordTaskAction("sleep");
    }, 2400);
  };

  // 6. Vestir con accesorios mágicos
  const handleEquipAccessory = (acc: (typeof ACCESSORIES)[number]) => {
    setIsSleeping(false);
    setActivePanel("none");
    playUnicornMagic();
    flashMood("petted", 1400);
    spawnParticles("✨", 5);
    burstConfettiAt(0.5, 0.45);

    updatePet((prev) => ({
      ...prev,
      accessory: acc.id,
      fun: Math.min(100, prev.fun + 10),
    }));

    speak(
      acc.id === "none"
        ? "¡Mira qué natural y guapo, Dani!"
        : `¡Qué guapo con ${acc.name}, Dani!`
    );
    recordTaskAction("dress");
  };

  // Calcular estado de ánimo visible del unicornio
  const isDirty = pet.clean < 55 && bathBubbles.length === 0;
  const computedMood: UnicornMood = isSleeping
    ? "sleeping"
    : activeMood
      ? activeMood
      : bathBubbles.length > 0
        ? "bathing"
        : isDirty
          ? "muddy"
          : pet.hunger < 55
            ? "hungry"
            : pet.energy < 50
              ? "sleepy"
              : "happy";

  const roomStyle = ROOM_STYLES[pet.room] ?? ROOM_STYLES.meadow;

  // Globito de pensamiento amable si necesita algo
  const thoughtBubble = isSleeping
    ? null
    : pet.clean < 55
      ? "🫧"
      : pet.hunger < 55
        ? "🍓"
        : pet.energy < 50
          ? "🌙"
          : pet.fun < 55
            ? "🎾"
            : null;

  const statMeters = [
    { emoji: "🍓", val: pet.hunger, color: "from-rose-400 to-red-500" },
    { emoji: "🫧", val: pet.clean, color: "from-cyan-400 to-sky-500" },
    { emoji: "🎾", val: pet.fun, color: "from-amber-400 to-emerald-500" },
    { emoji: "🌙", val: pet.energy, color: "from-indigo-400 to-purple-500" },
  ];

  return (
    <main className="safe-screen flex flex-col gap-2.5 overflow-hidden bg-gradient-to-br from-fuchsia-100 via-sky-100 to-amber-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="unicornio"
            levels={UNICORN_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
      />

      {/* Checklist visual de misión del nivel actual */}
      <div className="shrink-0 flex items-center justify-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playTap();
            const spoken = currentConfig.tasks.map((t) => t.label).join(" y ");
            speak(`Nivel ${currentConfig.level}, Dani: ${spoken}.`);
          }}
          className="px-3.5 py-1.5 rounded-full bg-white/95 border-3 border-white shadow-md flex items-center gap-2 active:scale-95 transition-transform"
        >
          <Volume2 className="w-5 h-5 text-fuchsia-500" strokeWidth={2.7} />
          <div className="flex items-center gap-1.5 flex-wrap">
            {currentConfig.tasks.map((task) => {
              const doneVal = taskProgress[task.kind];
              const isDone = doneVal >= task.target;
              return (
                <span
                  key={task.kind}
                  className={`px-3 py-0.5 rounded-full text-sm sm:text-base font-black flex items-center gap-1 transition-all ${
                    isDone
                      ? "bg-emerald-400 text-white scale-105 shadow-xs"
                      : "bg-fuchsia-50 text-slate-700 border border-fuchsia-200"
                  }`}
                >
                  <span>{task.emoji}</span>
                  <span>
                    {isDone
                      ? "✓"
                      : `${Math.min(doneVal, task.target)}/${task.target}`}
                  </span>
                </span>
              );
            })}
          </div>
        </button>
      </div>

      {/* Habitación Mágica del Unicornio */}
      <section
        className={`relative flex-1 min-h-0 w-full max-w-5xl mx-auto rounded-[2.5rem] border-[6px] border-white shadow-2xl overflow-hidden transition-all duration-700 bg-gradient-to-b ${
          isSleeping
            ? "from-indigo-950 via-purple-950 to-slate-900"
            : roomStyle.bg
        }`}
      >
        {/* Fondo escénico (día vs noche mágica) */}
        <svg
          viewBox="0 0 900 480"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          {isSleeping ? (
            <>
              <circle cx="770" cy="84" r="42" fill="#FEF08A" />
              <circle cx="788" cy="76" r="36" fill="#1E1B4B" />
              <circle cx="130" cy="72" r="4" fill="#FEF08A" />
              <circle cx="240" cy="110" r="3" fill="#FFFFFF" />
              <circle cx="380" cy="58" r="5" fill="#FEF08A" />
              <circle cx="540" cy="96" r="3.5" fill="#FFFFFF" />
              <circle cx="660" cy="64" r="4.5" fill="#FEF08A" />
              <path d="M0 365 Q260 295 540 355 T900 340 V480 H0 Z" fill="#312E81" />
              <path d="M0 405 Q320 355 900 410 V480 H0 Z" fill="#1E1B4B" />
            </>
          ) : (
            <>
              {/* Arcoíris suave en el cielo */}
              <path d="M120 360 A330 280 0 0 1 780 360" fill="none" stroke="#F472B6" strokeWidth="18" opacity="0.24" />
              <path d="M142 360 A308 258 0 0 1 758 360" fill="none" stroke="#FACC15" strokeWidth="18" opacity="0.24" />
              <path d="M164 360 A286 236 0 0 1 736 360" fill="none" stroke="#38BDF8" strokeWidth="18" opacity="0.24" />
              {/* Nubes mullidas */}
              <g fill="#FFFFFF" opacity="0.78">
                <ellipse cx="155" cy="92" rx="64" ry="26" />
                <circle cx="132" cy="76" r="24" />
                <circle cx="176" cy="74" r="28" />
                <ellipse cx="735" cy="108" rx="68" ry="26" />
                <circle cx="712" cy="92" r="26" />
                <circle cx="758" cy="90" r="24" />
              </g>
              {/* Colinas del mundo mágico */}
              <path d="M0 350 Q240 270 520 345 T900 330 V480 H0 Z" fill={roomStyle.hill1} />
              <path d="M0 398 Q340 348 900 405 V480 H0 Z" fill={roomStyle.hill2} />
            </>
          )}
        </svg>

        {/* 4 Barras visuales de necesidades arriba */}
        <div className="relative z-10 px-3 sm:px-5 pt-3 grid grid-cols-4 gap-2 sm:gap-4 max-w-3xl mx-auto">
          {statMeters.map((m) => (
            <div
              key={m.emoji}
              className="px-2.5 py-1.5 rounded-2xl bg-white/85 backdrop-blur-xs border-2 border-white shadow-md flex items-center gap-2"
            >
              <span className="text-xl sm:text-2xl leading-none shrink-0">
                {m.emoji}
              </span>
              <div className="flex-1 h-3.5 sm:h-4 rounded-full bg-slate-200/80 overflow-hidden p-0.5">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${m.color} transition-all duration-500`}
                  style={{ width: `${Math.max(12, m.val)}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Botón pequeño para cambiar de escenario mágico */}
        <button
          type="button"
          onClick={() => {
            playTap();
            const order: UnicornRoomId[] = [
              "meadow",
              "forest",
              "clouds",
              "castle",
              "starry",
            ];
            const nextRoom =
              order[(order.indexOf(pet.room) + 1) % order.length];
            updatePet((prev) => ({ ...prev, room: nextRoom }));
            speak(ROOM_STYLES[nextRoom].name);
          }}
          aria-label="Cambiar escenario mágico"
          className="absolute top-16 sm:top-4 right-3 z-20 w-13 h-13 rounded-2xl bg-white/85 border-3 border-white shadow-md text-2xl flex items-center justify-center active:scale-90 transition-transform"
        >
          {roomStyle.emoji}
        </button>

        {/* Centro: El Unicornio Mágico de Dani (tocar = acariciar!) */}
        <div className="relative z-10 w-full h-[calc(100%-58px)] flex items-center justify-center">
          <button
            type="button"
            onClick={handlePetUnicorn}
            aria-label="Acariciar al unicornio de Dani"
            className="relative flex items-center justify-center focus:outline-none active:scale-95 transition-transform"
          >
            {/* Globito de pensamiento amable si quiere algo */}
            {thoughtBubble && (
              <div className="pointer-events-none absolute -top-2 -right-2 sm:right-2 z-20 w-16 h-16 rounded-full bg-white/95 border-4 border-fuchsia-200 shadow-xl flex items-center justify-center text-3xl animate-bounce">
                {thoughtBubble}
              </div>
            )}

            <UnicornPetSvg
              mood={computedMood}
              accessory={pet.accessory}
              isDirty={isDirty}
              isSparkling={pet.clean >= 90 && !isSleeping}
              className="w-60 h-56 sm:w-76 sm:h-72 drop-shadow-xl"
            />
          </button>

          {/* Burbujas de jabón interactivas durante el baño */}
          {bathBubbles.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => handlePopBathBubble(b.id)}
              aria-label="Explotar burbuja de jabón"
              style={{
                left: `${b.xPct}%`,
                top: `${b.yPct}%`,
                width: `${b.size}px`,
                height: `${b.size}px`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-30 rounded-full bg-gradient-to-br from-white/80 via-cyan-200/70 to-sky-400/65 border-4 border-white shadow-xl flex items-center justify-center text-3xl animate-pulse-soft active:scale-125 transition-transform"
            >
              🫧
            </button>
          ))}

          {/* Estrellas / globos flotantes interactivos al jugar */}
          {playToys.map((toy) => (
            <button
              key={toy.id}
              type="button"
              onClick={(e) => handleCatchToy(toy, e)}
              aria-label="Atrapar juguete mágico"
              style={{ left: `${toy.xPct}%`, top: `${toy.yPct}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-30 w-22 h-22 sm:w-24 sm:h-24 rounded-full bg-white/85 border-4 border-yellow-300 shadow-2xl flex items-center justify-center text-5xl animate-bounce active:scale-125 transition-transform"
            >
              {toy.emoji}
            </button>
          ))}

          {/* Partículas flotantes (corazones, fresas, estrellas) */}
          {particles.map((pt) => (
            <span
              key={pt.id}
              style={{ left: `${pt.xPct}%`, top: `${pt.yPct}%` }}
              className="pointer-events-none absolute z-30 text-4xl animate-float-up-fade"
            >
              {pt.emoji}
            </span>
          ))}
        </div>

        {/* Bandeja desplegable de Comida o Accesorios dentro del escenario */}
        {activePanel === "food" && (
          <div className="absolute bottom-3 inset-x-3 z-30 flex items-center justify-center">
            <div className="px-3 py-2 rounded-[2rem] bg-white/95 border-4 border-rose-200 shadow-2xl flex items-center gap-2.5 sm:gap-4 animate-star-pop">
              {SNACKS.map((snack) => (
                <button
                  key={snack.id}
                  type="button"
                  onClick={() => handleFeedSnack(snack)}
                  aria-label={snack.name}
                  className="w-[70px] h-[70px] sm:w-[78px] sm:h-[78px] rounded-2xl bg-gradient-to-b from-rose-50 to-amber-50 border-3 border-rose-200 border-b-[5px] border-b-rose-300 shadow-md text-4xl sm:text-5xl flex items-center justify-center active:translate-y-1 transition-transform"
                >
                  {snack.emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        {activePanel === "dress" && (
          <div className="absolute bottom-3 inset-x-3 z-30 flex items-center justify-center">
            <div className="px-3 py-2 rounded-[2rem] bg-white/95 border-4 border-purple-200 shadow-2xl flex items-center gap-2 sm:gap-3 overflow-x-auto max-w-full animate-star-pop">
              {ACCESSORIES.map((acc) => {
                const equipped = pet.accessory === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => handleEquipAccessory(acc)}
                    aria-label={acc.name}
                    className={`w-[64px] h-[64px] sm:w-[72px] sm:h-[72px] rounded-2xl border-3 border-b-[5px] text-3xl sm:text-4xl flex items-center justify-center shrink-0 active:translate-y-1 transition-all ${
                      equipped
                        ? "bg-amber-200 border-amber-400 border-b-amber-500 scale-105 ring-3 ring-yellow-300"
                        : "bg-purple-50 border-purple-200 border-b-purple-300"
                    }`}
                  >
                    {acc.emoji}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Dock inferior de 5 botones gigantes de cuidado Tamagotchi */}
      <nav
        aria-label="Cuidados del unicornio"
        className="shrink-0 w-full max-w-4xl mx-auto grid grid-cols-5 gap-2.5 sm:gap-4 pb-1"
      >
        <button
          type="button"
          onClick={() => {
            playTap();
            setActivePanel((p) => (p === "food" ? "none" : "food"));
          }}
          aria-label="Dar de comer"
          className={`h-[78px] sm:h-[86px] rounded-[1.75rem] bg-gradient-to-b from-rose-400 to-red-500 border-4 border-white border-b-[8px] border-b-red-700 shadow-xl flex flex-col items-center justify-center gap-0.5 text-white active:translate-y-1 transition-all ${
            activePanel === "food" ? "ring-4 ring-yellow-300 scale-105" : ""
          }`}
        >
          <span className="text-3xl sm:text-4xl leading-none">🍓</span>
          <span className="text-xs sm:text-sm font-black">Comer</span>
        </button>

        <button
          type="button"
          onClick={handleStartBath}
          aria-label="Bañar con burbujas"
          className={`h-[78px] sm:h-[86px] rounded-[1.75rem] bg-gradient-to-b from-cyan-400 to-sky-500 border-4 border-white border-b-[8px] border-b-sky-700 shadow-xl flex flex-col items-center justify-center gap-0.5 text-white active:translate-y-1 transition-all ${
            bathBubbles.length > 0 ? "ring-4 ring-yellow-300 scale-105" : ""
          }`}
        >
          <span className="text-3xl sm:text-4xl leading-none">🫧</span>
          <span className="text-xs sm:text-sm font-black">Bañar</span>
        </button>

        <button
          type="button"
          onClick={handleStartPlay}
          aria-label="Jugar con el unicornio"
          className={`h-[78px] sm:h-[86px] rounded-[1.75rem] bg-gradient-to-b from-amber-400 to-orange-500 border-4 border-white border-b-[8px] border-b-orange-700 shadow-xl flex flex-col items-center justify-center gap-0.5 text-white active:translate-y-1 transition-all ${
            playToys.length > 0 ? "ring-4 ring-yellow-300 scale-105" : ""
          }`}
        >
          <span className="text-3xl sm:text-4xl leading-none">🎾</span>
          <span className="text-xs sm:text-sm font-black">Jugar</span>
        </button>

        <button
          type="button"
          onClick={handleSleepToggle}
          aria-label={isSleeping ? "Despertar al unicornio" : "Dormir al unicornio"}
          className={`h-[78px] sm:h-[86px] rounded-[1.75rem] bg-gradient-to-b from-indigo-400 to-violet-600 border-4 border-white border-b-[8px] border-b-indigo-800 shadow-xl flex flex-col items-center justify-center gap-0.5 text-white active:translate-y-1 transition-all ${
            isSleeping ? "ring-4 ring-yellow-300 scale-105" : ""
          }`}
        >
          <span className="text-3xl sm:text-4xl leading-none">
            {isSleeping ? "☀️" : "🌙"}
          </span>
          <span className="text-xs sm:text-sm font-black">
            {isSleeping ? "Despertar" : "Dormir"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            playTap();
            setActivePanel((p) => (p === "dress" ? "none" : "dress"));
          }}
          aria-label="Vestir al unicornio"
          className={`h-[78px] sm:h-[86px] rounded-[1.75rem] bg-gradient-to-b from-fuchsia-400 to-pink-500 border-4 border-white border-b-[8px] border-b-pink-700 shadow-xl flex flex-col items-center justify-center gap-0.5 text-white active:translate-y-1 transition-all ${
            activePanel === "dress" ? "ring-4 ring-yellow-300 scale-105" : ""
          }`}
        >
          <span className="text-3xl sm:text-4xl leading-none">👑</span>
          <span className="text-xs sm:text-sm font-black">Vestir</span>
        </button>
      </nav>

      <CelebrationOverlay
        visible={showVictory}
        starsEarned={currentConfig.starsReward}
        emoji="🦄"
        level={currentConfig.level}
        totalLevels={UNICORN_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < UNICORN_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
