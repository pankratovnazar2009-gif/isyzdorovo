import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { dbSchema, type Db } from "@/lib/domain/schemas";

/**
 * Просте сховище у JSON-файлі для першої версії.
 * Усі зміни йдуть через mutate(): читання → зміна → атомарний запис, по черзі.
 * Для продакшену цей модуль замінюється на справжню БД (Postgres), інтерфейс лишається тим самим.
 */
const DB_PATH = process.env.DB_PATH ?? join(process.cwd(), ".data", "db.json");
const EMPTY: Db = { users: [], sessions: [], plans: [], products: [] };

type Lock = { chain: Promise<unknown> };
const g = globalThis as typeof globalThis & { __dbLock?: Lock };
const lock: Lock = (g.__dbLock ??= { chain: Promise.resolve() });

async function load(): Promise<Db> {
  let text: string;
  try {
    text = await readFile(/*turbopackIgnore: true*/ DB_PATH, "utf8");
  } catch (e) {
    if (e instanceof Error && "code" in e && e.code === "ENOENT") return structuredClone(EMPTY);
    throw e;
  }
  const raw: unknown = JSON.parse(text);
  return dbSchema.parse(raw);
}

async function save(db: Db): Promise<void> {
  await mkdir(/*turbopackIgnore: true*/ dirname(DB_PATH), { recursive: true });
  const tmp = `${DB_PATH}.${process.pid}.tmp`;
  await writeFile(/*turbopackIgnore: true*/ tmp, JSON.stringify(db, null, 1), "utf8");
  await rename(/*turbopackIgnore: true*/ tmp, DB_PATH);
}

export function readDb(): Promise<Db> {
  // Читання теж стає в чергу, щоб не прочитати напівзаписаний стан.
  const run = lock.chain.then(load, load);
  lock.chain = run.catch(() => undefined);
  return run;
}

export function mutate<T>(fn: (db: Db) => T): Promise<T> {
  const run = lock.chain.then(async () => {
    const db = await load();
    const result = fn(db);
    await save(db);
    return result;
  });
  lock.chain = run.catch(() => undefined);
  return run;
}
