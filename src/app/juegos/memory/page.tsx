"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, Sparkles, Volume2 } from "lucide-react";
import { GameHeader } from "@/components/GameHeader";
import { LevelBar } from "@/components/LevelBar";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { DinoSvg, type DinoKind } from "@/components/DinoSvg";
import { MEMORY_LEVELS, type MemoryLevelConfig } from "@/lib/levels";
import { completeLevel, getSuggestedLevel } from "@/lib/storage";
import {
  playFlip,
  playGentleTryAgain,
  playSuccess,
  playTap,
  playVictory,
  speak,
  speakDaniLevelWin,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt, celebrateBig } from "@/lib/confetti";

interface CardState {
  uid: string;
  itemId: string;
  name: string;
  emoji?: string;
  dino?: DinoKind;
  bgClass: string;
  flipped: boolean;
  matched: boolean;
  wiggling: boolean;
}

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDeck(config: MemoryLevelConfig): CardState[] {
  const doubled: CardState[] = config.items.flatMap((item) => [
    {
      uid: `${item.id}-a-${Math.random().toString(36).slice(2, 7)}`,
      itemId: item.id,
      name: item.name,
      emoji: item.emoji,
      dino: item.dino,
      bgClass: item.bgClass,
      flipped: false,
      matched: false,
      wiggling: false,
    },
    {
      uid: `${item.id}-b-${Math.random().toString(36).slice(2, 7)}`,
      itemId: item.id,
      name: item.name,
      emoji: item.emoji,
      dino: item.dino,
      bgClass: item.bgClass,
      flipped: false,
      matched: false,
      wiggling: false,
    },
  ]);

  return shuffle(doubled);
}

