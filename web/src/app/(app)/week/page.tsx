import { z } from "zod";
import { WeekView } from "@/features/week/week-view";
import { RECIPES } from "@/lib/domain/recipes";
import { isoDateSchema } from "@/lib/domain/schemas";

export const instant = false;

export default async function WeekPage({ searchParams }: PageProps<"/week">) {
  const sp = await searchParams;
  const day = z.object({ d: isoDateSchema }).safeParse(sp);
  const arts = Object.fromEntries(RECIPES.map((r) => [r.id, r.art]));
  return (
    <div>
      <p className="reveal text-small font-semibold text-muted">Обери страви наперед — у день лише познач з&apos;їдене</p>
      <h1 className="reveal mt-1 mb-5 font-heading text-display font-bold">Тиждень</h1>
      <WeekView arts={arts} initialDate={day.success ? day.data.d : null} />
    </div>
  );
}
