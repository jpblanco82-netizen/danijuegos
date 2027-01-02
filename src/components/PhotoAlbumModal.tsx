/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { getPhotos, subscribePhotos, type SavedPhoto } from "@/lib/photos";
import { playTap, speak } from "@/lib/sound";

interface PhotoAlbumModalProps {
  open: boolean;
  onClose: () => void;
  filterGame?: "safari" | "fotomaton";
}

export function PhotoAlbumModal({
  open,
  onClose,
  filterGame,
}: PhotoAlbumModalProps) {
  const [photos, setPhotos] = useState<SavedPhoto[]>([]);
  const [selected, setSelected] = useState<SavedPhoto | null>(null);

  useEffect(() => {
    setPhotos(getPhotos());
    return subscribePhotos((list) => setPhotos(list));
  }, []);

  if (!open) return null;

  const visiblePhotos = filterGame
    ? photos.filter((p) => p.game === filterGame)
    : photos;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[90dvh] rounded-[2.5rem] bg-gradient-to-b from-white to-amber-50 border-[6px] border-white shadow-2xl p-4 sm:p-6 flex flex-col gap-4 overflow-hidden"
      >
        <div className="flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-4xl">🖼️</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-800">
              Álbum de Dani ({visiblePhotos.length})
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              playTap();
              setSelected(null);
              onClose();
            }}
            aria-label="Cerrar álbum"
            className="w-[60px] h-[60px] rounded-2xl bg-rose-100 text-rose-600 border-2 border-rose-200 flex items-center justify-center active:scale-90"
          >
            <X className="w-8 h-8" strokeWidth={3} />
          </button>
        </div>

        {selected ? (
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3">
            <div className="relative max-h-[65dvh] rounded-3xl overflow-hidden border-8 border-white shadow-2xl bg-slate-900">
              <img
                src={selected.dataUrl}
                alt={selected.label}
                className="max-h-[62dvh] w-auto object-contain"
              />
            </div>
            <div className="flex items-center gap-3">
              <span className="px-5 py-2 rounded-full bg-amber-100 text-amber-900 font-black text-lg">
                {selected.label}
              </span>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setSelected(null);
                }}
                className="px-6 py-2.5 rounded-2xl bg-sky-500 border-b-4 border-sky-700 text-white font-black text-lg active:translate-y-0.5"
              >
                Ver todas
              </button>
            </div>
          </div>
        ) : visiblePhotos.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 py-12 text-center">
            <span className="text-7xl">📸</span>
            <p className="text-2xl font-black text-slate-600">
              ¡Aún no hay fotos, Dani!
            </p>
            <p className="text-base font-bold text-slate-400">
              ¡Haz tu primera foto y aparecerá aquí!
            </p>
          </div>
        ) : (
          <div
            style={{ touchAction: "pan-y" }}
            className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 p-1"
          >
            {visiblePhotos.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => {
                  playTap();
                  setSelected(photo);
                  speak(photo.label);
                }}
                className="rounded-3xl bg-white p-2 border-4 border-amber-200 shadow-md flex flex-col gap-1.5 active:scale-95 transition-transform"
              >
                <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100">
                  <img
                    src={photo.dataUrl}
                    alt={photo.label}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-sm font-black text-slate-700 truncate px-1">
                  {photo.label}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
