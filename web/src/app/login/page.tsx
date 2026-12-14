import { redirect } from "next/navigation";
import { PlateArt } from "@/components/plate-art";
import { LoginForm } from "@/features/auth/login-form";
import { stagger } from "@/lib/client/stagger";
import { getAccountState } from "@/lib/server/session";

// Сторінка залежить від сесії/параметрів запиту — рендериться на кожен запит.
export const instant = false;

const FACTS = ["50+ рецептів", "Під твою норму", "Без SMS"];

export default async function LoginPage() {
  const state = await getAccountState();
  if (state.kind !== "anonymous") redirect("/");
  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col">
      <section className="relative overflow-hidden rounded-b-xl bg-accent px-6 pt-[max(env(safe-area-inset-top),24px)] pb-6">
        <p className="reveal flex items-center gap-2 font-heading text-lead font-bold">
          <span className="inline-block size-3 rounded-full border-[3px] border-ink border-t-surface" aria-hidden />
          Тарілка
        </p>
        <PlateArt className="reveal mx-auto mt-4 w-full max-w-[240px]" />
        <ul className="reveal mt-5 flex flex-wrap justify-center gap-2" style={stagger(1)}>
          {FACTS.map((f) => (
            <li key={f} className="rounded-full bg-surface/70 px-3 py-1.5 text-label font-bold">
              {f}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-1 flex-col px-6 pt-7 pb-[max(env(safe-area-inset-bottom),28px)]">
        <h1 className="reveal font-heading text-display font-bold" style={stagger(2)}>
          Їж смачно. <span className="rounded-sm bg-accent-soft px-1.5 [box-decoration-break:clone]">Без рису з куркою.</span>
        </h1>
        <p className="reveal mt-4 max-w-[34ch] text-muted" style={stagger(3)}>
          Щодня — сніданок, обід, вечеря й перекус під твою калорійність. Легкі та білкові страви, які не набридають.
        </p>
        <div className="reveal mt-8" style={stagger(4)}>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
