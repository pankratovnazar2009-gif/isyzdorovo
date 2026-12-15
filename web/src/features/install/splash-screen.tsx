import { PlateMark } from "./plate-mark";

type Props = { leaving?: boolean };

/** Заставка при запуску: тарілка «малюється», з'являються прибори й назва, знизу — смужка завантаження. */
export function SplashScreen({ leaving = false }: Props) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`splash fixed inset-0 z-50 flex flex-col items-center justify-center bg-accent px-6 ${leaving ? "splash-leave" : ""}`}
    >
      <PlateMark animated className="w-[min(46vw,200px)]" />
      <p className="splash-word mt-7 font-heading text-display font-bold">Тарілка</p>
      <p className="splash-tag mt-2 text-small font-semibold text-ink/70">Готуємо меню на сьогодні</p>
      <div className="splash-track mt-8 h-1.5 w-40 overflow-hidden rounded-full bg-ink/12" aria-hidden>
        <div className="splash-bar h-full rounded-full bg-ink" />
      </div>
      <span className="sr-only">Завантаження…</span>
    </div>
  );
}
