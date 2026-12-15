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

/**
 * Інтеграція Upstash у Vercel додає <ПРЕФІКС>_REST_API_URL/TOKEN (типово KV_…, але префікс можна змінити);
 * при ручному підключенні — UPSTASH_REDIS_REST_URL/TOKEN. Шукаємо будь-яку пару з таким закінченням.
 */
function redisEnv(): { url: string; token: string } | null {
  const pairs: [string, string][] = [
    ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"],
    ["KV_REST_API_URL", "KV_REST_API_TOKEN"],
    ...Object.keys(process.env)
      .filter((k) => k.endsWith("_REST_API_URL") || k.endsWith("_REDIS_REST_URL"))
      .map((k): [string, string] => [k, k.replace(/URL$/, "TOKEN")]),
  ];
  for (const [u, t] of pairs) {
    const url = process.env[u];
    const token = process.env[t];
    if (url && token) return { url, token };
  }
  return null;
}

export type StorageStatus = { mode: "redis" | "file" | "missing"; redisLikeEnv: string[] };

/** Для /api/health: лише назви змінних, без значень. */
export function storageStatus(): StorageStatus {
  const redisLikeEnv = Object.keys(process.env).filter((k) => /REDIS|KV_|UPSTASH/.test(k)).sort();
  const mode = redisEnv() ? "redis" : process.env.VERCEL ? "missing" : "file";
  return { mode, redisLikeEnv };
}

export function createStorage(): Storage {
  const redis = redisEnv();
  if (redis) return redisStorage(redis.url, redis.token);
  if (process.env.VERCEL) {
    throw new Error("На Vercel потрібна база: підключи Upstash Redis (Storage → Upstash) і зроби Redeploy.");
  }
  return fileStorage(process.env.DB_PATH ?? join(process.cwd(), ".data", "db.json"));
}
