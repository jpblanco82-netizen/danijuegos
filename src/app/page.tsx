/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Lock, Volume2, VolumeX } from "lucide-react";
import { StarCounter } from "@/components/StarCounter";
import { AdultModeModal } from "@/components/AdultModeModal";
import { StickerAlbumModal } from "@/components/StickerAlbumModal";
import { DaniAvatar } from "@/components/DaniAvatar";
import { UnicornPetSvg } from "@/components/UnicornPetSvg";
import {
  getProgress,
  getTotalLevelsForGame,
  setMuted,
  subscribeProgress,
  type CompletedLevelsMap,
  type GameId,
} from "@/lib/storage";
import {
  getUnlockedStickers,
  getUnseenStickers,
  STICKERS,
} from "@/lib/stickers";
import {
  GAME_CATEGORIES,
  getCategoryForGame,
  type GameCategoryId,
} from "@/lib/categories";
import {
  playGentleTryAgain,
  playSparkle,
  playTap,
  speak,
  speakDaniGreeting,
  stopSpeaking,
} from "@/lib/sound";
import { burstConfettiAt } from "@/lib/confetti";

interface GameCardConfig {
  id: GameId;
  href: string;
  title: string;
  speech: string;
  gradient: string;
  borderBottom: string;
  badgeBg: string;
  renderArt: () => React.ReactNode;
}

