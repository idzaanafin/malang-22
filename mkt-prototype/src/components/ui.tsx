import { ReactNode, CSSProperties } from "react";

/**
 * Identitas visual MKT
 * ink    #0F2A24  hijau-tua kebiruan, warna utama (teks, tombol, sidebar)
 * lime   #C5F04A  aksen tunggal yang mencolok (CTA, indikator aktif)
 * paper  #F6F5F0  latar hangat, bukan putih/abu netral
 * Grafik: teal #009E82 / amber #C96E00 (light), #17A98C / #C9821A (dark) — tervalidasi CVD.
 */

export const displayFont = "font-[family-name:var(--font-display)]";

export const surfaceCard =
  "rounded-2xl border border-[#E3E1D8] bg-white dark:border-[#1F3A33] dark:bg-[#132420]";

export function Card({
  children,
  className = "",
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div style={style} className={`${surfaceCard} p-4 transition-all duration-200 sm:p-5 ${className}`}>
      {children}
    </div>
  );
}

const badgeColors: Record<string, string> = {
  neutral: "bg-[#EDEBE2] text-[#54675F] dark:bg-[#1C322C] dark:text-[#9FB3AC]",
  green: "bg-[#DDF5D3] text-[#2D6A2A] dark:bg-emerald-500/15 dark:text-emerald-300",
  yellow: "bg-[#FBEBCB] text-[#8A5A00] dark:bg-amber-500/15 dark:text-amber-300",
  red: "bg-[#FBDFE0] text-[#9E2A32] dark:bg-rose-500/15 dark:text-rose-300",
  blue: "bg-[#D4EFE9] text-[#0B6050] dark:bg-teal-500/15 dark:text-teal-300",
  lime: "bg-[#C5F04A] text-[#0F2A24]",
};

export function Badge({
  children,
  color = "neutral",
}: {
  children: ReactNode;
  color?: keyof typeof badgeColors;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold tracking-wide whitespace-nowrap uppercase ${badgeColors[color]}`}
    >
      {children}
    </span>
  );
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "accent" | "secondary" | "danger" | "ghost";
  size?: "md" | "sm";
}) {
  const base =
    "inline-flex items-center justify-center gap-1.5 rounded-xl font-bold transition-all duration-150 active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100";
  const sizes = {
    md: "px-4 py-2.5 text-sm",
    sm: "px-3 py-1.5 text-xs",
  };
  const styles = {
    primary:
      "bg-[#0F2A24] text-white hover:bg-[#1A3B34] dark:bg-[#C5F04A] dark:text-[#0F2A24] dark:hover:bg-[#D3F76E]",
    accent: "bg-[#C5F04A] text-[#0F2A24] hover:bg-[#D3F76E]",
    secondary:
      "bg-[#EDEBE2] text-[#0F2A24] hover:bg-[#E3E1D8] dark:bg-[#1C322C] dark:text-[#E8EDE9] dark:hover:bg-[#24403A]",
    danger: "bg-[#B3303A] text-white hover:bg-[#C73C46]",
    ghost:
      "text-[#54675F] hover:bg-[#EDEBE2] dark:text-[#9FB3AC] dark:hover:bg-[#1C322C]",
  };
  return (
    <button className={`${base} ${sizes[size]} ${styles[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1 text-xs font-bold tracking-wide text-[#54675F] uppercase dark:text-[#9FB3AC]">
        {label}
        {hint ? (
          <span title={hint} className="cursor-help normal-case opacity-60">
            ⓘ
          </span>
        ) : null}
      </span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3.5 py-2.5 text-sm text-[#0F2A24] outline-none transition focus:border-[#0F2A24] focus:bg-white focus:ring-4 focus:ring-[#C5F04A]/40 dark:border-[#1F3A33] dark:bg-[#0F1D19] dark:text-[#E8EDE9] dark:focus:border-[#C5F04A]";

export function ScoreBar({ score }: { score: number }) {
  const color =
    score >= 80 ? "bg-[#1F8A5F]" : score >= 50 ? "bg-[#C96E00]" : "bg-[#B3303A]";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[#E3E1D8] sm:w-20 dark:bg-[#1F3A33]">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${Math.min(score, 100)}%`, animation: "growWidth 0.7s ease-out" }}
        />
      </div>
      <span className={`${displayFont} w-10 text-right text-sm font-extrabold tabular-nums`}>
        {score.toFixed(0)}%
      </span>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div
      className="flex flex-wrap items-end justify-between gap-3 opacity-0"
      style={{ animation: "fadeUp 0.45s ease-out forwards" }}
    >
      <div className="min-w-0">
        <div className="mb-2 h-1 w-10 rounded-full bg-[#C5F04A]" />
        <h1
          className={`${displayFont} text-2xl leading-tight font-extrabold tracking-tight text-balance sm:text-3xl`}
        >
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 text-sm text-[#54675F] dark:text-[#9FB3AC]">{subtitle}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className={`${displayFont} text-base font-extrabold tracking-tight`}>{children}</h2>
      {action}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  action,
}: {
  icon?: ReactNode;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[#D6D3C7] py-10 text-center dark:border-[#1F3A33]">
      {icon ? (
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EDEBE2] text-[#8A9A94] dark:bg-[#1C322C]">
          {icon}
        </div>
      ) : null}
      <p className="text-sm text-[#54675F] dark:text-[#9FB3AC]">{title}</p>
      {action}
    </div>
  );
}

export function StatTile({
  label,
  value,
  icon,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  tone?: "default" | "ink" | "lime";
}) {
  const tones = {
    default: surfaceCard,
    ink: "rounded-2xl bg-[#0F2A24] text-white dark:bg-[#17332C]",
    lime: "rounded-2xl bg-[#C5F04A] text-[#0F2A24]",
  };
  const labelTone = {
    default: "text-[#54675F] dark:text-[#9FB3AC]",
    ink: "text-white/60",
    lime: "text-[#0F2A24]/70",
  };
  return (
    <div className={`${tones[tone]} p-4 transition-transform duration-200 hover:-translate-y-0.5`}>
      {icon ? <div className="mb-2 opacity-70">{icon}</div> : null}
      <div className={`${displayFont} text-2xl font-extrabold tabular-nums sm:text-3xl`}>
        {value}
      </div>
      <div className={`mt-0.5 text-xs font-medium ${labelTone[tone]}`}>{label}</div>
    </div>
  );
}

export function Stagger({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div
      className={`opacity-0 ${className}`}
      style={{ animation: `fadeUp 0.45s ease-out ${delay}s forwards` }}
    >
      {children}
    </div>
  );
}
