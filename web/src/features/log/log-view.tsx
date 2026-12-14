"use client";

import { ArrowLeft, Camera, ScanBarcode } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Segmented } from "@/features/pick/segmented";
import type { FoodEntry, FoodOption } from "@/lib/api/types";
import { ComingSoon } from "./coming-soon";
import { FoodEntryForm } from "./food-entry-form";
import { FoodSearch } from "./food-search";
import { QuickPicks } from "./quick-picks";
import { useFoodLog } from "./use-food-log";

type Mode = "search" | "barcode" | "photo";
const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: "search", label: "Пошук" },
  { value: "barcode", label: "Штрихкод" },
  { value: "photo", label: "Фото" },
];
const EMPTY: FoodEntry = { name: "", source: "manual" };

const fromOption = (o: FoodOption, source: FoodEntry["source"]): FoodEntry => ({
  name: o.name,
  grams: o.defaultGrams,
  per100: o.per100,
  source,
  ...(o.barcode ? { barcode: o.barcode } : {}),
});

/** «Записати їжу»: швидкі повтори, пошук і ручний запис (штрихкод і фото — скоро). Після запису — назад на «Сьогодні». */
export function LogView() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("search");
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<FoodEntry | null>(null);
  const log = useFoodLog(text);
  const done = () => router.push("/today");

  return (
    <div className="flex flex-col gap-5">
      <header className="reveal">
        <Link href="/today" className="inline-flex items-center gap-1 rounded-full py-1 pr-2 text-small font-bold text-muted hover:text-text">
          <ArrowLeft size={16} aria-hidden /> Сьогодні
        </Link>
        <h1 className="mt-1 font-heading text-display font-bold">Записати їжу</h1>
      </header>

      {draft ? (
        <FoodEntryForm
          key={`${draft.name}-${draft.barcode ?? ""}-${draft.source}`}
          initial={draft}
          isPending={log.addFood.isPending}
          error={log.addFood.error?.message ?? null}
          onCancel={() => setDraft(null)}
          onSave={(food) => log.addFood.mutate(food, { onSuccess: done })}
        />
      ) : (
        <>
          <QuickPicks
            title="Твоє звичне"
            hint="Те, що ти їси найчастіше в цей час"
            items={log.suggestions.data?.usual ?? []}
            busyKey={log.addQuick.isPending ? (log.addQuick.variables?.key ?? null) : null}
            onAdd={(i) => log.addQuick.mutate(i, { onSuccess: done })}
          />
          <QuickPicks
            title="Як учора"
            hint="Повтори вчорашнє одним дотиком"
            items={log.suggestions.data?.yesterday ?? []}
            busyKey={log.addQuick.isPending ? (log.addQuick.variables?.key ?? null) : null}
            onAdd={(i) => log.addQuick.mutate(i, { onSuccess: done })}
          />
          {log.addQuick.error ? <p role="alert" className="text-small font-semibold text-danger">{log.addQuick.error.message}</p> : null}

          <Segmented legend="Як записати" options={MODES} value={mode} onChange={setMode} />
          {mode === "search" ? (
            <FoodSearch
              value={text}
              onChange={setText}
              active={log.searchActive}
              pending={log.search.isFetching}
              error={log.search.error?.message ?? null}
              items={log.searchActive ? (log.search.data?.items ?? []) : []}
              onPick={(o) => setDraft(fromOption(o, o.barcode ? "barcode" : "manual"))}
              onManual={() => setDraft({ ...EMPTY, name: text.trim() })}
            />
          ) : mode === "barcode" ? (
            <ComingSoon icon={ScanBarcode} title="Сканер штрихкодів" text="Наведеш камеру на йогурт чи батончик — і він запишеться сам. Підключимо трохи згодом." />
          ) : (
            <ComingSoon icon={Camera} title="Розпізнавання фото" text="Сфотографуєш тарілку — і застосунок сам зрозуміє, що на ній. Підключимо трохи згодом." />
          )}
        </>
      )}
    </div>
  );
}
