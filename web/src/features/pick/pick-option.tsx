import { Check, Clock } from "lucide-react";
import Link from "next/link";
import { DishArt } from "@/components/dish-art/dish-art";
import { Button } from "@/components/ui/button";
import type { PickOptionView } from "@/lib/api/types";
import { fmtPortion } from "@/lib/client/labels";
import type { Recipe } from "@/lib/domain/schemas";

type Props = {
  option: PickOptionView;
  art: Recipe["art"];
  /** Кнопка «З'їм це» є лише в першого прийому — решта на потім. */
  onEat?: () => void;
  busy: boolean;
};

const CHIP = "rounded-full bg-surface-2 px-2 py-0.5 text-label font-bold";

export function PickOption({ option: o, art, onEat, busy }: Props) {
  return (
    <li className="card flex gap-3 rounded-md p-3">
      <DishArt art={art} seed={o.recipeId} className="size-[84px] shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col">
        <Link
          href={`/recipes/${o.recipeId}?x=${o.portion}&from=pick`}
          className="font-bold leading-snug decoration-accent decoration-[3px] underline-offset-4 hover:underline"
        >
          {o.name}
        </Link>
        <p className="mt-1.5 flex flex-wrap gap-1.5">
          {o.portion !== 1 ? <span className="rounded-full bg-accent-soft px-2 py-0.5 text-label font-bold">{fmtPortion(o.portion)} порції</span> : null}
          {o.timeMin ? (
            <span className={`${CHIP} inline-flex items-center gap-1`}>
              <Clock size={11} aria-hidden /> {o.timeMin} хв
            </span>
          ) : null}
        </p>
        {onEat ? (
          <Button variant="dark" size="sm" className="mt-2.5 self-start" onClick={onEat} disabled={busy}>
            <Check size={15} strokeWidth={2.6} aria-hidden /> З&apos;їм це
          </Button>
        ) : null}
      </div>
    </li>
  );
}
