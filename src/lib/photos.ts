export interface SavedPhoto {
  id: string;
  dataUrl: string;
  game: "safari" | "fotomaton";
  level: number;
  label: string;
  createdAt: number;
}

const PHOTOS_KEY = "dani_juegos_photos_v1";
const PHOTOS_EVENT = "dani-juegos-photos-updated";
const MAX_STORED_PHOTOS = 18;

export function getPhotos(): SavedPhoto[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PHOTOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p): p is SavedPhoto =>
        Boolean(p) &&
        typeof p === "object" &&
        typeof (p as SavedPhoto).id === "string" &&
        typeof (p as SavedPhoto).dataUrl === "string"
    );
  } catch {
    return [];
  }
}

function writePhotos(list: SavedPhoto[]): SavedPhoto[] {
  if (typeof window === "undefined") return list;
  const copy = [...list];

  while (copy.length > 0) {
    try {
      window.localStorage.setItem(PHOTOS_KEY, JSON.stringify(copy));
      window.dispatchEvent(new CustomEvent<SavedPhoto[]>(PHOTOS_EVENT, { detail: copy }));
      return copy;
    } catch {
      // Si el almacenamiento está lleno, elimina la foto más antigua y reintenta
      copy.pop();
    }
  }

  try {
    window.localStorage.removeItem(PHOTOS_KEY);
  } catch {
    // Ignore
  }
  window.dispatchEvent(new CustomEvent<SavedPhoto[]>(PHOTOS_EVENT, { detail: [] }));
  return [];
}

export function savePhoto(photo: Omit<SavedPhoto, "id" | "createdAt">): SavedPhoto[] {
  const existing = getPhotos();
  const next: SavedPhoto = {
    ...photo,
    id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: Date.now(),
  };
  const updated = [next, ...existing].slice(0, MAX_STORED_PHOTOS);
  return writePhotos(updated);
}

export function deletePhoto(id: string): SavedPhoto[] {
  const existing = getPhotos();
  return writePhotos(existing.filter((p) => p.id !== id));
}

export function clearAllPhotos(): SavedPhoto[] {
  return writePhotos([]);
}

export function subscribePhotos(callback: (photos: SavedPhoto[]) => void): () => void {
  if (typeof window === "undefined") return () => {};

  const handleCustom = (event: Event) => {
    const customEvent = event as CustomEvent<SavedPhoto[]>;
    callback(customEvent.detail ?? getPhotos());
  };

  const handleStorage = (event: StorageEvent) => {
    if (event.key === PHOTOS_KEY) {
      callback(getPhotos());
    }
  };

  window.addEventListener(PHOTOS_EVENT, handleCustom);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(PHOTOS_EVENT, handleCustom);
    window.removeEventListener("storage", handleStorage);
  };
}
