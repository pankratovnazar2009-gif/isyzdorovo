import { redirect } from "next/navigation";
import { getAccountState } from "@/lib/server/session";

// Сторінка залежить від сесії/параметрів запиту — рендериться на кожен запит.
export const instant = false;

export default async function Home() {
  const state = await getAccountState();
  if (state.kind === "anonymous") redirect("/login");
  if (state.kind === "needsProfile") redirect("/onboarding");
  redirect("/today");
}
