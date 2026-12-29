/* eslint-disable @next/next/no-img-element */
"use client";

interface DaniAvatarProps {
  size?: "sm" | "md" | "lg" | "xl";
  mood?: "happy" | "celebrate" | "cheer";
  showCrown?: boolean;
  badgeEmoji?: string;
}

const SIZE_CLASSES: Record<NonNullable<DaniAvatarProps["size"]>, string> = {
  sm: "w-14 h-14 border-[3px]",
  md: "w-16 h-16 sm:w-18 sm:h-18 border-4",
  lg: "w-28 h-28 sm:w-32 sm:h-32 border-[6px]",
  xl: "w-36 h-36 sm:w-40 sm:h-40 border-[7px]",
};

export function DaniAvatar({
  size = "md",
  mood = "happy",
  showCrown = false,
  badgeEmoji,
}: DaniAvatarProps) {
  const isCelebrate = mood === "celebrate";
  const animClass =
    mood === "celebrate"
      ? "animate-dani-dance"
      : mood === "cheer"
        ? "animate-star-pop"
        : "animate-dani-hop";

  return (
    <div className="relative inline-flex items-center justify-center shrink-0 select-none">
      {/* Rayos dorados giratorios en celebración */}
      {isCelebrate && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 rounded-full opacity-75 animate-rays-spin"
          style={{
            background:
              "repeating-conic-gradient(from 0deg, rgba(250, 204, 21, 0.55) 0deg 18deg, rgba(255, 255, 255, 0) 18deg 36deg)",
            maskImage: "radial-gradient(circle, black 35%, transparent 72%)",
            WebkitMaskImage: "radial-gradient(circle, black 35%, transparent 72%)",
          }}
        />
      )}

      {/* Destellos flotantes en celebración */}
      {isCelebrate && (
        <>
          <span className="pointer-events-none absolute -top-3 -left-4 text-3xl animate-pulse-soft z-20">
            ✨
          </span>
          <span
            className="pointer-events-none absolute -top-2 -right-5 text-3xl animate-pulse-soft z-20"
            style={{ animationDelay: "0.4s" }}
          >
            🌟
          </span>
          <span
            className="pointer-events-none absolute -bottom-2 -left-4 text-2xl animate-pulse-soft z-20"
            style={{ animationDelay: "0.8s" }}
          >
            🎉
          </span>
        </>
      )}

      {/* Corona sobre la cabeza en hitos y campeón */}
      {showCrown && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 text-5xl drop-shadow-md z-30 animate-bounce"
        >
          👑
        </span>
      )}

      {/* Medallón con el avatar de Dani */}
      <div
        className={`relative z-10 rounded-full overflow-hidden border-white bg-gradient-to-b from-amber-200 to-sky-200 shadow-xl ${SIZE_CLASSES[size]} ${
          isCelebrate ? "ring-[6px] ring-yellow-300/90" : "ring-4 ring-amber-300/70"
        } ${animClass}`}
      >
        <img
          src="/dani-avatar.png"
          alt="Avatar de Dani"
          draggable={false}
          className="w-full h-full object-cover object-[50%_20%]"
        />
      </div>

      {/* Insignia temática del nivel en la esquina inferior derecha */}
      {badgeEmoji && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-2 z-20 w-12 h-12 rounded-full bg-white border-4 border-amber-300 shadow-lg flex items-center justify-center text-2xl animate-star-pop"
        >
          {badgeEmoji}
        </span>
      )}
    </div>
  );
}
