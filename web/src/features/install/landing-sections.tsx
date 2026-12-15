const BENEFITS = [
  { title: "Не треба вигадувати", text: "Меню на день уже чекає зранку. Не хочеш якусь страву — заміни її одним дотиком." },
  { title: "Порції саме під тебе", text: "Вкажи вагу, зріст і ціль — Тарілка підбере, скільки чого класти. Без підрахунку калорій і таблиць." },
  { title: "Тиждень наперед", text: "Сплануй страви на сім днів за кілька хвилин, а в будні просто відкривай і відмічай, що вже з'їдено." },
  {
    title: "Смачно й різноманітно",
    text: "195 рецептів восьми кухонь — від борщу й вареників до італійської, грузинської та азійської. Враховує, чого ти не їси.",
  },
];

const STEPS = [
  { title: "Встанови", text: "Одна кнопка вгорі сторінки — і Тарілка на робочому столі." },
  { title: "Розкажи про себе", text: "Номер телефону без SMS, вага, зріст, ціль і що любиш їсти. Хвилина часу." },
  { title: "Отримуй меню", text: "Щодня — готовий план. Можна ще й нагадування о 8:00." },
];

const FAQ = [
  {
    q: "Чому не з Google Play чи App Store?",
    a: "Тарілка встановлюється прямо з цієї сторінки: так само з'являється іконка, відкривається на весь екран і працює як звичайний застосунок. Без магазину і майже не займає місця.",
  },
  { q: "Це безкоштовно?", a: "Так, повністю." },
  { q: "Треба рахувати калорії?", a: "Ні. Норму застосунок рахує сам і підбирає порції — ти бачиш лише страви й скільки їх класти." },
  { q: "Працює на iPhone?", a: "Так. Відкрий сторінку в Safari, натисни «Поділитися» → «На екран Додому»." },
  { q: "Які дані ви зберігаєте?", a: "Лише номер телефону і параметри для розрахунку порцій. Нікому їх не передаємо." },
];

export function LandingBenefits() {
  return (
    <section className="mx-auto max-w-[1040px] px-6 pt-16" aria-labelledby="why-title">
      <p className="label">Навіщо</p>
      <h2 id="why-title" className="mt-2 max-w-[18ch] font-heading text-display font-bold">
        Менше думати про їжу. Більше — їсти смачно.
      </h2>
      <ol className="mt-8 grid gap-x-10 gap-y-7 md:grid-cols-2">
        {BENEFITS.map((b, i) => (
          <li key={b.title} className="flex gap-4 border-t border-line pt-5">
            <span className="num text-title font-bold text-faint" aria-hidden>
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 className="text-lead font-bold">{b.title}</h3>
              <p className="mt-1.5 text-muted">{b.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function LandingSteps() {
  return (
    <section className="mx-auto max-w-[1040px] px-6 pt-16" aria-labelledby="start-title">
      <h2 id="start-title" className="font-heading text-title font-bold">
        Як почати
      </h2>
      <ol className="mt-5 grid gap-3 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className="card flex items-start gap-4 p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent font-heading font-bold">{i + 1}</span>
            <div>
              <h3 className="font-bold">{s.title}</h3>
              <p className="mt-1 text-small text-muted">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function LandingFaq() {
  return (
    <section className="mx-auto max-w-[1040px] px-6 pt-16" aria-labelledby="faq-title">
      <h2 id="faq-title" className="font-heading text-title font-bold">
        Питання
      </h2>
      <div className="mt-4 divide-y divide-line border-y border-line">
        {FAQ.map((f) => (
          <details key={f.q} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm font-bold">
              {f.q}
              <span className="text-title leading-none text-faint transition-transform duration-[var(--duration-base)] ease-[var(--ease-out-quart)] group-open:rotate-45" aria-hidden>
                +
              </span>
            </summary>
            <p className="mt-2 max-w-[60ch] text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
