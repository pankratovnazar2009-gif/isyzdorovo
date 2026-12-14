import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { IconTile } from "@/components/ui/icon-tile";

/** Рядок списку налаштувань: іконка-плитка, підпис і значення праворуч. */
export function SettingsRow({ icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <IconTile icon={icon} size="sm" />
      <dt className="flex-1 font-semibold">{label}</dt>
      <dd className="text-right text-small font-bold text-muted">{children}</dd>
    </div>
  );
}