const GAMES: GameCardConfig[] = [
  {
    id: "memory",
    href: "/juegos/memory",
    title: "Memory",
    speech: "¡Vamos Dani, al Memory de parejas!",
    gradient: "from-emerald-400 via-teal-400 to-teal-500",
    borderBottom: "border-b-teal-700",
    badgeBg: "bg-emerald-800/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center w-32 h-24 sm:w-36 sm:h-28">
        <div className="w-18 h-22 sm:w-20 sm:h-24 rounded-2xl bg-white border-4 border-amber-300 shadow-lg flex items-center justify-center text-4xl sm:text-5xl -rotate-12 -mr-4 animate-float-slow">
          🦁
        </div>
        <div
          className="w-18 h-22 sm:w-20 sm:h-24 rounded-2xl bg-white border-4 border-lime-300 shadow-lg flex items-center justify-center text-4xl sm:text-5xl rotate-12 -ml-2 animate-float-slow"
          style={{ animationDelay: "0.7s" }}
        >
          🦕
        </div>
      </div>
    ),
  },
  {
    id: "burbujas",
    href: "/juegos/burbujas",
    title: "Burbujas",
    speech: "¡A explotar burbujas, Dani!",
    gradient: "from-sky-400 via-blue-500 to-indigo-500",
    borderBottom: "border-b-indigo-800",
    badgeBg: "bg-indigo-900/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center w-36 h-24 sm:w-40 sm:h-28">
        <div className="absolute left-1 top-2 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-rose-300 via-rose-500 to-red-600 border-4 border-white/85 shadow-lg flex items-center justify-center text-white text-2xl sm:text-3xl font-black animate-float-slow">
          1
        </div>
        <div
          className="absolute right-1 top-0 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-amber-200 via-amber-400 to-orange-500 border-4 border-white/85 shadow-lg flex items-center justify-center text-white text-2xl sm:text-3xl font-black animate-float-slow"
          style={{ animationDelay: "0.5s" }}
        >
          2
        </div>
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-gradient-to-br from-fuchsia-300 via-purple-500 to-violet-600 border-4 border-white/85 shadow-xl flex items-center justify-center text-white text-3xl font-black animate-float-slow"
          style={{ animationDelay: "1s" }}
        >
          3
        </div>
      </div>
    ),
  },
  {
    id: "pizarra",
    href: "/juegos/pizarra",
    title: "Pizarra",
    speech: "¡A dibujar en tu pizarra mágica, Dani!",
    gradient: "from-orange-400 via-rose-400 to-pink-500",
    borderBottom: "border-b-rose-700",
    badgeBg: "bg-rose-900/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center w-36 h-24 sm:w-40 sm:h-28">
        <svg
          viewBox="0 0 180 130"
          className="w-32 h-24 sm:w-36 sm:h-28 drop-shadow-lg animate-float-slow"
          aria-hidden="true"
        >
          <path d="M22 106 Q90 20 158 106" fill="none" stroke="#EF4444" strokeWidth="11" strokeLinecap="round" />
          <path d="M34 106 Q90 36 146 106" fill="none" stroke="#FACC15" strokeWidth="11" strokeLinecap="round" />
          <path d="M46 106 Q90 52 134 106" fill="none" stroke="#22C55E" strokeWidth="11" strokeLinecap="round" />
          <path d="M58 106 Q90 68 122 106" fill="none" stroke="#38BDF8" strokeWidth="11" strokeLinecap="round" />
          <g transform="translate(118 14) rotate(28)">
            <rect x="0" y="0" width="15" height="52" rx="7" fill="#FEF08A" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="0" y="42" width="15" height="12" rx="3" fill="#CBD5E1" />
            <path d="M1 54 Q7.5 76 14 54 Z" fill="#EC4899" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        </svg>
      </div>
    ),
  },
  {
    id: "xilofono",
    href: "/juegos/xilofono",
    title: "Xilófono",
    speech: "¡A tocar música, Dani!",
    gradient: "from-amber-400 via-yellow-400 to-orange-500",
    borderBottom: "border-b-orange-700",
    badgeBg: "bg-amber-900/25",
    renderArt: () => (
      <div className="relative flex items-end justify-center gap-1.5 w-36 h-24 sm:w-40 sm:h-28 pb-1 animate-float-slow">
        <span className="w-5 h-22 sm:w-6 sm:h-24 rounded-xl bg-red-500 border-2 border-white shadow-md" />
        <span className="w-5 h-20 sm:w-6 sm:h-22 rounded-xl bg-orange-500 border-2 border-white shadow-md" />
        <span className="w-5 h-18 sm:w-6 sm:h-20 rounded-xl bg-yellow-300 border-2 border-white shadow-md" />
        <span className="w-5 h-16 sm:w-6 sm:h-18 rounded-xl bg-emerald-500 border-2 border-white shadow-md" />
        <span className="w-5 h-14 sm:w-6 sm:h-16 rounded-xl bg-sky-500 border-2 border-white shadow-md" />
        <span className="absolute -top-2 right-1 text-3xl animate-pulse-soft">🎵</span>
      </div>
    ),
  },
  {
    id: "intruso",
    href: "/juegos/intruso",
    title: "Diferente",
    speech: "¡A buscar el diferente, Dani!",
    gradient: "from-violet-400 via-purple-500 to-fuchsia-500",
    borderBottom: "border-b-purple-800",
    badgeBg: "bg-purple-950/25",
    renderArt: () => (
      <div className="relative grid grid-cols-2 gap-1.5 w-28 h-24 sm:w-32 sm:h-28 items-center justify-items-center animate-float-slow">
        <span className="w-12 h-11 sm:w-14 sm:h-12 rounded-xl bg-white/95 flex items-center justify-center text-3xl shadow-md">
          🍎
        </span>
        <span className="w-12 h-11 sm:w-14 sm:h-12 rounded-xl bg-white/95 flex items-center justify-center text-3xl shadow-md">
          🍎
        </span>
        <span className="w-12 h-11 sm:w-14 sm:h-12 rounded-xl bg-white/95 flex items-center justify-center text-3xl shadow-md">
          🍎
        </span>
        <span className="w-12 h-11 sm:w-14 sm:h-12 rounded-xl bg-yellow-200 border-2 border-white flex items-center justify-center text-3xl shadow-lg scale-110">
          🍌
        </span>
      </div>
    ),
  },
  {
    id: "contar",
    href: "/juegos/contar",
    title: "Contar",
    speech: "¡Vamos a contar juntos, Dani!",
    gradient: "from-lime-400 via-green-500 to-emerald-600",
    borderBottom: "border-b-emerald-800",
    badgeBg: "bg-emerald-950/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center gap-1 w-36 h-24 sm:w-40 sm:h-28 animate-float-slow">
        <span className="text-4xl sm:text-5xl drop-shadow-sm">🐥</span>
        <span className="text-4xl sm:text-5xl drop-shadow-sm">🐥</span>
        <span className="text-4xl sm:text-5xl drop-shadow-sm">🐥</span>
        <span className="absolute -top-1 right-1 w-10 h-10 rounded-full bg-amber-400 border-3 border-white text-white text-2xl font-black flex items-center justify-center shadow-lg">
          3
        </span>
      </div>
    ),
  },
  {
    id: "aventura",
    href: "/juegos/aventura",
    title: "Aventura",
    speech: "¡Vamos a la gran aventura de Dani!",
    gradient: "from-sky-400 via-emerald-400 to-amber-400",
    borderBottom: "border-b-emerald-700",
    badgeBg: "bg-emerald-950/25",
    renderArt: () => (
      <div className="relative flex items-end justify-center w-36 h-24 sm:w-40 sm:h-28 pb-1 animate-float-slow">
        {/* Plataforma de césped */}
        <div className="absolute bottom-1 left-2 right-2 h-4 rounded-full bg-emerald-600 border-2 border-white shadow-md" />
        {/* Bandera y estrella */}
        <span className="absolute top-1 left-2 text-2xl drop-shadow-sm">⭐</span>
        <span className="absolute top-1 right-2 text-3xl drop-shadow-sm">🏁</span>
        {/* Héroe Dani saltando con su cara recortada */}
        <div className="relative z-10 flex flex-col items-center -mb-0.5">
          <img
            src="/dani-face.png"
            alt="Dani aventurero"
            draggable={false}
            className="w-15 h-15 sm:w-16 sm:h-16 object-contain drop-shadow-md -mb-2 z-10"
          />
          <div className="w-9 h-7 rounded-xl bg-gradient-to-b from-sky-400 to-blue-600 border-2 border-white shadow-md flex items-center justify-center text-xs">
            ⭐
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "nieve",
    href: "/juegos/nieve",
    title: "Muñeco",
    speech: "¡A armar el muñeco de nieve, Dani!",
    gradient: "from-cyan-400 via-sky-500 to-blue-600",
    borderBottom: "border-b-blue-800",
    badgeBg: "bg-blue-950/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center w-36 h-24 sm:w-40 sm:h-28 animate-float-slow">
        <svg
          viewBox="0 0 180 125"
          className="w-36 h-24 sm:w-40 sm:h-28 drop-shadow-lg"
          aria-hidden="true"
        >
          {/* Rampa de hielo dibujada */}
          <path
            d="M16 92 Q86 116 156 84"
            fill="none"
            stroke="#E0F2FE"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M16 92 Q86 116 156 84"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="1 0"
          />
          {/* Bola base a la izquierda */}
          <circle cx="52" cy="72" r="24" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="4" />
          <circle cx="52" cy="66" r="3" fill="#334155" />
          <circle cx="52" cy="78" r="3" fill="#334155" />
          {/* Cabeza del muñeco rodando a la derecha */}
          <g transform="translate(120 56)">
            <circle cx="0" cy="0" r="20" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="4" />
            <circle cx="-6" cy="-4" r="2.8" fill="#1E293B" />
            <circle cx="6" cy="-4" r="2.8" fill="#1E293B" />
            <polygon points="0,0 14,3 0,6" fill="#F97316" />
            {/* Gorrito de invierno */}
            <path d="M-15 -14 Q0 -32 15 -14 Z" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle cx="0" cy="-27" r="5" fill="#FFFFFF" />
            {/* Bufanda */}
            <rect x="-15" y="13" width="30" height="7" rx="3.5" fill="#EF4444" />
          </g>
          {/* Copitos de nieve */}
          <circle cx="24" cy="24" r="4" fill="#FFFFFF" opacity="0.85" />
          <circle cx="88" cy="18" r="3.5" fill="#FFFFFF" opacity="0.85" />
          <circle cx="158" cy="26" r="4.5" fill="#FFFFFF" opacity="0.85" />
        </svg>
      </div>
    ),
  },
  {
    id: "tobogan",
    href: "/juegos/tobogan",
    title: "Tobogán",
    speech: "¡A dibujar toboganes mágicos, Dani!",
    gradient: "from-emerald-400 via-sky-400 to-fuchsia-500",
    borderBottom: "border-b-fuchsia-800",
    badgeBg: "bg-indigo-950/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center w-36 h-24 sm:w-40 sm:h-28 animate-float-slow">
        <svg
          viewBox="0 0 180 125"
          className="w-36 h-24 sm:w-40 sm:h-28 drop-shadow-lg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="homeRainbowSlide" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="33%" stopColor="#FACC15" />
              <stop offset="66%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          {/* Rampa arcoíris */}
          <path
            d="M18 44 Q82 104 148 92"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M18 44 Q82 104 148 92"
            fill="none"
            stroke="url(#homeRainbowSlide)"
            strokeWidth="10"
            strokeLinecap="round"
          />
          {/* Pelota rodando */}
          <circle cx="48" cy="46" r="18" fill="#FFFFFF" stroke="#FACC15" strokeWidth="3.5" />
          <text x="48" y="53" textAnchor="middle" fontSize="22">⚽</text>
          {/* Estrella flotante */}
          <text x="95" y="64" textAnchor="middle" fontSize="20">⭐</text>
          {/* Meta brillante */}
          <circle cx="146" cy="72" r="24" fill="#FFFFFF" stroke="#FACC15" strokeWidth="4" />
          <text x="146" y="81" textAnchor="middle" fontSize="26">🥅</text>
        </svg>
      </div>
    ),
  },
  {
    id: "colorear",
    href: "/juegos/colorear",
    title: "Colorear",
    speech: "¡Vamos a colorear dibujos, Dani!",
    gradient: "from-pink-400 via-fuchsia-500 to-purple-500",
    borderBottom: "border-b-purple-800",
    badgeBg: "bg-purple-950/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center w-36 h-24 sm:w-40 sm:h-28 animate-float-slow">
        <svg
          viewBox="0 0 180 125"
          className="w-36 h-24 sm:w-40 sm:h-28 drop-shadow-lg"
          aria-hidden="true"
        >
          {/* Flor de libro para colorear con pétalos de colores */}
          <circle cx="74" cy="36" r="18" fill="#FACC15" stroke="#1E293B" strokeWidth="4" />
          <circle cx="102" cy="56" r="18" fill="#38BDF8" stroke="#1E293B" strokeWidth="4" />
          <circle cx="90" cy="88" r="18" fill="#4ADE80" stroke="#1E293B" strokeWidth="4" />
          <circle cx="58" cy="88" r="18" fill="#FB923C" stroke="#1E293B" strokeWidth="4" />
          <circle cx="46" cy="56" r="18" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
          <circle cx="74" cy="66" r="18" fill="#F43F5E" stroke="#1E293B" strokeWidth="4" />
          <circle cx="68" cy="62" r="2.8" fill="#FFFFFF" />
          <circle cx="80" cy="62" r="2.8" fill="#FFFFFF" />
          <path d="M67 71 Q74 78 81 71" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          {/* Crayón pintando */}
          <g transform="translate(122 24) rotate(24)">
            <rect x="0" y="14" width="22" height="58" rx="6" fill="#FACC15" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="0" y="28" width="22" height="10" fill="#EF4444" />
            <polygon points="0,14 11,-6 22,14" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
        </svg>
      </div>
    ),
  },
  {
    id: "sombras",
    href: "/juegos/sombras",
    title: "Sombras",
    speech: "¡A buscar las sombras, Dani!",
    gradient: "from-indigo-400 via-violet-500 to-purple-600",
    borderBottom: "border-b-indigo-900",
    badgeBg: "bg-indigo-950/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center gap-2 w-36 h-24 sm:w-40 sm:h-28 animate-float-slow">
        <span
          className="text-5xl sm:text-6xl leading-none select-none"
          style={{ filter: "brightness(0) saturate(0) drop-shadow(0 4px 6px rgba(0,0,0,0.3))" }}
        >
          🦕
        </span>
        <span className="text-2xl font-black text-yellow-200">→</span>
        <span className="text-5xl sm:text-6xl leading-none drop-shadow-md">🦕</span>
      </div>
    ),
  },
  {
    id: "series",
    href: "/juegos/series",
    title: "Series",
    speech: "¡A completar el trenecito de series, Dani!",
    gradient: "from-rose-400 via-orange-400 to-amber-500",
    borderBottom: "border-b-orange-800",
    badgeBg: "bg-orange-950/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center gap-1.5 w-36 h-24 sm:w-40 sm:h-28 animate-float-slow">
        <span className="w-10 h-11 rounded-xl bg-white/95 flex items-center justify-center text-2xl shadow-md">🍎</span>
        <span className="w-10 h-11 rounded-xl bg-white/95 flex items-center justify-center text-2xl shadow-md">🍌</span>
        <span className="w-10 h-11 rounded-xl bg-yellow-200 border-2 border-dashed border-white flex items-center justify-center text-2xl font-black text-amber-800 shadow-md">?</span>
      </div>
    ),
  },
  {
    id: "puzzle",
    href: "/juegos/puzzle",
    title: "Puzzles",
    speech: "¡Vamos a armar puzzles gigantes, Dani!",
    gradient: "from-teal-400 via-emerald-500 to-green-600",
    borderBottom: "border-b-emerald-900",
    badgeBg: "bg-emerald-950/25",
    renderArt: () => (
      <div className="relative grid grid-cols-2 gap-1 w-26 h-24 sm:w-28 sm:h-26 p-1.5 rounded-2xl bg-white/25 animate-float-slow">
        <span className="rounded-lg bg-sky-200 flex items-center justify-center text-2xl shadow-sm">🚀</span>
        <span className="rounded-lg bg-yellow-200 flex items-center justify-center text-2xl shadow-sm">⭐</span>
        <span className="rounded-lg bg-emerald-200 flex items-center justify-center text-2xl shadow-sm">🦕</span>
        <span className="rounded-lg bg-white/80 border-2 border-dashed border-white flex items-center justify-center text-xl font-black text-emerald-700">🧩</span>
      </div>
    ),
  },
  {
    id: "letras",
    href: "/juegos/letras",
    title: "Letras",
    speech: "¡Vamos a jugar con las letras, Dani!",
    gradient: "from-yellow-400 via-amber-400 to-rose-400",
    borderBottom: "border-b-rose-700",
    badgeBg: "bg-amber-950/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center gap-1.5 w-36 h-24 sm:w-40 sm:h-28 animate-float-slow">
        <span className="w-11 h-12 rounded-2xl bg-white border-3 border-sky-300 shadow-lg flex items-center justify-center text-3xl font-black text-sky-600 -rotate-6">A</span>
        <span className="w-11 h-12 rounded-2xl bg-white border-3 border-rose-300 shadow-lg flex items-center justify-center text-3xl font-black text-rose-500 rotate-3">B</span>
        <span className="w-11 h-12 rounded-2xl bg-white border-3 border-emerald-300 shadow-lg flex items-center justify-center text-3xl font-black text-emerald-600 -rotate-3">C</span>
      </div>
    ),
  },
  {
    id: "laberinto",
    href: "/juegos/laberinto",
    title: "Laberinto",
    speech: "¡Vamos a buscar el camino en el laberinto, Dani!",
    gradient: "from-lime-400 via-emerald-500 to-teal-600",
    borderBottom: "border-b-teal-900",
    badgeBg: "bg-teal-950/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center gap-2 w-36 h-24 sm:w-40 sm:h-28 animate-float-slow">
        <span className="text-4xl sm:text-5xl drop-shadow-md">🐰</span>
        <span className="px-2 py-0.5 rounded-full bg-white/80 text-emerald-700 text-lg font-black">➜</span>
        <span className="text-4xl sm:text-5xl drop-shadow-md">🥕</span>
      </div>
    ),
  },
  {
    id: "ordenar",
    href: "/juegos/ordenar",
    title: "Ordenar",
    speech: "¡A ordenar de pequeño a grande, Dani!",
    gradient: "from-sky-400 via-cyan-500 to-teal-500",
    borderBottom: "border-b-cyan-800",
    badgeBg: "bg-cyan-950/25",
    renderArt: () => (
      <div className="relative flex items-end justify-center gap-1.5 w-36 h-24 sm:w-40 sm:h-28 pb-1 animate-float-slow">
        <span className="text-2xl leading-none drop-shadow-sm">🦕</span>
        <span className="text-4xl leading-none drop-shadow-sm">🦕</span>
        <span className="text-6xl leading-none drop-shadow-md">🦕</span>
      </div>
    ),
  },
  {
    id: "sumas",
    href: "/juegos/sumas",
    title: "Sumas",
    speech: "¡Vamos a sumar con dibujitos, Dani!",
    gradient: "from-blue-400 via-sky-500 to-emerald-500",
    borderBottom: "border-b-sky-800",
    badgeBg: "bg-sky-950/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center gap-1.5 w-36 h-24 sm:w-40 sm:h-28 animate-float-slow">
        <span className="text-4xl leading-none drop-shadow-sm">🍎</span>
        <span className="text-3xl font-black text-yellow-200">+</span>
        <span className="text-4xl leading-none drop-shadow-sm">🍎</span>
        <span className="px-2 py-0.5 rounded-full bg-amber-400 border-2 border-white text-white text-xl font-black shadow-md">2</span>
      </div>
    ),
  },
  {
    id: "clasificar",
    href: "/juegos/clasificar",
    title: "Clasificar",
    speech: "¡A ordenar cada dibujo en su cesta, Dani!",
    gradient: "from-orange-400 via-amber-500 to-rose-500",
    borderBottom: "border-b-rose-800",
    badgeBg: "bg-rose-950/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center gap-2 w-36 h-24 sm:w-40 sm:h-28 animate-float-slow">
        <span className="w-14 h-14 rounded-2xl bg-white/90 flex items-center justify-center text-3xl shadow-md">🍓</span>
        <span className="w-14 h-14 rounded-2xl bg-white/90 flex items-center justify-center text-3xl shadow-md">🐶</span>
      </div>
    ),
  },
  {
    id: "topos",
    href: "/juegos/topos",
    title: "Topos",
    speech: "¡A atrapar al topito simpático, Dani!",
    gradient: "from-emerald-400 via-lime-500 to-green-600",
    borderBottom: "border-b-green-900",
    badgeBg: "bg-green-950/25",
    renderArt: () => (
      <div className="relative flex flex-col items-center justify-end w-36 h-24 sm:w-40 sm:h-28 pb-1 animate-float-slow">
        <span className="text-6xl leading-none drop-shadow-md -mb-2 z-10">🐹</span>
        <span className="w-24 h-6 rounded-full bg-amber-900/75 border-2 border-amber-700" />
      </div>
    ),
  },
  {
    id: "eco",
    href: "/juegos/eco",
    title: "Eco",
    speech: "¡A repetir las luces musicales, Dani!",
    gradient: "from-purple-400 via-fuchsia-500 to-pink-500",
    borderBottom: "border-b-purple-900",
    badgeBg: "bg-purple-950/25",
    renderArt: () => (
      <div className="relative grid grid-cols-2 gap-1.5 w-24 h-24 items-center justify-items-center animate-float-slow">
        <span className="w-10 h-10 rounded-xl bg-rose-400 border-2 border-white shadow-md flex items-center justify-center text-xl">🐶</span>
        <span className="w-10 h-10 rounded-xl bg-emerald-400 border-2 border-white shadow-md flex items-center justify-center text-xl">🐸</span>
        <span className="w-10 h-10 rounded-xl bg-yellow-300 border-2 border-white shadow-md flex items-center justify-center text-xl">🐥</span>
        <span className="w-10 h-10 rounded-xl bg-sky-400 border-2 border-white shadow-md flex items-center justify-center text-xl">🐳</span>
      </div>
    ),
  },
  {
    id: "formas",
    href: "/juegos/formas",
    title: "Formas",
    speech: "¡Vamos a encajar figuras geométricas, Dani!",
    gradient: "from-violet-400 via-indigo-500 to-sky-500",
    borderBottom: "border-b-indigo-900",
    badgeBg: "bg-indigo-950/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center gap-2 w-36 h-24 sm:w-40 sm:h-28 animate-float-slow">
        <span className="w-11 h-11 rounded-full bg-yellow-300 border-3 border-white shadow-md" />
        <span className="w-11 h-11 rounded-xl bg-rose-400 border-3 border-white shadow-md rotate-12" />
        <span className="text-4xl leading-none drop-shadow-md">⭐</span>
      </div>
    ),
  },
  {
    id: "buscar",
    href: "/juegos/buscar",
    title: "Buscar",
    speech: "¡A buscar los dibujos escondidos, Dani!",
    gradient: "from-amber-400 via-orange-400 to-yellow-500",
    borderBottom: "border-b-amber-800",
    badgeBg: "bg-amber-950/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center gap-1 w-36 h-24 sm:w-40 sm:h-28 animate-float-slow">
        <span className="text-4xl opacity-80">🌻</span>
        <span className="text-5xl drop-shadow-md scale-110">🦋</span>
        <span className="text-4xl opacity-80">🍄</span>
        <span className="absolute -top-1 right-2 text-3xl drop-shadow-sm">🔎</span>
      </div>
    ),
  },
  {
    id: "safari",
    href: "/juegos/safari",
    title: "Safari",
    speech: "¡A cazar dinosaurios con tu cámara, Dani!",
    gradient: "from-teal-400 via-emerald-500 to-green-600",
    borderBottom: "border-b-green-800",
    badgeBg: "bg-green-950/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center w-36 h-24 sm:w-40 sm:h-28 animate-float-slow">
        <div className="relative w-28 h-22 rounded-2xl bg-slate-900/85 border-4 border-white shadow-xl flex items-center justify-center overflow-hidden">
          <span className="absolute top-1.5 left-1.5 w-4 h-4 border-t-3 border-l-3 border-emerald-400 rounded-tl-md" />
          <span className="absolute top-1.5 right-1.5 w-4 h-4 border-t-3 border-r-3 border-emerald-400 rounded-tr-md" />
          <span className="absolute bottom-1.5 left-1.5 w-4 h-4 border-b-3 border-l-3 border-emerald-400 rounded-bl-md" />
          <span className="absolute bottom-1.5 right-1.5 w-4 h-4 border-b-3 border-r-3 border-emerald-400 rounded-br-md" />
          <span className="text-5xl drop-shadow-md">🦖</span>
        </div>
        <span className="absolute -bottom-1 right-1 w-10 h-10 rounded-full bg-rose-500 border-3 border-white shadow-lg flex items-center justify-center text-xl">
          📸
        </span>
      </div>
    ),
  },
  {
    id: "fotomaton",
    href: "/juegos/fotomaton",
    title: "Fotomatón",
    speech: "¡Al fotomatón mágico, Dani! ¡Di patata!",
    gradient: "from-pink-400 via-fuchsia-500 to-rose-500",
    borderBottom: "border-b-rose-800",
    badgeBg: "bg-rose-950/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center w-36 h-24 sm:w-40 sm:h-28 animate-float-slow">
        <div className="relative w-22 h-24 rounded-2xl bg-white p-1.5 pb-4 border-2 border-yellow-300 shadow-xl -rotate-6 flex items-center justify-center">
          <img
            src="/dani-avatar.png"
            alt="Dani en fotomatón"
            draggable={false}
            className="w-full h-full rounded-xl object-cover object-[50%_20%]"
          />
          <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-3xl drop-shadow-md">👑</span>
        </div>
        <span className="absolute bottom-0 right-2 text-3xl animate-pulse-soft drop-shadow-md">✨</span>
      </div>
    ),
  },
  {
    id: "unicornio",
    href: "/juegos/unicornio",
    title: "Unicornio",
    speech: "¡Vamos a cuidar a tu unicornio mágico, Dani!",
    gradient: "from-fuchsia-400 via-purple-400 to-sky-400",
    borderBottom: "border-b-purple-700",
    badgeBg: "bg-purple-950/25",
    renderArt: () => (
      <div className="relative flex items-center justify-center w-36 h-24 sm:w-40 sm:h-28">
        <UnicornPetSvg
          mood="happy"
          accessory="crown"
          isSparkling
          className="w-28 h-26 sm:w-32 sm:h-28 drop-shadow-lg"
        />
      </div>
    ),
  },
];

