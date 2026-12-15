"use client";

import { useSyncExternalStore } from "react";

export type Platform = "ios" | "android" | "desktop";

/** Вбудовані браузери соцмереж не вміють встановлювати застосунки — треба відкрити в Chrome/Safari. */
export type PlatformInfo = { platform: Platform; inAppBrowser: boolean };

const IN_APP = /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|Bytedance|Telegram|Viber/i;

function detect(ua: string, touchMac: boolean): PlatformInfo {
  const ios = /iPhone|iPad|iPod/i.test(ua) || touchMac;
  const platform: Platform = ios ? "ios" : /Android/i.test(ua) ? "android" : "desktop";
  return { platform, inAppBrowser: IN_APP.test(ua) };
}

let cached: PlatformInfo | null = null;
function getSnapshot(): PlatformInfo {
  // iPadOS видає себе за Mac, але має сенсорний екран.
  cached ??= detect(navigator.userAgent, /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return cached;
}
const SERVER: PlatformInfo = { platform: "android", inAppBrowser: false };

export function usePlatform(): PlatformInfo {
  return useSyncExternalStore(
    () => () => undefined,
    getSnapshot,
    () => SERVER,
  );
}
