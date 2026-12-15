import { InstallAction } from "./install-action";
import { LandingHero } from "./landing-hero";
import { LandingBenefits, LandingFaq, LandingSteps } from "./landing-sections";
import { LandingVideo } from "./landing-video";

/** Сторінка, яку бачить людина, коли відкриває посилання в браузері: встановлення, опис і відеоогляд. */
export function InstallLanding() {
  return (
    <main className="min-h-dvh pb-[max(env(safe-area-inset-bottom),32px)]">
      <LandingHero />
      <LandingVideo />
      <LandingBenefits />
      <LandingSteps />
      <LandingFaq />
      <section className="mx-auto max-w-[1040px] px-6 pt-16">
        <div className="rounded-xl bg-ink p-7 text-on-ink md:flex md:items-center md:justify-between md:gap-10 md:p-10">
          <div>
            <h2 className="font-heading text-display font-bold">Спробуй уже сьогодні</h2>
            <p className="mt-2 text-on-ink/70">Перше меню буде готове за хвилину після встановлення.</p>
          </div>
          <div className="mt-6 md:mt-0 md:w-[340px]">
            <InstallAction tone="dark" />
          </div>
        </div>
      </section>
      <footer className="mx-auto max-w-[1040px] px-6 pt-10 text-label text-faint">© Тарілка</footer>
    </main>
  );
}
