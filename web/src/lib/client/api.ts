import type { z } from "zod";
import { apiErrorSchema } from "@/lib/api/types";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Method = "GET" | "POST" | "PUT" | "DELETE";

/** Запит до нашого API з валідацією відповіді через Zod-схему. */
export async function api<S extends z.ZodType>(schema: S, url: string, method: Method = "GET", body?: unknown): Promise<z.infer<S>> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "same-origin",
    });
  } catch {
    throw new ApiError("Немає зв'язку із сервером. Перевір інтернет.", 0);
  }

  const raw: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const parsed = apiErrorSchema.safeParse(raw);
    throw new ApiError(parsed.success ? parsed.data.error : `Помилка сервера (${res.status})`, res.status);
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new ApiError("Сервер повернув неочікувану відповідь", res.status);
  return parsed.data;
}

/** Локальна дата пристрою у форматі YYYY-MM-DD — «сьогодні» з погляду користувача. */
export function localIsoDate(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
