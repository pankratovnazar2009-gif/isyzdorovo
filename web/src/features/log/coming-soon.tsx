import type { LucideIcon } from "lucide-react";
import { IconTile } from "@/components/ui/icon-tile";

/** Заглушка для функцій, які ще не підключені (штрихкод, фото). */
export function ComingSoon({ icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="card flex flex-col items-start gap-3 p-5">
      <IconTile icon={icon} />
      <p className="flex items-center gap-2 font-bold">
        {title}
        <span className="rounded-full bg-accent px-2 py-0.5 text-label font-bold text-on-accent">Скоро</span>
      </p>
      <p className="text-small text-muted">{text}</p>
    </div>
  );
}
