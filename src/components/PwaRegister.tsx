"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      if (process.env.NODE_ENV === "production") {
        navigator.serviceWorker.register("/sw.js").catch(() => undefined);
      } else {
        // En desarrollo, desregistrar cualquier Service Worker previo para evitar caché obsoleta
        navigator.serviceWorker
          .getRegistrations()
          .then((registrations) => {
            for (const reg of registrations) {
              void reg.unregister();
            }
          })
          .catch(() => undefined);

        if ("caches" in window) {
          window.caches
            .keys()
            .then((keys) => Promise.all(keys.map((k) => window.caches.delete(k))))
            .catch(() => undefined);
        }
      }
    }

    // Prevent accidental long-press context menu and Safari pinch-zoom gestures
    const preventDefault = (event: Event) => {
      event.preventDefault();
    };

    document.addEventListener("contextmenu", preventDefault);
    document.addEventListener("gesturestart", preventDefault, { passive: false });
    document.addEventListener("gesturechange", preventDefault, { passive: false });
    document.addEventListener("gestureend", preventDefault, { passive: false });

    return () => {
      document.removeEventListener("contextmenu", preventDefault);
      document.removeEventListener("gesturestart", preventDefault);
      document.removeEventListener("gesturechange", preventDefault);
      document.removeEventListener("gestureend", preventDefault);
    };
  }, []);

  return null;
}
