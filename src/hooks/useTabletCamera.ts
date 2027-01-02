"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CameraFacing = "environment" | "user";
export type CameraStatus = "loading" | "ready" | "fallback";

export function useTabletCamera(initialFacing: CameraFacing) {
  const [facing, setFacing] = useState<CameraFacing>(initialFacing);
  const [status, setStatus] = useState<CameraStatus>("loading");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(
    async (targetFacing: CameraFacing) => {
      stopStream();
      setStatus("loading");

      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setStatus("fallback");
        return;
      }

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: targetFacing },
              width: { ideal: 960 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        } catch {
          // Si falla la cámara trasera/frontal concreta, probar cualquier cámara disponible
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => undefined);
        }
        setStatus("ready");
      } catch {
        setStatus("fallback");
      }
    },
    [stopStream]
  );

  useEffect(() => {
    void startCamera(facing);
    return () => {
      stopStream();
    };
  }, [facing, startCamera, stopStream]);

  const toggleFacing = useCallback(() => {
    setFacing((prev) => (prev === "environment" ? "user" : "environment"));
  }, []);

  const retryCamera = useCallback(() => {
    void startCamera(facing);
  }, [facing, startCamera]);

  return {
    videoRef,
    facing,
    status,
    toggleFacing,
    retryCamera,
  };
}
