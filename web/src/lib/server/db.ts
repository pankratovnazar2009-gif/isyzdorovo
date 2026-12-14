import { dbSchema, type Db } from "@/lib/domain/schemas";
import { createStorage, type Storage } from "./storage";

/**
 * Уся база — один JSON-документ: локально у файлі .data/db.json, на Vercel — в Upstash Redis (див. storage.ts).
 * Усі зміни йдуть через mutate(): читання → зміна → запис, по черзі в межах процесу.
 * Для великої кількості людей цей модуль замінюється на справжню БД (Postgres), інтерфейс лишається тим самим.
 */
const EMPTY: Db = { users: [], sessions: [], plans: [], products: [] };

const g = globalThis as typeof globalThis & { __dbLock?: Lock; __dbStorage?: Storage };
const storage = (): Storage => (g.__dbStorage ??= createStorage());

type Lock = { chain: Promise<unknown> };
const lock: Lock = (g.__dbLock ??= { chain: Promise.resolve() });

async function load(): Promise<Db> {
  const text = await storage().read();
  if (text === null) return structuredClone(EMPTY);
  const raw: unknown = JSON.parse(text);
  return dbSchema.parse(raw);
}

async function save(db: Db): Promise<void> {
  await storage().write(JSON.stringify(db));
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
