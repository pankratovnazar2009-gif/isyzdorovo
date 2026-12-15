"use client";

import type { ReactNode } from "react";
import { useDisplayMode } from "./display-mode";
import { InstallLanding } from "./install-landing";
import { SplashScreen } from "./splash-screen";
import { useSplash } from "./use-splash";

/**
 * Застосунок працює лише встановленим: у звичайній вкладці браузера замість нього — сторінка встановлення.
 * У встановленому застосунку спершу заставка, а під нею вже вантажаться дані першого екрана.
 */
export function AppGate({ children }: { children: ReactNode }) {
  const mode = useDisplayMode();
  const phase = useSplash(mode === "standalone");

  // На сервері (unknown) застосунок рендериться прихованим — так дерево не перемонтовується після гідратації.
  return (
    <>
      {mode !== "browser" && <div style={{ display: mode === "unknown" ? "none" : "contents" }}>{children}</div>}
      {mode === "browser" && <InstallLanding />}
      {(mode === "unknown" || (mode === "standalone" && phase !== "done")) && <SplashScreen leaving={mode === "standalone" && phase === "leaving"} />}
    </>
  );
}
