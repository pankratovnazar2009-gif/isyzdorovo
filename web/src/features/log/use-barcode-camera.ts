"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CameraState = { kind: "idle" } | { kind: "starting" } | { kind: "scanning" } | { kind: "error"; message: string };

const NOT_SECURE = "Камера доступна лише через https. Введи цифри під штрихкодом вручну.";
const NO_ACCESS = "Не вдалося увімкнути камеру. Дозволь доступ або введи цифри вручну.";

/**
 * Сканує штрихкод камерою (ZXing, завантажується лише коли потрібен). Камера в браузері працює
 * тільки на https або localhost — інакше одразу пояснюємо і пропонуємо ввести цифри вручну.
 */
export function useBarcodeCamera(onCode: (code: string) => void) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const [state, setState] = useState<CameraState>({ kind: "idle" });

  const stop = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
    setState({ kind: "idle" });
  }, []);

  const start = useCallback(async () => {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setState({ kind: "error", message: NOT_SECURE });
      return;
    }
    setState({ kind: "starting" });
    try {
      const { BrowserMultiFormatReader } = await import("@zxing/browser");
      const video = videoRef.current;
      if (!video) return;
      const controls = await new BrowserMultiFormatReader().decodeFromConstraints({ video: { facingMode: "environment" } }, video, (result) => {
        const text = result?.getText();
        if (text && /^\d{6,14}$/.test(text)) {
          controls.stop();
          stopRef.current = null;
          setState({ kind: "idle" });
          onCode(text);
        }
      });
      stopRef.current = () => controls.stop();
      setState({ kind: "scanning" });
    } catch {
      setState({ kind: "error", message: NO_ACCESS });
    }
  }, [onCode]);

  // Пішли з екрана — камеру вимикаємо.
  useEffect(() => () => stopRef.current?.(), []);

  return { videoRef, state, start, stop };
}