export default function HomePage() {
  const [muted, setMutedState] = useState(false);
  const [adultOpen, setAdultOpen] = useState(false);
  const [albumOpen, setAlbumOpen] = useState(false);
  const [daniCheer, setDaniCheer] = useState(false);
  const [stars, setStars] = useState(0);
  const [seenStickerIds, setSeenStickerIds] = useState<string[]>([]);
  const [hiddenGames, setHiddenGames] = useState<GameId[]>([]);
  const [lockedGames, setLockedGames] = useState<GameId[]>([]);
  const [wigglingLockedId, setWigglingLockedId] = useState<GameId | null>(null);
  const [activeCategory, setActiveCategory] = useState<"todos" | GameCategoryId>(
    "todos"
  );
  const gridScrollRef = useRef<HTMLElement | null>(null);
  const [completedLevels, setCompletedLevels] = useState<CompletedLevelsMap>({
    memory: [],
    burbujas: [],
    pizarra: [],
    xilofono: [],
    intruso: [],
    contar: [],
    nieve: [],
    tobogan: [],
    aventura: [],
    colorear: [],
    sombras: [],
    series: [],
    puzzle: [],
    letras: [],
    laberinto: [],
    ordenar: [],
    sumas: [],
    clasificar: [],
    topos: [],
    eco: [],
    formas: [],
    buscar: [],
    safari: [],
    fotomaton: [],
    unicornio: [],
  });

  useEffect(() => {
    const initial = getProgress();
    setMutedState(initial.muted);
    setStars(initial.stars);
    setSeenStickerIds(initial.seenStickerIds);
    setCompletedLevels(initial.completedLevels);
    setHiddenGames(initial.hiddenGames);
    setLockedGames(initial.lockedGames);
    return subscribeProgress((progress) => {
      setMutedState(progress.muted);
      setStars(progress.stars);
      setSeenStickerIds(progress.seenStickerIds);
      setCompletedLevels(progress.completedLevels);
      setHiddenGames(progress.hiddenGames);
      setLockedGames(progress.lockedGames);
    });
  }, []);

  const unlockedStickersCount = getUnlockedStickers(stars).length;
  const unseenStickersCount = getUnseenStickers(stars, seenStickerIds).length;
  const visibleGames = GAMES.filter((g) => !hiddenGames.includes(g.id));
  const filteredGames =
    activeCategory === "todos"
      ? visibleGames
      : visibleGames.filter((g) => getCategoryForGame(g.id) === activeCategory);

  const handleSelectCategory = (
    catId: "todos" | GameCategoryId,
    speechText: string
  ) => {
    playTap();
    setActiveCategory(catId);
    speak(speechText);
    gridScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (nextMuted) {
      stopSpeaking();
    } else {
      playTap();
      speak("Sonido activado");
    }
  };

  const handleMascotTap = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    playSparkle();
    burstConfettiAt(
      (rect.left + rect.width * 0.25) / window.innerWidth,
      (rect.top + rect.height / 2) / window.innerHeight
    );
    setDaniCheer(true);
    window.setTimeout(() => setDaniCheer(false), 600);
    speakDaniGreeting();
  };

  return (
    <main className="safe-screen relative flex flex-col gap-3 sm:gap-4 overflow-hidden">
      {/* Decoración suave del parque (nubes y colinas) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-10 -left-10 w-44 h-44 rounded-full bg-white/45 blur-md" />
        <div className="absolute top-12 right-16 w-52 h-24 rounded-full bg-white/45 blur-sm" />
        <div className="absolute -bottom-24 -left-16 w-[60vw] h-48 rounded-[100%] bg-emerald-300/35" />
        <div className="absolute -bottom-28 -right-12 w-[65vw] h-52 rounded-[100%] bg-lime-300/35" />
      </div>

      {/* Cabecera del parque con el avatar de Dani */}
      <header className="relative z-10 flex items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={handleMascotTap}
          aria-label="Saludar a Dani"
          className="flex items-center gap-3 pl-2 pr-5 py-1.5 min-h-[76px] rounded-[2.25rem] bg-white/90 border-4 border-white border-b-[6px] border-b-sky-300 shadow-lg active:translate-y-1 transition-transform"
        >
          <DaniAvatar size="md" mood={daniCheer ? "cheer" : "happy"} />
          <div className="flex flex-col items-start">
            <span className="text-2xl sm:text-4xl font-black tracking-tight bg-gradient-to-r from-sky-600 via-indigo-600 to-pink-500 bg-clip-text text-transparent leading-none">
              Dani Juegos
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-amber-600 hidden sm:inline">
              ¡Hola, Dani! ✨
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Botón del Álbum de Pegatinas (cada 10 estrellas = 1 pegatina) */}
          <button
            type="button"
            onClick={() => {
              playSparkle();
              setAlbumOpen(true);
            }}
            aria-label={`Álbum de pegatinas: ${unlockedStickersCount} de ${STICKERS.length}`}
            className={`relative min-h-[68px] px-3.5 sm:px-4 rounded-3xl bg-gradient-to-b from-fuchsia-400 to-purple-500 border-4 border-white border-b-[6px] border-b-purple-700 shadow-lg flex items-center gap-2 text-white active:translate-y-1 transition-transform ${
              unseenStickersCount > 0 ? "ring-4 ring-yellow-300 animate-pulse-soft" : ""
            }`}
          >
            <span className="text-3xl leading-none drop-shadow-sm">🏆</span>
            <span className="text-xl sm:text-2xl font-black tabular-nums leading-none">
              {unlockedStickersCount}/{STICKERS.length}
            </span>
            {unseenStickersCount > 0 && (
              <span className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full bg-gradient-to-r from-rose-500 to-amber-500 border-2 border-white text-[11px] font-black shadow-md animate-bounce">
                +{unseenStickersCount}
              </span>
            )}
          </button>

          <StarCounter />
          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={muted ? "Activar sonido" : "Silenciar sonido"}
            className={`w-[68px] h-[68px] rounded-3xl border-4 border-white border-b-[6px] shadow-lg flex items-center justify-center active:translate-y-1 transition-transform ${
              muted
                ? "bg-slate-300 border-b-slate-500 text-slate-600"
                : "bg-gradient-to-b from-emerald-400 to-emerald-500 border-b-emerald-700 text-white"
            }`}
          >
            {muted ? (
              <VolumeX className="w-9 h-9" strokeWidth={2.75} />
            ) : (
              <Volume2 className="w-9 h-9" strokeWidth={2.75} />
            )}
          </button>

          {/* Acceso discreto a Modo Adulto (PIN 1080) */}
          <button
            type="button"
            onClick={() => {
              playTap();
              setAdultOpen(true);
            }}
            aria-label="Abrir modo adulto"
            title="Modo Adulto"
            className="w-[52px] h-[52px] rounded-2xl bg-white/75 hover:bg-white/95 border-2 border-white text-slate-500 shadow-md flex items-center justify-center active:scale-95 transition-all"
          >
            <Lock className="w-6 h-6" strokeWidth={2.4} />
          </button>
        </div>
      </header>

      {/* Barra táctil de categorías visuales (Todos por defecto) */}
      <nav
        aria-label="Categorías de juegos"
        className="relative z-10 shrink-0 grid grid-cols-5 gap-1.5 sm:gap-2.5"
      >
        <button
          type="button"
          onClick={() => handleSelectCategory("todos", "¡Todos los juegos!")}
          aria-pressed={activeCategory === "todos"}
          className={`min-h-[54px] sm:min-h-[60px] px-1.5 sm:px-3 py-1.5 rounded-2xl sm:rounded-3xl border-3 border-b-[5px] flex items-center justify-center gap-1 sm:gap-2 transition-all active:translate-y-0.5 ${
            activeCategory === "todos"
              ? "bg-gradient-to-b from-amber-400 via-yellow-400 to-orange-400 border-white border-b-amber-600 text-amber-950 shadow-lg scale-[1.02]"
              : "bg-white/85 hover:bg-white border-white border-b-sky-200 text-slate-700 shadow-sm"
          }`}
        >
          <span className="text-xl sm:text-2xl leading-none shrink-0">🌟</span>
          <span className="text-xs sm:text-base lg:text-lg font-black leading-none truncate">
            Todos
          </span>
          <span
            className={`hidden md:inline-flex px-2 py-0.5 rounded-full text-xs font-black tabular-nums ${
              activeCategory === "todos"
                ? "bg-white/75 text-amber-900"
                : "bg-sky-100 text-sky-700"
            }`}
          >
            {visibleGames.length}
          </span>
        </button>

        {GAME_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          const catCount = visibleGames.filter(
            (g) => getCategoryForGame(g.id) === cat.id
          ).length;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectCategory(cat.id, cat.speech)}
              aria-pressed={isActive}
              className={`min-h-[54px] sm:min-h-[60px] px-1.5 sm:px-3 py-1.5 rounded-2xl sm:rounded-3xl border-3 border-b-[5px] flex items-center justify-center gap-1 sm:gap-2 transition-all active:translate-y-0.5 ${
                isActive
                  ? `bg-gradient-to-b ${cat.activeGradient} border-white ${cat.activeBorderBottom} text-white shadow-lg scale-[1.02]`
                  : "bg-white/85 hover:bg-white border-white border-b-sky-200 text-slate-700 shadow-sm"
              }`}
            >
              <span className="text-xl sm:text-2xl leading-none shrink-0">
                {cat.emoji}
              </span>
              <span className="text-xs sm:text-base lg:text-lg font-black leading-none truncate">
                <span className="lg:hidden">{cat.shortLabel}</span>
                <span className="hidden lg:inline">{cat.label}</span>
              </span>
              <span
                className={`hidden md:inline-flex px-2 py-0.5 rounded-full text-xs font-black tabular-nums ${
                  isActive
                    ? "bg-white/25 text-white"
                    : "bg-sky-100 text-sky-700"
                }`}
              >
                {catCount}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Rejilla de tarjetas gigantes del parque (scroll táctil fluido para los 21 juegos) */}
      <section
        ref={gridScrollRef}
        className="touch-scroll-y relative z-10 flex-1 min-h-0 pr-1"
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 items-stretch py-1 pb-6">
        {filteredGames.length === 0 && (
          <div className="col-span-full py-12 flex flex-col items-center justify-center gap-3 text-center">
            <span className="text-6xl">🌟</span>
            <p className="text-xl sm:text-2xl font-black text-slate-700">
              No hay juegos visibles en esta categoría
            </p>
            <button
              type="button"
              onClick={() => handleSelectCategory("todos", "¡Todos los juegos!")}
              className="px-6 py-3 rounded-3xl bg-gradient-to-b from-amber-400 to-orange-400 border-4 border-white border-b-[6px] border-b-amber-600 text-amber-950 font-black text-lg shadow-lg active:translate-y-0.5"
            >
              Ver todos los juegos
            </button>
          </div>
        )}
        {filteredGames.map((game) => {
          const doneCount = completedLevels[game.id]?.length ?? 0;
          const totalForGame = getTotalLevelsForGame(game.id);
          const isLocked = lockedGames.includes(game.id);
          const isWiggling = wigglingLockedId === game.id;

          if (isLocked) {
            return (
              <button
                key={game.href}
                type="button"
                onClick={() => {
                  playGentleTryAgain();
                  setWigglingLockedId(game.id);
                  window.setTimeout(() => {
                    setWigglingLockedId((cur) => (cur === game.id ? null : cur));
                  }, 480);
                  speak(
                    "Dani, pórtate bien y papá o mamá lo desbloqueará para que puedas jugar"
                  );
                }}
                aria-label={`${game.title} bloqueado con candado`}
                className={`group relative min-h-[168px] sm:min-h-[192px] rounded-[2rem] sm:rounded-[2.25rem] bg-gradient-to-b ${game.gradient} border-[5px] border-white border-b-[10px] ${game.borderBottom} shadow-xl flex flex-col items-center justify-center gap-2 sm:gap-3 p-3 sm:p-4 overflow-hidden opacity-70 saturate-50 ${
                  isWiggling ? "animate-gentle-wiggle" : ""
                }`}
              >
                <div className="pointer-events-none absolute inset-0 bg-slate-900/25 z-20 flex items-center justify-center">
                  <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-white/95 border-4 border-amber-300 shadow-2xl flex items-center justify-center text-rose-500">
                    <Lock className="w-10 h-10 sm:w-11 sm:h-11" strokeWidth={2.8} />
                  </div>
                </div>

                <div className="relative z-10 shrink-0 opacity-60">
                  {game.renderArt()}
                </div>

                <div
                  className={`relative z-30 px-5 py-1.5 rounded-full ${game.badgeBg} border-2 border-white/40`}
                >
                  <span className="text-xl sm:text-3xl font-black text-white drop-shadow-sm tracking-wide">
                    {game.title}
                  </span>
                </div>
              </button>
            );
          }

          return (
            <Link
              key={game.href}
              href={game.href}
              onClick={() => {
                playTap();
                speak(game.speech);
              }}
              className={`group relative min-h-[168px] sm:min-h-[192px] rounded-[2rem] sm:rounded-[2.25rem] bg-gradient-to-b ${game.gradient} border-[5px] border-white border-b-[10px] ${game.borderBottom} shadow-xl flex flex-col items-center justify-center gap-2 sm:gap-3 p-3 sm:p-4 active:translate-y-1.5 transition-transform overflow-hidden`}
            >
              {/* Brillo superior tipo juguete */}
              <div className="pointer-events-none absolute top-0 inset-x-5 h-8 rounded-b-full bg-white/25" />

              {/* Progreso de niveles */}
              <div className="absolute top-2.5 right-3 z-20 px-2.5 py-0.5 rounded-full bg-white/90 text-amber-700 text-xs sm:text-sm font-black shadow-sm flex items-center gap-1">
                <span>⭐</span>
                <span className="tabular-nums">
                  {doneCount}/{totalForGame}
                </span>
              </div>

              <div className="relative z-10 shrink-0 group-hover:scale-105 transition-transform">
                {game.renderArt()}
              </div>

              <div
                className={`relative z-10 px-5 py-1.5 rounded-full ${game.badgeBg} border-2 border-white/40`}
              >
                <span className="text-xl sm:text-3xl font-black text-white drop-shadow-sm tracking-wide">
                  {game.title}
                </span>
              </div>
            </Link>
          );
        })}
        </div>
      </section>

      <StickerAlbumModal open={albumOpen} onClose={() => setAlbumOpen(false)} />
      <AdultModeModal open={adultOpen} onClose={() => setAdultOpen(false)} />
    </main>
  );
}
