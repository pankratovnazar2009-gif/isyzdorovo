"use client";

import { Check, Copy, Download } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { InstallSteps } from "./install-steps";
import { promptInstall, useInstallState } from "./install-prompt";
import { usePlatform } from "./platform";

type Props = { tone?: "light" | "dark" };

/** Головна дія сторінки: кнопка встановлення або інструкція — залежно від телефона й браузера. */
export function InstallAction({ tone = "light" }: Props) {
  const { platform, inAppBrowser } = usePlatform();
  const install = useInstallState();
  const [showSteps, setShowSteps] = useState(false);
  const [copied, setCopied] = useState(false);
  const btn = tone === "dark" ? "primary" : "dark";

  if (install === "installed") {
    return (
      <p className="flex items-start gap-3 text-body font-semibold" role="status">
        <Check className="mt-0.5 size-5 shrink-0" aria-hidden />
        Готово! Знайди «Тарілку» на робочому столі й відкрий її звідти.
      </p>
    );
  }

  if (inAppBrowser) {
    const copy = async () => {
      await navigator.clipboard.writeText(window.location.origin).catch(() => undefined);
      setCopied(true);
    };
    return (
      <div className="flex flex-col gap-3">
        <p className="text-small font-semibold">
          Тут встановити не вийде. Відкрий посилання в {platform === "ios" ? "Safari" : "Chrome"} — через меню «Відкрити в браузері» або
          скопіюй його:
        </p>
        <Button variant={btn} size="lg" block onClick={copy}>
          {copied ? <Check className="size-5" aria-hidden /> : <Copy className="size-5" aria-hidden />}
          {copied ? "Посилання скопійовано" : "Скопіювати посилання"}
        </Button>
      </div>
    );
  }

  if (platform === "ios") return <InstallSteps platform="ios" tone={tone} />;

  const onInstall = async () => {
    if (install === "ready") {
      const ok = await promptInstall();
      if (!ok) setShowSteps(false);
      return;
    }
    setShowSteps(true);
  };

  return (
    <div className="flex flex-col gap-4">
      <Button variant={btn} size="lg" block onClick={onInstall} disabled={install === "installing"} aria-expanded={showSteps}>
        <Download className="size-5" aria-hidden />
        Встановити застосунок
      </Button>
      {showSteps && <InstallSteps platform={platform} tone={tone} />}
      {platform === "desktop" && (
        <p className="text-label font-semibold opacity-70">Зручніше на телефоні — відкрий це посилання там.</p>
      )}
    </div>
  );
}
