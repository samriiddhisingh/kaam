import { cn } from "../lib/utils";

export function KaamMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink text-surface",
        className,
      )}
    >
      <svg viewBox="0 0 32 32" fill="none" className="h-5 w-5">
        <path
          d="M9 7v18M9 16.5 21 7M9 16.5 21 25"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-accent"
        />
        <path d="M24 7v18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function Logo({
  className,
  showWordmark = true,
  tone = "dark",
}: {
  className?: string;
  showWordmark?: boolean;
  tone?: "dark" | "light";
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <KaamMark />
      {showWordmark && (
        <span
          className={cn(
            "text-[17px] font-semibold tracking-[0.18em]",
            tone === "light" ? "text-white" : "text-ink",
          )}
        >
          KAAM
        </span>
      )}
    </span>
  );
}
