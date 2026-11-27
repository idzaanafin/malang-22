import Link from "next/link";
import { ReactNode } from "react";
import { displayFont, surfaceCard } from "./ui";

export function AuthLayout({
  title,
  caption,
  children,
  footer,
}: {
  title: string;
  caption: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Panel identitas */}
      <div className="relative overflow-hidden bg-[#0F2A24] px-6 py-10 lg:flex lg:w-[42%] lg:flex-col lg:justify-between lg:px-12 lg:py-14 dark:bg-[#0C1F1A]">
        <div
          className="pointer-events-none absolute -top-20 -left-16 h-64 w-64 rounded-full bg-[#C5F04A]/15 blur-3xl"
          style={{ animation: "floatSlow 10s ease-in-out infinite" }}
        />
        <Link href="/" className="relative flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C5F04A] text-sm font-extrabold text-[#0F2A24]">
            M
          </span>
          <span className={`${displayFont} font-extrabold text-white`}>Malang Kerja Terhubung</span>
        </Link>
        <p
          className={`${displayFont} relative mt-8 hidden text-3xl leading-tight font-extrabold text-balance text-white lg:block`}
        >
          Kompetensi bertemu <span className="text-[#C5F04A]">peluang</span>.
        </p>
        <div className="relative hidden text-xs text-white/40 lg:block">Kelompok 22 · Kota Malang</div>
      </div>

      {/* Form */}
      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div
          className="w-full max-w-sm opacity-0"
          style={{ animation: "fadeUp 0.45s ease-out forwards" }}
        >
          <div className="mb-5">
            <div className="mb-2 h-1 w-10 rounded-full bg-[#C5F04A]" />
            <h1 className={`${displayFont} text-2xl font-extrabold tracking-tight`}>{title}</h1>
            <p className="mt-1 text-sm text-[#54675F] dark:text-[#9FB3AC]">{caption}</p>
          </div>
          <div className={`${surfaceCard} p-5`}>{children}</div>
          {footer ? <div className="mt-4">{footer}</div> : null}
        </div>
      </div>
    </div>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div className="mb-4 rounded-xl bg-[#FBDFE0] px-3.5 py-2.5 text-sm font-medium text-[#9E2A32] dark:bg-rose-500/10 dark:text-rose-300">
      {message}
    </div>
  );
}
