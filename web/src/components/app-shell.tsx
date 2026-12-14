"use client";

import { BookOpen, CalendarDays, CalendarRange, ChefHat, UserRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const NAV: Array<{ href: string; label: string; icon: LucideIcon }> = [
  { href: "/today", label: "Сьогодні", icon: CalendarDays },
  { href: "/week", label: "Тиждень", icon: CalendarRange },
  { href: "/pick", label: "Підібрати", icon: ChefHat },
  { href: "/recipes", label: "Рецепти", icon: BookOpen },
  { href: "/settings", label: "Профіль", icon: UserRound },
];

/** Каркас екрана: вузька колонка як у мобільному застосунку + біла нижня панель з жовтою «капсулою» активного пункту. */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col">
      <main className="flex-1 px-5 pt-[max(env(safe-area-inset-top),20px)] pb-32">{children}</main>
      <nav
        aria-label="Головна навігація"
        className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-[480px] rounded-t-xl bg-surface pb-[env(safe-area-inset-bottom)] shadow-pop"
      >
        <ul className="grid grid-cols-5 px-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`group flex h-[72px] flex-col items-center justify-center gap-1 text-label transition-colors duration-[var(--duration-micro)] ${
                    active ? "font-bold text-text" : "font-semibold text-muted hover:text-text"
                  }`}
                >
                  <span
                    className={`flex h-8 w-12 items-center justify-center rounded-full transition-[background-color,transform] duration-[var(--duration-base)] ease-[var(--ease-spring)] group-active:scale-90 ${
                      active ? "bg-accent" : "group-hover:bg-surface-2"
                    }`}
                  >
                    <Icon size={20} strokeWidth={active ? 2.3 : 1.9} aria-hidden />
                  </span>
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
