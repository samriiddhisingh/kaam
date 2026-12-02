import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Logo } from "./Logo";

const highlightCards = [
  { label: "Collected this month", value: "₹68,500", note: "83% of expected" },
  { label: "Attendance this week", value: "94%", note: "Across 6 batches" },
  { label: "Pending fees", value: "₹9,400", note: "3 students" },
];

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[1fr_1.05fr]">
      <div className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:min-h-0">
        <Link to="/" className="inline-flex w-fit items-center rounded-lg" aria-label="KAAM home">
          <Logo />
        </Link>
        <div className="flex flex-1 items-center">
          <div className="mx-auto w-full max-w-[400px] py-10">{children}</div>
        </div>
        <p className="text-center text-[11px] text-ink-400 lg:text-left">
          © 2026 KAAM · Made for tutors in India
        </p>
      </div>

      <div className="relative hidden p-3 lg:block">
        <div className="relative flex h-full min-h-[640px] flex-col overflow-hidden rounded-2xl border border-white/5 bg-ink p-10">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.16]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              maskImage: "radial-gradient(ellipse at 30% 20%, black, transparent 70%)",
            }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-accent/25 blur-[100px]"
            aria-hidden="true"
          />
          <div className="relative flex h-full flex-col justify-between gap-10">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/60">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                KAAM workspace
              </span>
              <h2 className="mt-8 font-display text-[46px] leading-[1.03] text-white">
                Less admin.
                <br />
                <em className="text-emerald-300">More teaching.</em>
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/55">
                Students, attendance, fees and schedules in one calm workspace — with an assistant
                that reads your actual records.
              </p>
            </div>

            <div className="grid gap-2.5">
              {highlightCards.map((card) => (
                <div
                  key={card.label}
                  className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 backdrop-blur"
                >
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.08em] text-white/45">
                      {card.label}
                    </p>
                    <p className="mt-0.5 text-xl font-semibold tracking-[-0.02em] text-white">
                      {card.value}
                    </p>
                  </div>
                  <p className="text-[11px] text-emerald-300/80">{card.note}</p>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-5">
              <p className="text-[11px] text-white/40">
                English · हिंदी · Hinglish
              </p>
              <p className="text-[11px] text-white/40">Demo workspace included</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
