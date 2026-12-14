import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { z } from "zod";

/** Де лежить уся база одним JSON-документом: файл локально або Redis (Upstash) на Vercel. */
export type Storage = { read: () => Promise<string | null>; write: (text: string) => Promise<void> };

const KEY = "tarilka:db";

/** На Vercel файлова система лише для читання — там база живе в Upstash Redis (REST, без додаткових пакетів). */
function redisStorage(url: string, token: string): Storage {
  const resultSchema = z.object({ result: z.string().nullable().optional(), error: z.string().optional() });
  const call = async (command: unknown[]) => {
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(command),
      cache: "no-store",
    });
    const body = resultSchema.parse(await res.json());
    if (!res.ok || body.error) throw new Error(`Redis: ${body.error ?? res.status}`);
    return body.result ?? null;
  };
  return {
    read: () => call(["GET", KEY]),
    write: async (text) => {
      await call(["SET", KEY, text]);
    },
  };
}

function fileStorage(path: string): Storage {
  return {
    read: async () => {
      try {
        return await readFile(/*turbopackIgnore: true*/ path, "utf8");
      } catch (e) {
        if (e instanceof Error && "code" in e && e.code === "ENOENT") return null;
        throw e;
      }
    },
    write: async (text) => {
      await mkdir(/*turbopackIgnore: true*/ dirname(path), { recursive: true });
      const tmp = `${path}.${process.pid}.tmp`;
      await writeFile(/*turbopackIgnore: true*/ tmp, text, "utf8");
      await rename(/*turbopackIgnore: true*/ tmp, path);
    },
  };
}

/** Інтеграція Upstash у Vercel додає KV_REST_API_*; при ручному підключенні — UPSTASH_REDIS_REST_*. */
export function createStorage(): Storage {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return redisStorage(url, token);
  if (process.env.VERCEL) {
    throw new Error("На Vercel потрібна база: підключи Upstash Redis (Storage → Upstash) і зроби Redeploy.");
  }
  return fileStorage(process.env.DB_PATH ?? join(process.cwd(), ".data", "db.json"));
}
