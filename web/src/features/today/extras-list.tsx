import { Camera, PenLine, Plus, ScanBarcode, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { DishArt } from "@/components/dish-art/dish-art";
import type { ExtraView } from "@/lib/api/types";
import { fmtPortion } from "@/lib/client/labels";
import type { Recipe } from "@/lib/domain/schemas";

type Props = {
  extras: ExtraView[];
  arts: Record<string, Recipe["art"]>;
  removingId: string | null;
  onRemove: (id: string) => void;
};

const SOURCE_ICON: Record<"manual" | "barcode" | "photo", LucideIcon> = { manual: PenLine, barcode: ScanBarcode, photo: Camera };

function ExtraArt({ e, arts }: { e: ExtraView; arts: Record<string, Recipe["art"]> }) {
  if (e.recipeId) return <DishArt art={arts[e.recipeId]} seed={e.recipeId} className="size-12 shrink-0" />;
  const Icon = e.source === "recipe" ? PenLine : SOURCE_ICON[e.source];
  return (
    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent-soft" aria-hidden>
      <Icon size={20} />
    </span>
  );
}

/** Що з'їдено поза меню (додано з «Підібрати»): враховано в калоріях, можна прибрати помилкове. */
export function ExtrasList({ extras, arts, removingId, onRemove }: Props) {
  return (
    <section aria-labelledby="extras-title" className="flex flex-col gap-2.5">
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <h2 id="extras-title" className="font-heading text-title font-bold">
          Поза меню
        </h2>
        <Link href="/log" className="flex items-center gap-1 rounded-full px-2 py-1 text-small font-bold underline decoration-accent decoration-[3px] underline-offset-4 hover:bg-surface-2">
          <Plus size={15} aria-hidden /> Записати
        </Link>
      </div>
      {extras.length === 0 ? (
        <p className="text-small text-muted">З&apos;їв щось не з меню? Запиши — і «Підібрати» врахує це на решту дня.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {extras.map((e) => (
            <li key={e.id} className={`card flex items-center gap-3 rounded-md p-2.5 pr-3 ${removingId === e.id ? "opacity-50" : ""}`}>
              <ExtraArt e={e} arts={arts} />
              <div className="min-w-0 flex-1">
                {e.recipeId ? (
                  <Link href={`/recipes/${e.recipeId}?x=${e.portion ?? 1}`} className="block truncate font-bold hover:underline">
                    {e.name}
                  </Link>
                ) : (
                  <p className="truncate font-bold">{e.name}</p>
                )}
                {e.grams !== null || (e.portion !== null && e.portion !== 1) ? (
                  <p className="text-label text-muted">{e.grams !== null ? `${e.grams} г` : `${fmtPortion(e.portion ?? 1)} порції`}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => onRemove(e.id)}
                disabled={removingId !== null}
                aria-label={`Прибрати «${e.name}»`}
                className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted transition-[background-color,color,transform] duration-[var(--duration-micro)] hover:bg-danger-soft hover:text-danger active:scale-90 disabled:opacity-45"
              >
                <X size={18} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
