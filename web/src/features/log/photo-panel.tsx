"use client";

import { Camera } from "lucide-react";
import { useRef, useState } from "react";
import type { RecognizeView } from "@/lib/api/types";
import { fileToJpegBase64 } from "./image-resize";

type Item = RecognizeView["items"][number];
type Props = {
  enabled: boolean;
  pending: boolean;
  error: string | null;
  result: RecognizeView | null;
  onPhoto: (base64: string) => void;
  onPick: (item: Item) => void;
};

/** Фото тарілки → ШІ оцінює страви й грами; кожну людина відкриває, править і записує. */
export function PhotoPanel({ enabled, pending, error, result, onPhoto, onPick }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setLocalError(null);
    try {
      const b64 = await fileToJpegBase64(file);
      setPreview(`data:image/jpeg;base64,${b64}`);
      onPhoto(b64);
    } catch {
      setLocalError("Не вдалося прочитати фото. Спробуй інше.");
    }
  };

  if (!enabled) {
    return (
      <p className="card p-5 text-small text-muted">
        Розпізнавання фото ще не підключене на сервері (потрібен безкоштовний ключ Gemini). Поки що знайди продукт у пошуку або впиши вручну.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <input ref={inputRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} onChange={(e) => void onFile(e.target.files?.[0])} />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={pending}
        className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg bg-ink text-on-ink transition-transform duration-[var(--duration-micro)] active:scale-[0.98] focus-visible:outline-[2.5px] focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-80"
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- локальне прев'ю data: URL, оптимізувати нічого
          <img src={preview} alt="Фото їжі" className="absolute inset-0 size-full object-cover" />
        ) : null}
        <span className={`relative flex flex-col items-center gap-2 rounded-lg px-5 py-4 ${preview ? "bg-ink/70" : ""}`}>
          <Camera size={36} aria-hidden />
          <span className="font-bold">{pending ? "Розпізнаю…" : preview ? "Інше фото" : "Сфотографувати їжу"}</span>
        </span>
      </button>
      {localError || error ? <p role="alert" className="text-small font-semibold text-danger">{localError ?? error}</p> : null}
      {result ? (
        <div aria-live="polite" className="flex flex-col gap-2">
          {result.items.length === 0 ? <p className="text-small text-muted">{result.note ?? "Їжі на фото не знайшлося."}</p> : null}
          {result.items.map((i, idx) => (
            <button
              key={`${i.name}-${idx}`}
              type="button"
              onClick={() => onPick(i)}
              className="card flex items-center justify-between gap-3 rounded-md p-3.5 text-left transition-transform duration-[var(--duration-micro)] hover:bg-surface-2 active:scale-[0.98]"
            >
              <span className="min-w-0">
                <span className="block font-bold">{i.name}</span>
                <span className="text-label text-muted">≈ {i.grams} г · {Math.round((i.per100.kcal * i.grams) / 100)} ккал</span>
              </span>
              <span className="shrink-0 text-small font-bold underline decoration-accent decoration-[3px] underline-offset-4">Перевірити</span>
            </button>
          ))}
          {result.items.length > 0 ? <p className="text-label text-muted">Це оцінка ШІ — перевір вагу перед записом.</p> : null}
        </div>
      ) : null}
    </div>
  );
}
