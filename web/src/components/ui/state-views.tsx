import { CircleAlert, SearchX } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./button";
import { IconTile } from "./icon-tile";

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="card flex flex-col items-start p-6">
      <IconTile icon={CircleAlert} tone="danger" />
      <p className="mt-4 font-heading text-lead font-semibold">Щось пішло не так</p>
      <p className="mt-2 text-muted">{message}</p>
      <Button variant="dark" className="mt-6" onClick={onRetry}>
        Спробувати ще раз
      </Button>
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-start p-6">
      <IconTile icon={SearchX} />
      <p className="mt-4 font-heading text-lead font-semibold">{title}</p>
      <p className="mt-2 max-w-[34ch] text-muted">{text}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
