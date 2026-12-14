import { Sparkles } from "lucide-react";
import Link from "next/link";

/** Підказка для тих, хто ще не вказав улюблені кухні: меню стане ближчим до їхнього смаку. */
export function TastesHint() {
  return (
    <Link
      href="/onboarding#sec-taste"
      className="flex items-center gap-3 rounded-md bg-accent px-4 py-3.5 transition-transform duration-[var(--duration-micro)] active:scale-[0.98] focus-visible:outline-[2.5px] focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      <Sparkles size={22} className="shrink-0" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block font-bold text-on-accent">Що ти любиш їсти?</span>
        <span className="block text-small text-on-accent/80">Обери кухні й те, чого не їси, — меню підлаштується</span>
      </span>
    </Link>
  );
}
