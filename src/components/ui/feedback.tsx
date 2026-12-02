import { Loader2, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn, initials } from "../../lib/utils";

type BadgeTone = "neutral" | "green" | "amber" | "red" | "blue" | "outline";

const badgeTones: Record<BadgeTone, string> = {
  neutral: "bg-linen text-ink-600 ring-line",
  green: "bg-accent-light text-accent-700 ring-accent/20",
  amber: "bg-warn-light text-warn ring-amber-200/70",
  red: "bg-danger-light text-danger ring-red-200/70",
  blue: "bg-info-light text-info ring-blue-200/70",
  outline: "bg-surface text-ink-500 ring-line",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset",
        badgeTones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Avatar({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const palette = [
    "bg-[#E7F6EF] text-[#0A7F58]",
    "bg-[#EEF2FF] text-[#39439B]",
    "bg-[#FDF3E7] text-[#9A4A16]",
    "bg-[#F1F5F9] text-[#3E5266]",
    "bg-[#FBEFF2] text-[#9D2B47]",
  ];
  const index = name.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0) % palette.length;
  const sizes = {
    sm: "h-8 w-8 text-[11px]",
    md: "h-10 w-10 text-xs",
    lg: "h-12 w-12 text-sm",
    xl: "h-16 w-16 text-lg",
  };
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold",
        palette[index],
        sizes[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

export function Progress({
  value,
  tone = "accent",
  className,
  label,
}: {
  value: number;
  tone?: "accent" | "amber" | "red" | "ink";
  className?: string;
  label?: string;
}) {
  const tones = {
    accent: "bg-accent",
    amber: "bg-amber-500",
    red: "bg-danger",
    ink: "bg-ink",
  };
  const safe = Math.min(100, Math.max(0, value));
  return (
    <div
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-linen", className)}
      role="progressbar"
      aria-valuenow={safe}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? "Progress"}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-500", tones[tone])}
        style={{ width: `${safe}%` }}
      />
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("h-5 w-5 animate-spin text-ink-400", className)} aria-hidden="true" />;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-14 text-center", className)}>
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-linen text-ink-500">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-ink">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SectionHeader({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-3", className)}>
      <div>
        <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        {description && <p className="mt-0.5 text-[13px] text-ink-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-lg", className)} aria-hidden="true" />;
}
