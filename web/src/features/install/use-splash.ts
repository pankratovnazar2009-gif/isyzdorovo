"use client";

import { useEffect, useState } from "react";

export type SplashPhase = "show" | "leaving" | "done";

const KEY = "tarilka:splash";
/** Перший запуск за сесію — повна анімація; перезавантаження — коротко, щоб не дратувало. */
const FIRST_MS = 1500;
const REPEAT_MS = 450;
const LEAVE_MS = 320;

export function useSplash(active: boolean): SplashPhase {
  const [phase, setPhase] = useState<SplashPhase>("show");

  useEffect(() => {
    if (!active) return;
    let hold = FIRST_MS;
    try {
      if (sessionStorage.getItem(KEY)) hold = REPEAT_MS;
      sessionStorage.setItem(KEY, "1");
    } catch {
      // приватний режим без sessionStorage — просто повна заставка
    }
    const leave = setTimeout(() => setPhase("leaving"), hold);
    const done = setTimeout(() => setPhase("done"), hold + LEAVE_MS);
    return () => {
      clearTimeout(leave);
      clearTimeout(done);
    };
  }, [active]);

  return phase;
}
