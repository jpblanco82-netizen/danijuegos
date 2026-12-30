"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDownWideNarrow, ArrowUpNarrowWide, Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import {
  ORDENAR_LEVELS,
  type OrdenarLevelConfig,
} from "@/lib/extraLevels";
import { NUMBER_WORDS } from "@/lib/levels";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playColorNote,
  playGentleTryAgain,
  playSuccess,
  playTap,
  playVictory,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt, celebrateBig } from "@/lib/confetti";

interface OrderCard {
  id: string;
  value: number;
  sizePx: number;
}

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildOrderRound(cfg: OrdenarLevelConfig): {
  cards: OrderCard[];
  expectedOrder: number[];
} {
  let values: number[];
  if (cfg.mode === "size") {
    values = Array.from({ length: cfg.itemCount }, (_, i) => i + 1);
  } else {
    const pool = Array.from({ length: cfg.maxNumber }, (_, i) => i + 1);
    values = shuffle(pool).slice(0, cfg.itemCount).sort((a, b) => a - b);
  }

  const expectedOrder =
    cfg.direction === "asc" ? [...values] : [...values].reverse();

  const minPx = 38;
  const maxPx = cfg.itemCount >= 5 ? 88 : 96;
  const orderedCards: OrderCard[] = values.map((val, idx) => {
    const ratio = cfg.itemCount > 1 ? idx / (cfg.itemCount - 1) : 0.5;
    return {
      id: `ord-${val}-${Math.random().toString(36).slice(2, 6)}`,
      value: val,
      sizePx: Math.round(minPx + ratio * (maxPx - minPx)),
    };
  });

  // Asegurar que salgan desordenadas
  const cards = shuffle(orderedCards);
  if (
    cards.length > 1 &&
    cards.every((c, idx) => c.value === expectedOrder[idx])
  ) {
    [cards[0], cards[cards.length - 1]] = [cards[cards.length - 1], cards[0]];
  }

  return { cards, expectedOrder };
}

