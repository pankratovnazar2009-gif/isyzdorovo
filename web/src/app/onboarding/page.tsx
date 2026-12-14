import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/features/profile/profile-form";
import { stagger } from "@/lib/client/stagger";
import { getAccountState } from "@/lib/server/session";

// Сторінка залежить від сесії/параметрів запиту — рендериться на кожен запит.
export const instant = false;

export default async function OnboardingPage() {
  const state = await getAccountState();
  if (state.kind === "anonymous") redirect("/login");
  const editing = state.kind === "ready";

  return (
    <main className="mx-auto max-w-[480px] px-5 pt-[max(env(safe-area-inset-top),24px)] pb-16">
      <div className="reveal flex items-center gap-3">
        {editing ? (
          <Link
            href="/settings"
            aria-label="Назад до профілю"
            className="flex size-11 items-center justify-center rounded-full bg-surface shadow-card transition-transform duration-[var(--duration-micro)] hover:bg-surface-2 active:scale-90"
          >
            <ArrowLeft size={20} aria-hidden />
          </Link>
        ) : null}
        <span className="rounded-full bg-accent px-3 py-1 text-label font-bold">{editing ? "Профіль" : "Знайомство"}</span>
      </div>
      <h1 className="reveal mt-5 font-heading text-display font-bold" style={stagger(1)}>
        {editing ? "Оновимо дані" : "Підберемо меню під тебе"}
      </h1>
      <p className="reveal mt-4 max-w-[34ch] text-muted" style={stagger(2)}>
        Хвилина на відповіді — і щодня матимеш готовий план харчування на свою калорійність.
      </p>
      <div className="reveal mt-8" style={stagger(3)}>
        <ProfileForm initial={editing ? state.profile : null} submitLabel={editing ? "Зберегти й оновити меню" : "Скласти меню"} />
      </div>
    </main>
  );
}
