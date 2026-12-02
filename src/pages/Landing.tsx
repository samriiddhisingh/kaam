import {
  ArrowRight,
  CalendarDays,
  Check,
  ClipboardCheck,
  Clock3,
  IndianRupee,
  LayoutDashboard,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import { KaamMark, Logo } from "../components/Logo";
import { buttonStyles } from "../components/ui/Button";
import { cn } from "../lib/utils";

function ProductPreview() {
  const stats = [
    { label: "Students", value: "24" },
    { label: "Collected", value: "₹68.5k" },
    { label: "Pending", value: "₹9.4k" },
  ];
  const schedule = [
    { time: "5:00 PM", title: "Class 10 · Maths", meta: "3 students" },
    { time: "6:45 PM", title: "Class 12 · Physics", meta: "2 students" },
  ];

  return (
    <div
      className="relative mx-auto w-full max-w-[550px] pb-16 sm:pb-20"
      role="img"
      aria-label="Preview of the KAAM dashboard with sample statistics, today's classes and an assistant confirmation"
    >
      <div
        className="pointer-events-none absolute inset-x-8 top-10 -z-10 h-72 rounded-[48px] bg-accent/15 blur-3xl"
        aria-hidden="true"
      />
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-lift">
        <div className="flex items-center gap-1.5 border-b border-line bg-[#FBFAF7] px-3.5 py-2.5">
          <span className="h-2 w-2 rounded-full bg-[#E7B5AA]" />
          <span className="h-2 w-2 rounded-full bg-[#EBD9A8]" />
          <span className="h-2 w-2 rounded-full bg-[#B5D8C4]" />
          <span className="ml-2 flex-1 truncate rounded-md border border-line bg-white px-2 py-1 text-[10px] text-ink-400">
            app.kaam.in/dashboard
          </span>
          <span className="rounded-full border border-amber-200/70 bg-warn-light px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.06em] text-warn">
            Sample
          </span>
        </div>

        <div className="grid grid-cols-[78px_1fr] sm:grid-cols-[96px_1fr]">
          <div className="border-r border-line bg-[#FCFBF8] p-2.5">
            <div className="flex items-center gap-1.5">
              <KaamMark className="h-5 w-5 rounded-md" />
              <span className="text-[9px] font-semibold tracking-[0.14em] text-ink">KAAM</span>
            </div>
            <ul className="mt-4 space-y-0.5">
              {[
                { icon: LayoutDashboard, label: "Overview", active: true },
                { icon: Users, label: "Students" },
                { icon: ClipboardCheck, label: "Attendance" },
                { icon: Wallet, label: "Fees" },
                { icon: CalendarDays, label: "Schedule" },
                { icon: Sparkles, label: "Assistant" },
              ].map((item) => (
                <li
                  key={item.label}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-1.5 py-1.5 text-[9px]",
                    item.active
                      ? "bg-white font-medium text-ink shadow-sm ring-1 ring-line"
                      : "text-ink-400",
                  )}
                >
                  <item.icon
                    className={cn("h-2.5 w-2.5", item.active ? "text-accent-700" : "text-ink-300")}
                  />
                  {item.label}
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 p-3 sm:p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[8px] uppercase tracking-[0.12em] text-ink-400">Good evening</p>
                <p className="mt-0.5 text-[13px] font-semibold tracking-[-0.01em] text-ink">
                  Riya Sharma
                </p>
              </div>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-light text-[8px] font-semibold text-accent-700">
                RS
              </span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-1.5">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-lg border border-line bg-canvas/50 p-2">
                  <p className="text-[7px] uppercase tracking-[0.08em] text-ink-400">
                    {stat.label}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-ink">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-3.5 flex items-center justify-between">
              <p className="text-[10px] font-semibold text-ink">Today's schedule</p>
              <span className="text-[8px] font-medium text-accent-700">2 classes</span>
            </div>
            <div className="mt-1.5 space-y-1.5">
              {schedule.map((item) => (
                <div
                  key={item.title}
                  className="flex items-center gap-2 rounded-lg border border-line bg-white px-2 py-1.5"
                >
                  <span className="h-6 w-0.5 rounded-full bg-accent/60" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[9px] font-medium text-ink">{item.title}</p>
                    <p className="text-[8px] text-ink-400">{item.meta}</p>
                  </div>
                  <span className="text-[8px] text-ink-500">{item.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-1 left-0 w-[252px] rounded-xl border border-line bg-surface p-3 shadow-lift sm:-left-6 sm:w-[280px]">
        <div className="flex items-center gap-1.5">
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-accent-light">
            <Sparkles className="h-2.5 w-2.5 text-accent-700" />
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-[0.08em] text-ink">
            KAAM Assistant
          </span>
          <span className="ml-auto rounded-full bg-linen px-1.5 py-0.5 text-[7px] font-semibold uppercase tracking-[0.06em] text-ink-400">
            Demo
          </span>
        </div>
        <div className="mt-2 flex justify-end">
          <p className="max-w-[190px] rounded-lg rounded-br-sm bg-ink px-2 py-1.5 text-[9px] leading-relaxed text-white">
            Aarav ko aaj absent mark karo
          </p>
        </div>
        <div className="mt-1.5 flex items-start gap-1.5">
          <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent-light">
            <Sparkles className="h-2.5 w-2.5 text-accent-700" />
          </span>
          <p className="rounded-lg rounded-tl-sm border border-line bg-canvas px-2 py-1.5 text-[9px] leading-relaxed text-ink-600">
            Aarav Mehta ko aaj absent mark karun? Confirm karne tak kuch save nahi hoga.
          </p>
        </div>
        <div className="mt-2 flex gap-1.5 pl-5">
          <span className="rounded-md bg-accent px-2 py-1 text-[8px] font-semibold text-white">
            Confirm
          </span>
          <span className="rounded-md border border-line bg-white px-2 py-1 text-[8px] font-medium text-ink-500">
            Cancel
          </span>
        </div>
      </div>
    </div>
  );
}

const features = [
  {
    icon: Users,
    title: "Student records",
    body: "Class, subject, parent contact, monthly fee and notes — one profile that stays current.",
  },
  {
    icon: ClipboardCheck,
    title: "Attendance in seconds",
    body: "Mark a batch present, absent or late. Weekly percentages appear without a spreadsheet.",
  },
  {
    icon: IndianRupee,
    title: "Fees that add up",
    body: "Record UPI, cash or bank payments, see what is pending and track collection month by month.",
  },
  {
    icon: CalendarDays,
    title: "A schedule that fits",
    body: "Build daily and weekly batches, assign students and keep every class in one clear view.",
  },
  {
    icon: Sparkles,
    title: "An assistant that knows your data",
    body: "Ask about fees, attendance or your day in Hindi, English or Hinglish. Changes need your confirmation.",
    dark: true,
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    body: "When Supabase is connected, row-level security keeps every tutor's records isolated.",
  },
];

const pricing = [
  {
    name: "Starter",
    price: "₹0",
    cadence: "forever",
    description: "For a tutor finding their rhythm.",
    features: ["Up to 15 students", "Attendance & fee records", "Weekly schedule", "Demo workspace"],
    popular: false,
  },
  {
    name: "Growth",
    price: "₹499",
    cadence: "per month",
    description: "For a growing batch of students.",
    features: [
      "Unlimited students & classes",
      "AI assistant in three languages",
      "Fee insights & attendance trends",
      "Priority support",
    ],
    popular: true,
  },
  {
    name: "Centre",
    price: "₹1,499",
    cadence: "per month",
    description: "For small tuition centres.",
    features: [
      "Everything in Growth",
      "Up to 5 tutor seats",
      "Centre-wide reports",
      "Guided onboarding",
    ],
    popular: false,
  },
];

export default function Landing() {
  return (
    <div className="bg-canvas">
      <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/85 backdrop-blur-md">
        <div className="container-page flex h-16 items-center justify-between">
          <Link to="/" className="rounded-lg" aria-label="KAAM home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
            {[
              { label: "Features", href: "#features" },
              { label: "Assistant", href: "#assistant" },
              { label: "Pricing", href: "#pricing" },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-[13px] font-medium text-ink-500 transition-colors hover:text-ink"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <Link
              to="/login"
              className={buttonStyles({ variant: "ghost", size: "sm", className: "hidden sm:inline-flex" })}
            >
              Log in
            </Link>
            <Link to="/signup" className={buttonStyles({ size: "sm" })}>
              Get started
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_70%_10%,rgba(14,159,110,0.08),transparent_60%)]"
            aria-hidden="true"
          />
          <div className="container-page relative grid items-center gap-14 pb-16 pt-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 lg:pb-24 lg:pt-20">
            <div className="animate-rise">
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3 py-1.5 text-[11px] font-medium text-ink-600 shadow-soft">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                Built for tutors & small tuition centres in India
              </span>
              <h1 className="mt-6 text-[42px] font-semibold leading-[1.03] tracking-[-0.035em] text-ink sm:text-[56px] lg:text-[62px]">
                Run your business.
                <br />
                Just by{" "}
                <span className="font-display font-normal italic text-accent-700">talking.</span>
              </h1>
              <p className="mt-5 max-w-[520px] text-[15px] leading-relaxed text-ink-500">
                KAAM brings your students, attendance, fees and schedule into one calm workspace —
                then lets you run the day in plain language. Less admin, more teaching.
              </p>
              <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
                <Link to="/signup" className={buttonStyles({ size: "lg" })}>
                  Get started
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a href="#features" className={buttonStyles({ variant: "secondary", size: "lg" })}>
                  Explore features
                </a>
              </div>
              <p className="mt-4 text-[12px] text-ink-400">
                No card required · Set up in minutes · Demo workspace included
              </p>

              <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2.5 text-[12px] text-ink-500">
                <span className="inline-flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-accent-700" aria-hidden="true" />
                  Hindi · English · Hinglish
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-accent-700" aria-hidden="true" />
                  Your records stay yours
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-3.5 w-3.5 text-accent-700" aria-hidden="true" />
                  Built for busy teaching days
                </span>
              </div>
            </div>

            <div className="animate-rise [animation-delay:120ms]">
              <ProductPreview />
            </div>
          </div>
        </section>

        {/* Capability strip */}
        <div className="border-y border-line bg-surface/60">
          <div className="container-page flex flex-wrap items-center justify-between gap-5 py-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">
              Built for the way tutors actually work
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {["Students", "Attendance", "Fees", "Schedule", "Insights"].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5 text-[12px] text-ink-500">
                  <Check className="h-3 w-3 text-accent-700" aria-hidden="true" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Features */}
        <section id="features" className="scroll-mt-20 py-20 lg:py-28">
          <div className="container-page">
            <div className="max-w-2xl">
              <p className="eyebrow">One calm workspace</p>
              <h2 className="mt-3 text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[40px]">
                Everything a tutor juggles,
                <br className="hidden sm:block" /> in one place.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-500">
                No notebooks, no scattered spreadsheets, no "who paid what?" at the end of the
                month. Just the six things that keep a tuition business running.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className={cn(
                    "rounded-2xl border p-6 transition-shadow duration-200",
                    feature.dark
                      ? "border-ink bg-ink text-white shadow-card"
                      : "border-line bg-surface shadow-soft hover:shadow-card",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-xl",
                      feature.dark
                        ? "bg-white/10 text-emerald-300"
                        : "bg-accent-light text-accent-700",
                    )}
                  >
                    <feature.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3
                    className={cn(
                      "mt-5 text-[15px] font-semibold tracking-[-0.01em]",
                      feature.dark ? "text-white" : "text-ink",
                    )}
                  >
                    {feature.title}
                  </h3>
                  <p
                    className={cn(
                      "mt-2 text-[13px] leading-relaxed",
                      feature.dark ? "text-white/55" : "text-ink-500",
                    )}
                  >
                    {feature.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Assistant */}
        <section id="assistant" className="scroll-mt-20 pb-20 lg:pb-28">
          <div className="container-page">
            <div className="relative overflow-hidden rounded-[28px] border border-white/5 bg-ink">
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.13]"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)",
                  backgroundSize: "48px 48px",
                  maskImage: "radial-gradient(ellipse at 20% 20%, black, transparent 70%)",
                }}
                aria-hidden="true"
              />
              <div className="relative grid gap-10 p-7 sm:p-10 lg:grid-cols-2 lg:items-center lg:p-14">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    The assistant
                  </span>
                  <h2 className="mt-5 text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] text-white sm:text-[38px]">
                    Talk to your business.
                    <br />
                    <span className="font-display font-normal italic text-emerald-300">
                      Literally.
                    </span>
                  </h2>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-white/55">
                    Ask about pending fees, this week's absences or today's classes. KAAM reads your
                    live records and answers in the language you already think in.
                  </p>

                  <ul className="mt-7 space-y-3">
                    {[
                      "“Show students with pending fees.”",
                      "“Is hafte kitne students absent the?”",
                      "“Mark Aarav absent today.”",
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2.5 text-[13px] text-white/75">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                          <Check className="h-2.5 w-2.5" aria-hidden="true" />
                        </span>
                        {line}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 flex flex-wrap items-center gap-2">
                    {["English", "हिंदी", "Hinglish"].map((language) => (
                      <span
                        key={language}
                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-white/60"
                      >
                        {language}
                      </span>
                    ))}
                    <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[11px] text-emerald-300">
                      Confirmation before any change
                    </span>
                  </div>
                </div>

                <div
                  className="rounded-2xl border border-white/10 bg-[#FCFBF8] p-4 shadow-lift sm:p-5"
                  role="img"
                  aria-label="Assistant conversation example asking to mark a student absent, with a confirmation step and a fee collection answer"
                >
                  <div className="flex items-center gap-2 border-b border-line pb-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-light">
                      <Sparkles className="h-3.5 w-3.5 text-accent-700" />
                    </span>
                    <div>
                      <p className="text-[12px] font-semibold text-ink">KAAM Assistant</p>
                      <p className="text-[10px] text-ink-400">Demo mode · local intent engine</p>
                    </div>
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" />
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="flex justify-end">
                      <p className="max-w-[85%] rounded-xl rounded-br-sm bg-ink px-3 py-2 text-[12px] leading-relaxed text-white">
                        Aarav absent mark karo aaj
                      </p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-light">
                        <Sparkles className="h-3 w-3 text-accent-700" />
                      </span>
                      <div className="rounded-xl rounded-tl-sm border border-line bg-white px-3 py-2">
                        <p className="text-[12px] leading-relaxed text-ink-600">
                          Aarav Mehta ko aaj (absent) mark karun? Confirm karne tak kuch save nahi
                          hoga.
                        </p>
                        <div className="mt-2 rounded-lg border border-accent/20 bg-accent-tint p-2">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-accent-700">
                            Proposed action
                          </p>
                          <p className="mt-0.5 text-[11px] text-ink-600">
                            Aarav Mehta · Absent · Today
                          </p>
                          <div className="mt-2 flex gap-1.5">
                            <span className="rounded-md bg-accent px-2.5 py-1 text-[10px] font-semibold text-white">
                              Confirm
                            </span>
                            <span className="rounded-md border border-line bg-white px-2.5 py-1 text-[10px] font-medium text-ink-500">
                              Cancel
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <p className="max-w-[85%] rounded-xl rounded-br-sm bg-ink px-3 py-2 text-[12px] leading-relaxed text-white">
                        Is mahine ki collection?
                      </p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-light">
                        <Sparkles className="h-3 w-3 text-accent-700" />
                      </span>
                      <p className="rounded-xl rounded-tl-sm border border-line bg-white px-3 py-2 text-[12px] leading-relaxed text-ink-600">
                        ₹68,500 of ₹82,400 collected this month (83%). ₹13,900 is still pending.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="pb-20 lg:pb-28">
          <div className="container-page">
            <div className="grid gap-10 sm:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Add your students",
                  body: "Name, class, parent contact and monthly fee. Two minutes each, once.",
                },
                {
                  step: "02",
                  title: "Mark the day",
                  body: "Attendance, payments and classes take seconds — and update every report.",
                },
                {
                  step: "03",
                  title: "Ask KAAM",
                  body: "“Kaun students fees baki hai?” Your workspace answers with real numbers.",
                },
              ].map((item) => (
                <div key={item.step} className="border-t border-line pt-5">
                  <span className="font-display text-2xl text-accent-700">{item.step}</span>
                  <h3 className="mt-2 text-[15px] font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-ink-500">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-20 border-t border-line bg-surface/50 py-20 lg:py-28">
          <div className="container-page">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow">Pricing</p>
              <h2 className="mt-3 text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[40px]">
                Simple plans. No surprises.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-500">
                Start free, upgrade when the batches grow. Prices in Indian rupees, billed monthly.
              </p>
            </div>

            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              {pricing.map((plan) => (
                <div
                  key={plan.name}
                  className={cn(
                    "relative flex flex-col rounded-2xl border bg-surface p-6",
                    plan.popular
                      ? "border-accent/40 shadow-card ring-1 ring-accent/20"
                      : "border-line shadow-soft",
                  )}
                >
                  {plan.popular && (
                    <span className="absolute -top-3 left-6 rounded-full bg-accent px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-white">
                      Most popular
                    </span>
                  )}
                  <h3 className="text-[15px] font-semibold text-ink">{plan.name}</h3>
                  <p className="mt-1 text-[12px] text-ink-500">{plan.description}</p>
                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="text-[34px] font-semibold tracking-[-0.03em] text-ink">
                      {plan.price}
                    </span>
                    <span className="text-[12px] text-ink-400">/ {plan.cadence}</span>
                  </div>
                  <ul className="mt-6 flex-1 space-y-2.5">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-[13px] text-ink-600">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-700"
                          aria-hidden="true"
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/signup"
                    className={buttonStyles({
                      variant: plan.popular ? "primary" : "secondary",
                      className: "mt-7 w-full",
                    })}
                  >
                    Get started
                  </Link>
                </div>
              ))}
            </div>

            <p className="mt-6 text-center text-[11px] text-ink-400">
              This build runs in demo mode until Supabase is configured. No payment is collected.
            </p>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-16 lg:py-20">
          <div className="container-page">
            <div className="relative overflow-hidden rounded-[28px] bg-ink px-6 py-14 text-center sm:px-12">
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.12]"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)",
                  backgroundSize: "42px 42px",
                  maskImage: "radial-gradient(ellipse at 50% 0%, black, transparent 75%)",
                }}
                aria-hidden="true"
              />
              <div className="relative">
                <h2 className="mx-auto max-w-2xl text-[30px] font-semibold leading-[1.12] tracking-[-0.03em] text-white sm:text-[40px]">
                  Your next hour of admin
                  <br className="hidden sm:block" /> can wait.
                </h2>
                <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/55">
                  Open a workspace, add a student and ask your first question. It takes minutes to
                  see the difference.
                </p>
                <Link
                  to="/signup"
                  className={buttonStyles({
                    size: "lg",
                    className: "mt-7 bg-emerald-400 text-ink hover:bg-emerald-300",
                  })}
                >
                  Create your workspace
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface/40">
        <div className="container-page py-10">
          <div className="flex flex-col justify-between gap-8 sm:flex-row">
            <div className="max-w-xs">
              <Logo />
              <p className="mt-3 text-[12px] leading-relaxed text-ink-500">
                The AI-powered business workspace for independent tutors and small tuition centres
                in India.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-14 gap-y-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-400">
                  Product
                </p>
                <ul className="mt-3 space-y-2 text-[12px] text-ink-500">
                  <li>
                    <a href="#features" className="transition-colors hover:text-ink">
                      Features
                    </a>
                  </li>
                  <li>
                    <a href="#assistant" className="transition-colors hover:text-ink">
                      Assistant
                    </a>
                  </li>
                  <li>
                    <a href="#pricing" className="transition-colors hover:text-ink">
                      Pricing
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-400">
                  Account
                </p>
                <ul className="mt-3 space-y-2 text-[12px] text-ink-500">
                  <li>
                    <Link to="/login" className="transition-colors hover:text-ink">
                      Log in
                    </Link>
                  </li>
                  <li>
                    <Link to="/signup" className="transition-colors hover:text-ink">
                      Create account
                    </Link>
                  </li>
                  <li>
                    <Link to="/forgot-password" className="transition-colors hover:text-ink">
                      Reset password
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-9 flex flex-col justify-between gap-2 border-t border-line pt-5 text-[11px] text-ink-400 sm:flex-row">
            <p>© 2026 KAAM. All rights reserved.</p>
            <p>Made for tutors in India · English · हिंदी · Hinglish</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
