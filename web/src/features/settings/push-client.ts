import { z } from "zod";
import { pushSubscriptionSchema, type PushSubscriptionData } from "@/lib/domain/schemas";

/** Стан сповіщень на цьому пристрої — один тип замість кількох прапорців. */
export type PushState =
  | { kind: "unsupported" }
  | { kind: "needsInstall" } // iPhone: працює лише після «На початковий екран»
  | { kind: "denied" }
  | { kind: "off" }
  | { kind: "on"; endpoint: string };

const vapidKey = z.string().min(20).safeParse(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY);

function isIos(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

function isStandalone(): boolean {
  return window.matchMedia("(display-mode: standalone)").matches;
}

export async function readPushState(): Promise<PushState> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    return isIos() && !isStandalone() ? { kind: "needsInstall" } : { kind: "unsupported" };
  }
  if (!vapidKey.success) return { kind: "unsupported" };
  if (Notification.permission === "denied") return { kind: "denied" };
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription();
  return sub ? { kind: "on", endpoint: sub.endpoint } : { kind: "off" };
}

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = window.atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

/** Просить дозвіл і підписує пристрій. Повертає дані підписки для сервера. */
export async function subscribeDevice(): Promise<PushSubscriptionData> {
  if (!vapidKey.success) throw new Error("Сповіщення не налаштовані на сервері");
  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error("Дозвіл на сповіщення не надано");
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(vapidKey.data),
  });
  const raw: unknown = sub.toJSON();
  return pushSubscriptionSchema.parse(raw);
}

export async function unsubscribeDevice(): Promise<string | null> {
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription();
  if (!sub) return null;
  await sub.unsubscribe();
  return sub.endpoint;
}
