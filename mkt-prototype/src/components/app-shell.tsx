"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { IconLogout } from "./icons";
import { displayFont } from "./ui";

export type NavLink = { href: string; label: string; short: string; icon: ReactNode };

export function AppShell({
  portalName,
  links,
  identity,
  children,
}: {
  portalName: string;
  links: NavLink[];
  identity: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  // Link aktif = href terpanjang yang cocok, supaya /lowongan/baru tidak
  // ikut menyalakan /lowongan.
  const bestMatch = links
    .filter((l) => pathname === l.href || pathname.startsWith(`${l.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const isActive = (href: string) => href === bestMatch;

  return (
    <div className="flex min-h-full flex-col lg:flex-row">
      {/* Sidebar — desktop */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-[#0F2A24] p-4 lg:flex dark:bg-[#0C1F1A]">
        <Link href="/" className="mb-7 flex items-center gap-2.5 px-2 pt-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C5F04A] text-sm font-extrabold text-[#0F2A24]">
            M
          </span>
          <span className={`${displayFont} leading-tight font-extrabold text-white`}>
            MKT
            <span className="block text-[10px] font-semibold tracking-wide text-white/40 uppercase">
              {portalName}
            </span>
          </span>
        </Link>

        <nav className="flex flex-1 flex-col gap-1">
          {links.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all ${
                  active
                    ? "bg-[#C5F04A] font-bold text-[#0F2A24]"
                    : "font-medium text-white/60 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="shrink-0 transition-transform group-hover:scale-110">{l.icon}</span>
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 border-t border-white/10 pt-3">
          <div className="truncate px-3 pb-2 text-xs text-white/40">{identity}</div>
          <form action="/keluar" method="post">
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/60 transition hover:bg-[#B3303A]/25 hover:text-[#FFB3B8] active:scale-95"
            >
              <IconLogout className="h-5 w-5 shrink-0" />
              Keluar
            </button>
          </form>
        </div>
      </aside>

      {/* Top bar — mobile */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[#E3E1D8] bg-[#F6F5F0]/90 px-4 py-3 backdrop-blur-md lg:hidden dark:border-[#1F3A33] dark:bg-[#0A1512]/90">
        <Link href="/" className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0F2A24] text-xs font-extrabold text-[#C5F04A]">
            M
          </span>
          <span className={`${displayFont} truncate text-sm font-extrabold`}>{portalName}</span>
        </Link>
        <form action="/keluar" method="post">
          <button
            type="submit"
            aria-label="Keluar"
            className="rounded-lg p-2 text-[#54675F] transition active:scale-90 dark:text-[#9FB3AC]"
          >
            <IconLogout className="h-5 w-5" />
          </button>
        </form>
      </header>

      <main className="w-full flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pb-12">
        <div className="mx-auto max-w-4xl">{children}</div>
      </main>

      {/* Tab bar — mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-[#E3E1D8] bg-white/95 backdrop-blur-md lg:hidden dark:border-[#1F3A33] dark:bg-[#132420]/95">
        <div className="flex items-stretch">
          {links.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`flex flex-1 flex-col items-center gap-1 px-1 py-2.5 text-[10px] font-semibold transition ${
                  active ? "text-[#0F2A24] dark:text-[#C5F04A]" : "text-[#8A9A94]"
                }`}
              >
                <span
                  className={`flex h-8 w-10 items-center justify-center rounded-lg transition-all ${
                    active ? "bg-[#C5F04A] text-[#0F2A24]" : ""
                  }`}
                >
                  {l.icon}
                </span>
                <span className="w-full truncate text-center">{l.short}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