export default function MemoryGamePage() {
  const [level, setLevel] = useState(1);
  const [cards, setCards] = useState<CardState[]>([]);
  const [selectedUids, setSelectedUids] = useState<string[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const currentConfig =
    MEMORY_LEVELS.find((l) => l.level === level) ?? MEMORY_LEVELS[0];

  const clearPendingTimeout = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const startLevel = useCallback(
    (nextLevel: number, shouldSpeak = true) => {
      clearPendingTimeout();
      const cfg =
        MEMORY_LEVELS.find((l) => l.level === nextLevel) ?? MEMORY_LEVELS[0];
      setLevel(cfg.level);
      setCards(buildDeck(cfg));
      setSelectedUids([]);
      setIsChecking(false);
      setShowVictory(false);
      if (shouldSpeak) {
        speak(`Nivel ${cfg.level}: ${cfg.title}. ${cfg.objective}.`);
      }
    },
    [clearPendingTimeout]
  );

  useEffect(() => {
    const suggested = getSuggestedLevel("memory", MEMORY_LEVELS.length);
    startLevel(suggested, true);
    return () => {
      clearPendingTimeout();
      stopSpeaking();
    };
  }, [startLevel, clearPendingTimeout]);

  const handleCardTap = (
    card: CardState,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (isChecking || card.flipped || card.matched) return;

    playFlip();
    speak(card.name);

    const nextCards = cards.map((c) =>
      c.uid === card.uid ? { ...c, flipped: true } : c
    );
    const nextSelected = [...selectedUids, card.uid];

    setCards(nextCards);
    setSelectedUids(nextSelected);

    if (nextSelected.length < 2) return;

    setIsChecking(true);
    const [firstUid, secondUid] = nextSelected;
    const firstCard = nextCards.find((c) => c.uid === firstUid);
    const secondCard = nextCards.find((c) => c.uid === secondUid);

    if (!firstCard || !secondCard) {
      setIsChecking(false);
      setSelectedUids([]);
      return;
    }

    if (firstCard.itemId === secondCard.itemId) {
      const rect = event.currentTarget.getBoundingClientRect();
      const xRatio = (rect.left + rect.width / 2) / window.innerWidth;
      const yRatio = (rect.top + rect.height / 2) / window.innerHeight;

      timeoutRef.current = window.setTimeout(() => {
        playSuccess();
        burstConfettiAt(xRatio, yRatio);

        const matchedCards = nextCards.map((c) =>
          c.uid === firstUid || c.uid === secondUid ? { ...c, matched: true } : c
        );
        setCards(matchedCards);
        setSelectedUids([]);
        setIsChecking(false);

        const allMatched = matchedCards.every((c) => c.matched);
        if (allMatched) {
          completeLevel(
            "memory",
            currentConfig.level,
            currentConfig.starsReward,
            "memoryWins"
          );
          timeoutRef.current = window.setTimeout(() => {
            playVictory();
            celebrateBig();
            speakDaniLevelWin(currentConfig.level);
            setShowVictory(true);
          }, 420);
        } else {
          speak(`¡Muy bien, Dani! ¡Pareja de ${firstCard.name}!`);
        }
      }, 320);
    } else {
      timeoutRef.current = window.setTimeout(() => {
        playGentleTryAgain();
        setCards((prev) =>
          prev.map((c) =>
            c.uid === firstUid || c.uid === secondUid
              ? { ...c, wiggling: true }
              : c
          )
        );

        timeoutRef.current = window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.uid === firstUid || c.uid === secondUid
                ? { ...c, flipped: false, wiggling: false }
                : c
            )
          );
          setSelectedUids([]);
          setIsChecking(false);
        }, 580);
      }, 650);
    }
  };

  const matchedPairs = Math.floor(cards.filter((c) => c.matched).length / 2);
  const compactCards = currentConfig.pairs >= 6;

  return (
    <main className="safe-screen flex flex-col gap-2.5 sm:gap-3 overflow-hidden bg-gradient-to-br from-emerald-100 via-sky-100 to-amber-100">
      <GameHeader
        centerContent={
          <LevelBar
            gameId="memory"
            levels={MEMORY_LEVELS}
            currentLevel={level}
            onSelectLevel={(nextLvl) => startLevel(nextLvl, true)}
          />
        }
        rightExtra={
          <button
            type="button"
            onClick={() => {
              playTap();
              startLevel(level, true);
            }}
            aria-label="Barajar de nuevo"
            className="w-[68px] h-[68px] rounded-3xl bg-gradient-to-b from-amber-300 to-orange-400 border-4 border-white border-b-[6px] border-b-orange-600 shadow-lg flex items-center justify-center text-white active:translate-y-1 transition-transform"
          >
            <RotateCcw className="w-9 h-9" strokeWidth={2.8} />
          </button>
        }
      />

      {/* Objetivo visual del nivel */}
      <div className="shrink-0 flex items-center justify-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => {
            playTap();
            speak(
              `Nivel ${currentConfig.level}: ${currentConfig.title}. ${currentConfig.objective}.`
            );
          }}
          className="px-5 py-2 rounded-full bg-white/90 border-3 border-white shadow-md flex items-center gap-2.5 active:scale-95 transition-transform"
        >
          <span className="text-2xl">{currentConfig.emoji}</span>
          <span className="text-lg sm:text-xl font-black text-slate-700">
            {currentConfig.objective}
          </span>
          <Volume2 className="w-6 h-6 text-emerald-500" strokeWidth={2.6} />
        </button>

        <div className="flex items-center gap-1 px-4 py-2 rounded-full bg-white/80 border-2 border-white shadow-sm">
          {Array.from({ length: currentConfig.pairs }).map((_, i) => (
            <span
              key={i}
              className={`text-xl sm:text-2xl transition-transform ${
                i < matchedPairs ? "scale-110" : "opacity-25 grayscale"
              }`}
            >
              ⭐
            </span>
          ))}
        </div>
      </div>

      {/* Tablero adaptable */}
      <section className="flex-1 min-h-0 w-full mx-auto flex items-center justify-center py-1">
        <div
          className={`w-full h-full grid gap-2.5 sm:gap-4 ${currentConfig.gridClass}`}
        >
          {cards.map((card) => {
            const isRevealed = card.flipped || card.matched;
            return (
              <button
                key={card.uid}
                type="button"
                onClick={(e) => handleCardTap(card, e)}
                aria-label={isRevealed ? card.name : "Carta oculta"}
                className={`perspective-1000 w-full h-full min-h-[72px] focus:outline-none ${
                  card.wiggling ? "animate-gentle-wiggle" : ""
                }`}
              >
                <div
                  className={`relative w-full h-full preserve-3d transition-transform duration-500 ${
                    isRevealed ? "rotate-y-180" : ""
                  }`}
                >
                  <div
                    className={`absolute inset-0 backface-hidden rounded-[1.75rem] bg-gradient-to-br ${currentConfig.cardBackGradient} border-[5px] border-white border-b-[8px] border-b-black/20 shadow-lg flex items-center justify-center active:scale-95 transition-transform`}
                  >
                    <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-white/25 border-4 border-white/50 flex items-center justify-center">
                      <Sparkles
                        className="w-7 h-7 sm:w-9 sm:h-9 text-white"
                        strokeWidth={2.5}
                      />
                    </div>
                  </div>

                  <div
                    className={`absolute inset-0 backface-hidden rotate-y-180 rounded-[1.75rem] ${card.bgClass} border-[5px] ${
                      card.matched
                        ? "border-emerald-400 ring-4 ring-emerald-300/60 scale-[0.98]"
                        : "border-white"
                    } border-b-[8px] border-b-slate-300/80 shadow-lg flex items-center justify-center p-1.5 transition-all`}
                  >
                    {card.dino ? (
                      <DinoSvg
                        kind={card.dino}
                        className={
                          compactCards
                            ? "w-14 h-14 sm:w-20 sm:h-20 drop-shadow-sm"
                            : "w-20 h-20 sm:w-28 sm:h-28 drop-shadow-sm"
                        }
                      />
                    ) : (
                      <span
                        className={`leading-none drop-shadow-sm ${
                          currentConfig.pairs >= 8
                            ? "text-4xl sm:text-6xl"
                            : compactCards
                              ? "text-5xl sm:text-7xl"
                              : "text-6xl sm:text-8xl"
                        }`}
                      >
                        {card.emoji}
                      </span>
                    )}

                    {card.matched && (
                      <span className="absolute top-1.5 right-2 text-xl sm:text-2xl animate-star-pop">
                        ⭐
                      </span>
                    )}
                  </div>
                </div>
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
        totalLevels={MEMORY_LEVELS.length}
        onPlayAgain={() => startLevel(level, true)}
        onNextLevel={
          level < MEMORY_LEVELS.length
            ? () => startLevel(level + 1, true)
            : undefined
        }
      />
    </main>
  );
}
