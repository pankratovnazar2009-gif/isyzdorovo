import { readDb, mutate } from "@/lib/server/db";
import { jsonError } from "@/lib/server/http";
import { dateInZone, ensurePlan, toPlanView } from "@/lib/server/plans";
import { pushConfigured, sendToUser } from "@/lib/server/push";

const SLOT_UK = { breakfast: "Сніданок", lunch: "Обід", dinner: "Вечеря", snack: "Перекус" } as const;

function timeInZone(timeZone: string, at: Date): string {
  try {
    return new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(at);
  } catch {
    return at.toISOString().slice(11, 16);
  }
}

/**
 * Vercel Cron (тариф Hobby) викликає раз на день о 06:00 UTC (08:00/09:00 за Києвом); для точного часу
 * нагадувань можна додатково викликати раз на 15 хв зовнішнім cron (напр. cron-job.org) з тим самим CRON_SECRET.
 * Кожному, у кого настав час нагадування і сьогодні ще не надсилали, генерує меню і шле сповіщення.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return jsonError(401, "Unauthorized");
  if (!pushConfigured()) return jsonError(503, "VAPID-ключі не налаштовані");

  const now = new Date();
  const db = await readDb();
  const due = db.users.filter((u) => {
    if (!u.profile || !u.notify.enabled || u.pushSubscriptions.length === 0) return false;
    const today = dateInZone(u.notify.timeZone, now);
    return u.lastNotifiedDate !== today && timeInZone(u.notify.timeZone, now) >= u.notify.time;
  });

  let sent = 0;
  for (const candidate of due) {
    const today = dateInZone(candidate.notify.timeZone, now);
    const result = await mutate((d) => {
      const u = d.users.find((x) => x.id === candidate.id);
      if (!u?.profile || u.lastNotifiedDate === today) return null;
      u.lastNotifiedDate = today;
      return { user: structuredClone(u), view: toPlanView(ensurePlan(d, u, u.profile, today), u.profile) };
    });
    if (!result) continue;
    const lines = result.view.meals.map((m) => `${SLOT_UK[m.slot]}: ${m.name}`);
    sent += await sendToUser(result.user, {
      title: "Меню на сьогодні готове",
      body: lines.join("\n"),
      url: "/today",
    });
  }
  return Response.json({ checked: db.users.length, due: due.length, sent });
}
