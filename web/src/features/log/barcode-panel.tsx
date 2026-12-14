"use client";

import { ScanBarcode } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useBarcodeCamera } from "./use-barcode-camera";

type Props = { looking: boolean; error: string | null; notFoundCode: string | null; onCode: (code: string) => void };

/** Камера зі штрихкодом + запасний варіант: ввести цифри з-під штрихкоду. */
export function BarcodePanel({ looking, error, notFoundCode, onCode }: Props) {
  const [typed, setTyped] = useState("");
  const { videoRef, state, start } = useBarcodeCamera(onCode);
  const cameraOn = state.kind === "starting" || state.kind === "scanning";
  const valid = /^\d{6,14}$/.test(typed);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative overflow-hidden rounded-lg bg-ink">
        <video ref={videoRef} muted playsInline className={`aspect-[4/3] w-full object-cover ${cameraOn ? "" : "hidden"}`} aria-label="Камера для штрихкоду" />
        {cameraOn ? (
          <span className="pointer-events-none absolute inset-x-8 top-1/2 h-0.5 -translate-y-1/2 bg-accent" aria-hidden />
        ) : (
          <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 p-6 text-center text-on-ink">
            <ScanBarcode size={40} aria-hidden />
            <p className="text-small">Наведи камеру на штрихкод йогурту, батончика чи будь-якого продукту</p>
            <Button onClick={() => void start()}>Увімкнути камеру</Button>
          </div>
        )}
      </div>
      <p className="text-small text-muted" aria-live="polite">
        {state.kind === "error" ? state.message : state.kind === "starting" ? "Вмикаю камеру…" : state.kind === "scanning" ? "Шукаю штрихкод…" : null}
      </p>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) onCode(typed);
        }}
      >
        <label className="flex-1">
          <span className="sr-only">Цифри штрихкоду</span>
          <input
            inputMode="numeric"
            value={typed}
            onChange={(e) => setTyped(e.target.value.replace(/\D/g, "").slice(0, 14))}
            placeholder="Або введи цифри: 4820…"
            className="num h-12 w-full rounded-full border-[1.5px] border-line bg-surface px-5 font-semibold outline-none focus:border-ink"
          />
        </label>
        <Button type="submit" variant="dark" className="h-12" disabled={!valid || looking}>
          {looking ? "Шукаю…" : "Знайти"}
        </Button>
      </form>
      {error ? <p role="alert" className="text-small font-semibold text-danger">{error}</p> : null}
      {notFoundCode ? (
        <p className="rounded-md bg-accent-soft px-4 py-3 text-small font-semibold">
          Продукту {notFoundCode} ще немає в базі. Впиши дані з етикетки нижче — і він знайдеться наступного разу в усіх.
        </p>
      ) : null}
    </div>
  );
}
