import { notFound } from "next/navigation";
import { z } from "zod";
import { ChooseMeal } from "@/features/week/choose-meal";
import { RECIPES } from "@/lib/domain/recipes";
import { isoDateSchema, mealSlotSchema } from "@/lib/domain/schemas";

export const instant = false;

const querySchema = z.object({ date: isoDateSchema, slot: mealSlotSchema, from: z.enum(["today"]).optional() });

export default async function ChooseMealPage({ searchParams }: PageProps<"/week/choose">) {
  const parsed = querySchema.safeParse(await searchParams);
  if (!parsed.success) notFound();
  const { date, slot, from } = parsed.data;
  const arts = Object.fromEntries(RECIPES.map((r) => [r.id, r.art]));
  return <ChooseMeal date={date} slot={slot} arts={arts} backHref={from === "today" ? "/today" : `/week?d=${date}`} />;
}
