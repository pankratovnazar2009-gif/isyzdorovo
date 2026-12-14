import { randomBytes, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import type { Profile, User } from "@/lib/domain/schemas";
import { mutate, readDb } from "./db";

export const SESSION_COOKIE = "session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 180; // пів року

/** Стан облікового запису — один тип замість набору прапорців. */
export type AccountState =
  | { kind: "anonymous" }
  | { kind: "needsProfile"; user: User }
  | { kind: "ready"; user: User; profile: Profile };

export async function getAccountState(): Promise<AccountState> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return { kind: "anonymous" };
  const db = await readDb();
  const session = db.sessions.find((s) => s.token === token);
  const user = session && db.users.find((u) => u.id === session.userId);
  if (!user) return { kind: "anonymous" };
  return user.profile ? { kind: "ready", user, profile: user.profile } : { kind: "needsProfile", user };
}

export async function requireUser(): Promise<User | null> {
  const state = await getAccountState();
  return state.kind === "anonymous" ? null : state.user;
}

/** Вхід без перевірки: знаходимо користувача за номером або створюємо нового. */
export async function loginByPhone(phone: string): Promise<{ token: string; isNew: boolean }> {
  const token = randomBytes(32).toString("base64url");
  return mutate((db) => {
    let user = db.users.find((u) => u.phone === phone);
    const isNew = !user;
    if (!user) {
      user = {
        id: randomUUID(),
        phone,
        createdAt: new Date().toISOString(),
        profile: null,
        notify: { enabled: false, time: "08:00", timeZone: "Europe/Kyiv" },
        pushSubscriptions: [],
        lastNotifiedDate: null,
      };
      db.users.push(user);
    }
    db.sessions.push({ token, userId: user.id, createdAt: new Date().toISOString() });
    return { token, isNew };
  });
}

export async function setSessionCookie(token: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function logout(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await mutate((db) => void (db.sessions = db.sessions.filter((s) => s.token !== token)));
  store.delete(SESSION_COOKIE);
}
