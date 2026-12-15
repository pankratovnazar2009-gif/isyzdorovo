"use client";

import { useSyncExternalStore } from "react";

/** Подія Chrome/Edge, яка дозволяє показати системне вікно встановлення (немає в типах DOM). */
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export type InstallState = "unavailable" | "ready" | "installing" | "installed";

let deferred: BeforeInstallPromptEvent | null = null;
let state: InstallState = "unavailable";
const listeners = new Set<() => void>();

function set(next: InstallState) {
  state = next;
  listeners.forEach((l) => l());
}

// Подія може прийти ще до монтування компонентів — ловимо її одразу при завантаженні модуля.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    if (state !== "installed") set("ready");
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    set("installed");
  });
}

/** Показує системне вікно встановлення. Повертає true, якщо людина погодилась. */
export async function promptInstall(): Promise<boolean> {
  if (!deferred) return false;
  const event = deferred;
  set("installing");
  await event.prompt();
  const { outcome } = await event.userChoice;
  deferred = null;
  set(outcome === "accepted" ? "installed" : "unavailable");
  return outcome === "accepted";
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useInstallState(): InstallState {
  return useSyncExternalStore(subscribe, () => state, () => "unavailable");
}
