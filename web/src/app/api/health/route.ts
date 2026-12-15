import { readDb } from "@/lib/server/db";
import { storageStatus } from "@/lib/server/storage";

/** Діагностика деплою: чи підключена база. Не повертає жодних значень змінних чи даних користувачів. */
export async function GET() {
  const status = storageStatus();
  try {
    const db = await readDb();
    void db;
    return Response.json({ ok: true, ...status });
  } catch (e) {
    const error = e instanceof Error ? e.message : "unknown";
    return Response.json({ ok: false, ...status, error }, { status: 503 });
  }
}
