import type { z } from "zod";
import type { MeView } from "@/lib/api/types";
import { recommendedKcal, targetKcal } from "@/lib/domain/nutrition";
import type { User } from "@/lib/domain/schemas";
import { getAccountState, type AccountState } from "./session";

export function jsonError(status: number, error: string): Response {
  return Response.json({ error }, { status });
}

type Parsed<T> = { ok: true; data: T } | { ok: false; response: Response };

/** Читає й валідує тіло запиту. Невалідне тіло → 400 з першим повідомленням Zod. */
export async function parseBody<S extends z.ZodType>(req: Request, schema: S): Promise<Parsed<z.infer<S>>> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return { ok: false, response: jsonError(400, "Некоректний JSON") };
  }
  const result = schema.safeParse(raw);
  if (!result.success) {
    return { ok: false, response: jsonError(400, result.error.issues[0]?.message ?? "Некоректні дані") };
  }
  return { ok: true, data: result.data };
}

type Ready = Extract<AccountState, { kind: "ready" }>;

/** Для маршрутів, яким потрібен заповнений профіль. */
export async function requireReady(): Promise<{ ok: true; state: Ready } | { ok: false; response: Response }> {
  const state = await getAccountState();
  if (state.kind === "anonymous") return { ok: false, response: jsonError(401, "Потрібно увійти") };
  if (state.kind === "needsProfile") return { ok: false, response: jsonError(409, "Спершу заповни профіль") };
  return { ok: true, state };
}

export function toMeView(user: User): MeView {
  return {
    phone: user.phone,
    profile: user.profile,
    recommendedKcal: user.profile ? recommendedKcal(user.profile) : null,
    targetKcal: user.profile ? targetKcal(user.profile) : null,
    notify: user.notify,
    pushDevices: user.pushSubscriptions.length,
  };
}
