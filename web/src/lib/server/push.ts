import * as webpush from "web-push";
import { z } from "zod";
import type { PushSubscriptionData, User } from "@/lib/domain/schemas";
import { mutate } from "./db";

const envSchema = z.object({
  NEXT_PUBLIC_VAPID_PUBLIC_KEY: z.string().min(20),
  VAPID_PRIVATE_KEY: z.string().min(20),
  VAPID_SUBJECT: z.string().min(5),
});

let configured: boolean | null = null;

/** Налаштовує web-push із змінних середовища. false — ключі не задані, сповіщення вимкнені. */
export function pushConfigured(): boolean {
  if (configured !== null) return configured;
  const env = envSchema.safeParse(process.env);
  if (!env.success) {
    configured = false;
    return false;
  }
  webpush.setVapidDetails(env.data.VAPID_SUBJECT, env.data.NEXT_PUBLIC_VAPID_PUBLIC_KEY, env.data.VAPID_PRIVATE_KEY);
  configured = true;
  return true;
}

export type PushPayload = { title: string; body: string; url: string };

/** Надсилає сповіщення на всі пристрої користувача; прострочені підписки видаляє. */
export async function sendToUser(user: User, payload: PushPayload): Promise<number> {
  if (!pushConfigured()) return 0;
  const dead: string[] = [];
  let sent = 0;
  await Promise.all(
    user.pushSubscriptions.map(async (sub: PushSubscriptionData) => {
      try {
        await webpush.sendNotification(sub, JSON.stringify(payload), { TTL: 60 * 60 * 6 });
        sent += 1;
      } catch (e) {
        if (e instanceof webpush.WebPushError && (e.statusCode === 404 || e.statusCode === 410)) dead.push(sub.endpoint);
        else console.error("push failed", e);
      }
    }),
  );
  if (dead.length) {
    await mutate((db) => {
      const u = db.users.find((x) => x.id === user.id);
      if (u) u.pushSubscriptions = u.pushSubscriptions.filter((s) => !dead.includes(s.endpoint));
    });
  }
  return sent;
}
