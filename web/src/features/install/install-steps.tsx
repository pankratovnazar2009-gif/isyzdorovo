import { EllipsisVertical, Share, SquarePlus } from "lucide-react";
import type { ReactNode } from "react";
import type { Platform } from "./platform";

type Step = { icon: ReactNode; text: ReactNode };

const IOS: Step[] = [
  { icon: <Share className="size-5" aria-hidden />, text: <>Натисни <b>«Поділитися»</b> внизу Safari</> },
  { icon: <SquarePlus className="size-5" aria-hidden />, text: <>Обери <b>«На екран Додому»</b></> },
  { icon: <span className="font-heading text-small font-bold">OK</span>, text: <>Натисни <b>«Додати»</b> — іконка з’явиться на екрані</> },
];

const OTHER: Step[] = [
  { icon: <EllipsisVertical className="size-5" aria-hidden />, text: <>Відкрий меню браузера <b>⋮</b></> },
  { icon: <SquarePlus className="size-5" aria-hidden />, text: <>Обери <b>«Встановити застосунок»</b> або «Додати на головний екран»</> },
  { icon: <span className="font-heading text-small font-bold">OK</span>, text: <>Підтверди — і відкривай Тарілку з робочого столу</> },
];

/** Ручна інструкція: на iPhone інакше не можна, на Android — якщо браузер не показав кнопку встановлення. */
export function InstallSteps({ platform, tone = "light" }: { platform: Platform; tone?: "light" | "dark" }) {
  const steps = platform === "ios" ? IOS : OTHER;
  const tile = tone === "dark" ? "bg-on-ink/10 text-on-ink" : "bg-surface text-ink shadow-card";
  return (
    <ol className="flex flex-col gap-3" aria-label="Як встановити">
      {steps.map((s, i) => (
        <li key={i} className="flex items-center gap-3">
          <span className={`grid size-11 shrink-0 place-items-center rounded-md ${tile}`}>{s.icon}</span>
          <span className="text-small">
            <span className="mr-1 font-heading font-bold opacity-50">{i + 1}.</span>
            {s.text}
          </span>
        </li>
      ))}
    </ol>
  );
}
