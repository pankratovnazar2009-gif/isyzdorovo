import { stagger } from "@/lib/client/stagger";

/** Відеоогляд: вертикальний ролик у «телефоні». Вантажиться лише після натискання Play. */
export function LandingVideo() {
  return (
    <section id="overview" className="mx-auto max-w-[1040px] px-6 pt-14" aria-labelledby="overview-title">
      <div className="grid items-center gap-8 md:grid-cols-[1fr_1.1fr]">
        <div className="reveal md:order-2" style={stagger(5)}>
          <p className="label">Огляд за 30 секунд</p>
          <h2 id="overview-title" className="mt-2 font-heading text-display font-bold">
            Подивись, як це виглядає
          </h2>
          <p className="mt-3 max-w-[40ch] text-muted">
            Меню на сьогодні, заміна страви одним дотиком, план на тиждень і рецепти — без зайвих екранів і таблиць.
          </p>
        </div>
        <div className="reveal mx-auto w-full max-w-[300px] rounded-xl bg-ink p-2 shadow-card" style={stagger(6)}>
          <video
            className="aspect-[9/16] w-full rounded-lg bg-surface-2 object-cover"
            src="/video/overview.mp4"
            poster="/video/overview.jpg"
            controls
            playsInline
            preload="none"
            aria-label="Відеоогляд застосунку Тарілка"
          />
        </div>
      </div>
    </section>
  );
}
