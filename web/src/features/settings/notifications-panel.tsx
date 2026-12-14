"use client";

import { Bell, Send } from "lucide-react";
import { IconTile } from "@/components/ui/icon-tile";
import type { MeView } from "@/lib/api/types";
import { stagger } from "@/lib/client/stagger";
import type { PushState } from "./push-client";
import { useNotifications } from "./use-notifications";

const DEVICE_TEXT: Record<Exclude<PushState["kind"], "on" | "off">, string> = {
  unsupported: "Цей браузер не підтримує сповіщення. Спробуй Chrome, Edge або Safari на iOS 16.4+.",
  needsInstall: "На iPhone сповіщення працюють лише зі встановленого застосунку: «Поділитися» → «На початковий екран», потім відкрий його звідти.",
  denied: "Сповіщення заблоковані в налаштуваннях браузера для цього сайту. Дозволь їх там і повернись сюди.",
};

const SWITCH =
  "relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full bg-line-strong transition-colors duration-[var(--duration-base)] " +
  "before:absolute before:top-1 before:left-1 before:size-5 before:rounded-full before:bg-surface before:transition-transform before:duration-[var(--duration-base)] before:ease-[var(--ease-spring)] " +
  "checked:bg-ink checked:before:translate-x-5 checked:before:bg-accent disabled:cursor-not-allowed disabled:opacity-45";

export function NotificationsPanel({ me }: { me: MeView }) {
  const n = useNotifications(me);
  const state = n.device.data;
  const available = state?.kind === "on" || state?.kind === "off";
  const on = state?.kind === "on";

  return (
    <section aria-labelledby="sec-notify" className="reveal card p-5" style={stagger(2)}>
      <div className="flex items-center gap-3">
        <IconTile icon={Bell} tone={on ? "accent" : "soft"} />
        <div className="flex-1">
          <h2 id="sec-notify" className="font-heading font-semibold">Щоденне нагадування</h2>
          <p className="text-small text-muted">Меню на день — зранку в сповіщенні</p>
        </div>
        {available ? (
          <input
            type="checkbox"
            role="switch"
            aria-labelledby="sec-notify"
            checked={on}
            disabled={n.pending}
            onChange={(e) => (e.target.checked ? n.enable() : n.disable())}
            className={SWITCH}
          />
        ) : null}
      </div>

      {!state ? (
        <div className="skeleton mt-5 h-12 w-full" aria-label="Перевіряємо підтримку сповіщень" />
      ) : available ? (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-md bg-surface-2 px-4 py-2.5">
          <label htmlFor="notify-time" className="font-semibold">
            Надсилати о
          </label>
          <input
            id="notify-time"
            type="time"
            value={me.notify.time}
            disabled={n.pending}
            onChange={(e) => e.target.value && n.setTime(e.target.value)}
            className="num rounded-sm bg-surface px-3 py-1.5 text-lead font-bold text-text outline-none focus-visible:outline-[2.5px] focus-visible:outline-ink focus-visible:outline-solid disabled:opacity-45"
          />
        </div>
      ) : (
        <p className="mt-5 rounded-md bg-accent-soft px-4 py-3 text-small font-medium">{DEVICE_TEXT[state.kind]}</p>
      )}

      {on ? (
        <button
          type="button"
          onClick={n.sendTest}
          disabled={n.testPending}
          className="mt-3 flex h-11 items-center gap-2 rounded-full px-2 text-small font-bold text-muted transition-colors duration-[var(--duration-micro)] hover:text-text disabled:opacity-45"
        >
          <Send size={16} aria-hidden />
          {n.testPending ? "Надсилаємо…" : n.testSent ? "Надіслано — перевір сповіщення" : "Надіслати тестове"}
        </button>
      ) : null}

      {n.error ? (
        <p role="alert" className="mt-3 text-small font-semibold text-danger">
          {n.error}
        </p>
      ) : null}
    </section>
  );
}
