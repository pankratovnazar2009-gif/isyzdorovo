import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { getAccountState } from "@/lib/server/session";

/** Перевірка входу — у Suspense, щоб каркас із навігацією показувався миттєво. */
async function Gate({ children }: { children: ReactNode }) {
  const state = await getAccountState();
  if (state.kind === "anonymous") redirect("/login");
  if (state.kind === "needsProfile") redirect("/onboarding");
  return children;
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AppShell>
      <Suspense fallback={<div className="skeleton h-16 w-56" aria-busy="true" />}>
        <Gate>{children}</Gate>
      </Suspense>
    </AppShell>
  );
}