export default function OrdenarGamePage() {
  const [level, setLevel] = useState(1);
  const [cards, setCards] = useState<OrderCard[]>([]);
  const [expectedOrder, setExpectedOrder] = useState<number[]>([]);
  const [placed, setPlaced] = useState<OrderCard[]>([]);
  const [wigglingId, setWigglingId] = useState<string | null>(null);
  const [roundStep, setRoundStep] = useState(0);
  const [showVictory, setShowVictory] = useState(false);

  const lockedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const currentConfig =
    ORDENAR_LEVELS.find((l) => l.level === level) ?? ORDENAR_LEVELS[0];

  const promptForConfig = useCallback((cfg: OrdenarLevelConfig): string => {
    if (cfg.mode === "size") {
      return cfg.direction === "asc"
        ? `Ordena los ${cfg.theme.plural} del más pequeño al más grande.`
        : `Ordena los ${cfg.theme.plural} del más grande al más pequeño.`;
    }
    return cfg.direction === "asc"
      ? "Toca los números del más pequeño al más grande."
      : "Toca los números del más grande al más pequeño.";
  }, []);

  const startLevel = useCallback(
    (nextLevel: number, shouldSpeak = true) => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      lockedRef.current = false;
      const cfg =
        ORDENAR_LEVELS.find((l) => l.level === nextLevel) ?? ORDENAR_LEVELS[0];
      const next = buildOrderRound(cfg);
      setLevel(cfg.level);
      setCards(next.cards);
      setExpectedOrder(next.expectedOrder);
      setPlaced([]);
      setWigglingId(null);
      setRoundStep(0);
      setShowVictory(false);
      if (shouldSpeak) {
        speak(`Nivel ${cfg.level}. ${promptForConfig(cfg)}`);
      }
    },
    [promptForConfig]
  );

  useEffect(() => {
    const suggested = getSuggestedLevel("ordenar", ORDENAR_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      stopSpeaking();
    };
  }, [startLevel]);

  const handleCardTap = (
    card: OrderCard,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (lockedRef.current) return;
    if (placed.some((p) => p.id === card.id)) return;

    const neededValue = expectedOrder[placed.length];
    if (card.value === neededValue) {
      const nextPlaced = [...placed, card];
      setPlaced(nextPlaced);
      playColorNote(nextPlaced.length - 1);

      const rect = event.currentTarget.getBoundingClientRect();
      burstConfettiAt(
        (rect.left + rect.width / 2) / window.innerWidth,
        (rect.top + rect.height / 2) / window.innerHeight
      );

      if (currentConfig.mode === "number" && NUMBER_WORDS[card.value]) {
        speak(NUMBER_WORDS[card.value]);
      }

      if (nextPlaced.length >= expectedOrder.length) {
        lockedRef.current = true;
        const nextStep = roundStep + 1;
        setRoundStep(nextStep);

        if (nextStep >= currentConfig.goalRounds) {
          completeLevel(
            "ordenar",
            currentConfig.level,
            currentConfig.starsReward,
            "orderingSolved"
          );
          timerRef.current = window.setTimeout(() => {
            playVictory();
            celebrateBig();
            speakDaniLevelWin(
              currentConfig.level,
              "¡Qué bien los has ordenado!",
              ORDENAR_LEVELS.length
            );
            setShowVictory(true);
          }, 520);
        } else {
          playSuccess();
          speak("¡Muy bien, Dani! ¡Orden perfecto!");
          timerRef.current = window.setTimeout(() => {
            lockedRef.current = false;
            const next = buildOrderRound(currentConfig);
            setCards(next.cards);
            setExpectedOrder(next.expectedOrder);
            setPlaced([]);
          }, 1200);
        }
      }
    } else {
      playGentleTryAgain();
      setWigglingId(card.id);
      window.setTimeout(() => setWigglingId(null), 460);
      speak(
        currentConfig.direction === "asc"
          ? "Busca primero el más pequeño."
          : "Busca primero el más grande."
      );
    }
  };

  return (
    <main className="safe-screen flex flex-col gap-2.5 sm:gap-3 overflow-hidden bg-gradient-to-br from-teal-100 via-sky-100 to-lime-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="ordenar"
            levels={ORDENAR_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
      />

      {/* Consigna + progreso */}
      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playTap();
            speak(promptForConfig(currentConfig));
          }}
          className="min-h-[60px] px-5 py-2 rounded-full bg-white/95 border-4 border-white border-b-[6px] border-b-teal-300 shadow-lg flex items-center gap-3 active:translate-y-0.5 transition-transform"
        >
          {currentConfig.direction === "asc" ? (
            <ArrowUpNarrowWide className="w-7 h-7 text-teal-600" strokeWidth={2.8} />
          ) : (
            <ArrowDownWideNarrow className="w-7 h-7 text-orange-500" strokeWidth={2.8} />
          )}
          <span className="text-lg sm:text-2xl font-black text-slate-700">
            {currentConfig.objective}
          </span>
          <Volume2 className="w-6 h-6 text-teal-500 animate-pulse-soft" strokeWidth={2.7} />
        </button>

        <div className="flex items-center gap-1 px-4 py-2 rounded-full bg-white/85 border-2 border-white shadow-sm">
          {Array.from({ length: currentConfig.goalRounds }).map((_, i) => (
            <span
              key={i}
              className={`text-xl sm:text-2xl transition-transform ${
                i < roundStep ? "scale-110" : "opacity-25 grayscale"
              }`}
            >
              ⭐
            </span>
          ))}
        </div>
      </div>

      {/* Podio superior donde se van colocando en orden */}
      <section className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 px-2">
        <div className="w-full max-w-5xl rounded-[2.5rem] bg-white/85 border-[6px] border-white shadow-xl p-4 sm:p-6 flex items-end justify-center gap-3 sm:gap-5">
          {Array.from({ length: currentConfig.itemCount }).map((_, idx) => {
            const placedCard = placed[idx];
            const isNextSlot = idx === placed.length;
            return (
              <div
                key={idx}
                className={`flex-1 max-w-[140px] h-28 sm:h-36 rounded-[1.75rem] border-4 flex flex-col items-center justify-center gap-1 transition-all ${
                  placedCard
                    ? `${currentConfig.theme.bgClass} border-emerald-400 shadow-lg animate-star-pop`
                    : isNextSlot
                      ? "bg-amber-50 border-dashed border-amber-400 animate-pulse-soft"
                      : "bg-slate-50 border-dashed border-slate-300"
                }`}
              >
                {placedCard ? (
                  currentConfig.mode === "size" ? (
                    <span
                      style={{ fontSize: `${placedCard.sizePx}px` }}
                      className="leading-none select-none drop-shadow-sm"
                    >
                      {currentConfig.theme.emoji}
                    </span>
                  ) : (
                    <span className="text-4xl sm:text-5xl font-black text-teal-800">
                      {placedCard.value}
                    </span>
                  )
                ) : (
                  <span className="text-2xl font-black text-slate-400">
                    {idx + 1}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Cartas desordenadas para elegir en orden */}
        <div className="w-full max-w-5xl flex items-center justify-center gap-3 sm:gap-5 flex-wrap">
          {cards.map((card) => {
            const isUsed = placed.some((p) => p.id === card.id);
            const isWiggling = wigglingId === card.id;
            return (
              <button
                key={card.id}
                type="button"
                disabled={isUsed}
                onClick={(e) => handleCardTap(card, e)}
                aria-label={
                  currentConfig.mode === "number"
                    ? `Número ${card.value}`
                    : `Tamaño ${card.value}`
                }
                className={`w-28 h-28 sm:w-36 sm:h-36 rounded-[2rem] border-[5px] border-white border-b-[9px] shadow-xl flex flex-col items-center justify-center transition-all ${
                  isUsed
                    ? "opacity-20 scale-90 bg-slate-200 border-b-slate-300"
                    : `${currentConfig.theme.bgClass} border-b-slate-300/90 active:translate-y-1.5 hover:scale-105`
                } ${isWiggling ? "animate-gentle-wiggle" : ""}`}
              >
                {currentConfig.mode === "size" ? (
                  <span
                    style={{ fontSize: `${card.sizePx}px` }}
                    className="leading-none select-none drop-shadow-sm"
                  >
                    {currentConfig.theme.emoji}
                  </span>
                ) : (
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-3xl leading-none">
                      {currentConfig.theme.emoji}
                    </span>
                    <span className="text-4xl sm:text-5xl font-black text-slate-800 leading-none">
                      {card.value}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <CelebrationOverlay
        visible={showVictory}
        starsEarned={currentConfig.starsReward}
        emoji={currentConfig.emoji}
        level={currentConfig.level}
        totalLevels={ORDENAR_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < ORDENAR_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
