"use client";

import { useSyncExternalStore } from "react";

/** standalone — відкрито як встановлений застосунок; browser — звичайна вкладка; unknown — сервер/гідратація. */
export type DisplayMode = "standalone" | "browser" | "unknown";

const QUERY =
  "(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui), (display-mode: window-controls-overlay)";

function isStandalone(): boolean {
  const iosStandalone = "standalone" in navigator && (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return iosStandalone || window.matchMedia(QUERY).matches;
}

/**
 * Під час розробки застосунок відкривається і в браузері, щоб його можна було тестувати.
 * Сторінку встановлення локально можна подивитися через ?gate=1.
 */
function gateEnabled(): boolean {
  if (process.env.NODE_ENV === "production") return true;
  return new URLSearchParams(window.location.search).has("gate");
}

function subscribe(onChange: () => void): () => void {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

const getSnapshot = (): DisplayMode => (isStandalone() || !gateEnabled() ? "standalone" : "browser");
const getServerSnapshot = (): DisplayMode => "unknown";

export function useDisplayMode(): DisplayMode {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
