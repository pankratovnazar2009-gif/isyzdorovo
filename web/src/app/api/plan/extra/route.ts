import { extraAddBodySchema, extraRemoveBodySchema } from "@/lib/api/types";
import { getRecipe } from "@/lib/domain/recipes";
import { isoDateSchema } from "@/lib/domain/schemas";
import { jsonError, parseBody, requireReady } from "@/lib/server/http";
import { addExtra, planResponse, removeExtra } from "@/lib/server/plans";
import { saveUserProduct } from "@/lib/server/products";

/** Записати з'їдене поза меню: страву з бази або будь-яку їжу (вручну, штрихкод, фото). */
export async function POST(req: Request) {
  const auth = await requireReady();
  if (!auth.ok) return auth.response;
  const body = await parseBody(req, extraAddBodySchema);
  if (!body.ok) return body.response;
  const b = body.data;
  if (!isoDateSchema.safeParse(b.date).success) return jsonError(400, "Некоректна дата");
  const { user, profile } = auth.state;

  if ("recipeId" in b) {
    if (!getRecipe(b.recipeId)) return jsonError(404, "Такого рецепта немає");
    return planResponse(await addExtra(user, profile, b.date, { kind: "recipe", recipeId: b.recipeId, portion: b.portion }), profile);
  }
  // Новий продукт зі штрихкодом, якого не було в базі, — зберігаємо, щоб наступного разу знайшовся одразу.
  if (b.food.barcode && b.food.per100) await saveUserProduct(b.food.barcode, b.food.name, b.food.per100);
  return planResponse(await addExtra(user, profile, b.date, { kind: "food", ...b.food }), profile);
}

/** Прибрати помилково додане. */
export async function DELETE(req: Request) {
  const auth = await requireReady();
  if (!auth.ok) return auth.response;
  const body = await parseBody(req, extraRemoveBodySchema);
  if (!body.ok) return body.response;
  if (!isoDateSchema.safeParse(body.data.date).success) return jsonError(400, "Некоректна дата");
  const { user, profile } = auth.state;
  return planResponse(await removeExtra(user, profile, body.data.date, body.data.id), profile);
}
