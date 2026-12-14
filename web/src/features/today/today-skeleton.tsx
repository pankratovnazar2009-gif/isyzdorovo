/** Скелетон повторює геометрію екрана «Сьогодні»: заголовок, жовтий банер, трекер, БЖВ, картки страв. */
export function TodaySkeleton() {
  return (
    <div aria-busy="true" aria-label="Завантажуємо меню" className="flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div>
          <div className="skeleton h-4 w-32" />
          <div className="skeleton mt-2 h-9 w-56" />
        </div>
        <div className="skeleton size-12 rounded-full" />
      </div>
      <div className="skeleton h-40 w-full rounded-lg" />
      <div className="skeleton h-32 w-full rounded-lg" />
      <div className="grid grid-cols-3 gap-2.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton h-28 rounded-md" />
        ))}
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="skeleton h-48 w-full rounded-lg" />
      ))}
    </div>
  );
}
