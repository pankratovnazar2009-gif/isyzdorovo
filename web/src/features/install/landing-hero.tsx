import { PlateArt } from "@/components/plate-art";
import { stagger } from "@/lib/client/stagger";
import { InstallAction } from "./install-action";
import { PlateMark } from "./plate-mark";

const FACTS = ["195 рецептів", "8 кухонь", "Вхід без SMS"];

/** Перший екран: що це, і одразу — встановлення. */
export function LandingHero() {
  return (
    <section className="rounded-b-xl bg-accent px-6 pt-[max(env(safe-area-inset-top),20px)] pb-9">
      <div className="mx-auto max-w-[1040px]">
        <header className="reveal flex items-center justify-between">
          <p className="flex items-center gap-2 font-heading text-lead font-bold">
            <PlateMark className="size-8" />
            Тарілка
          </p>
          <span className="rounded-full bg-surface/70 px-3 py-1.5 text-label font-bold">Безкоштовно</span>
        </header>

        <div className="mt-8 grid items-center gap-10 md:grid-cols-[1.1fr_1fr]">
          <div className="max-w-[520px]">
            <h1 className="reveal font-heading text-hero font-bold" style={stagger(1)}>
              Що їсти сьогодні?{" "}
              <span className="rounded-sm bg-surface px-1.5 [box-decoration-break:clone]">Вже вирішено.</span>
            </h1>
            <p className="reveal mt-5 text-lead text-ink/80" style={stagger(2)}>
              Тарілка щоранку складає меню на день і сама рахує порції під твою вагу та ціль. Тобі лишається приготувати й
              поставити галочку.
            </p>
            <div className="reveal mt-7" style={stagger(3)}>
              <InstallAction />
            </div>
            <ul className="reveal mt-6 flex flex-wrap gap-2" style={stagger(4)}>
              {FACTS.map((f) => (
                <li key={f} className="rounded-full bg-surface/70 px-3 py-1.5 text-label font-bold">
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <PlateArt className="reveal mx-auto hidden w-full max-w-[380px] md:block" />
        </div>
      </div>
    </section>
  );
}
