import { formatDistanceToNow } from "date-fns";
import {
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  ClipboardCheck,
  IndianRupee,
  Info,
  Sparkles,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { Avatar, Badge, EmptyState, Progress, SectionHeader } from "../components/ui/feedback";
import { buttonStyles } from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import {
  attendanceInRange,
  attendanceRate,
  buildInsights,
  collectionStats,
  feeRows,
  todaysClasses,
  weeklyAttendance,
} from "../lib/analytics";
import type { ActivityType } from "../lib/types";
import {
  cn,
  formatDate,
  formatINR,
  formatTime,
  greeting,
  monthKey,
  monthLabel,
} from "../lib/utils";

function SummaryCard({
  label,
  value,
  hint,
  icon: Icon,
  accent,
  progress,
}: {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  accent?: "emerald" | "amber" | "navy";
  progress?: number;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-soft sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12px] font-medium text-ink-500">{label}</p>
        <span
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg",
            accent === "amber"
              ? "bg-warn-light text-warn"
              : accent === "navy"
                ? "bg-linen text-ink-600"
                : "bg-accent-light text-accent-700",
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 text-[26px] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[30px]">
        {value}
      </p>
      {typeof progress === "number" ? (
        <div className="mt-3">
          <Progress value={progress} label={label} className="h-1" />
          <p className="mt-1.5 text-[11px] text-ink-400">{hint}</p>
        </div>
      ) : (
        <p className="mt-2 text-[11px] leading-relaxed text-ink-400">{hint}</p>
      )}
    </div>
  );
}

const activityIcons: Record<ActivityType, LucideIcon> = {
  student: Users,
  payment: Wallet,
  attendance: ClipboardCheck,
  class: CalendarDays,
  system: Sparkles,
};

export default function Dashboard() {
  const { user, mode } = useAuth();
  const { data } = useData();
  const [showSample, setShowSample] = useState(true);
  const now = new Date();
  const currentMonth = monthKey(now);

  const active = data.students.filter((student) => student.status === "active");
  const today = todaysClasses(data, now);
  const fees = collectionStats(data, currentMonth);
  const pendingRows = feeRows(data, currentMonth)
    .filter((row) => row.due > 0)
    .slice(0, 4);
  const week = attendanceInRange(data, new Date(now.getTime() - 6 * 86400000), now);
  const weekRate = attendanceRate(week);
  const weekly = weeklyAttendance(data, 7);
  const insights = buildInsights(data);
  const recentActivity = data.activities.slice(0, 5);
  const firstName = user?.fullName.split(" ")[0] ?? "there";

  return (
    <div className="space-y-5 pb-4">
      <PageHeader
        eyebrow={formatDate(now, "EEEE, d MMMM yyyy")}
        title={`${greeting(now)}, ${firstName}`}
        description="Here's how your tuition business is doing today."
        action={
          <Link to="/app/assistant" className={buttonStyles({ size: "md" })}>
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Ask KAAM
          </Link>
        }
      />

      {mode === "demo" && showSample && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200/70 bg-warn-light/70 px-4 py-3">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-warn" aria-hidden="true" />
          <div className="min-w-0 flex-1 text-[12px] leading-relaxed text-ink-600">
            <span className="font-semibold text-ink">This is a sample workspace.</span> All figures
            below are realistic demo data. Changes are saved in this browser until Supabase is
            connected.
          </div>
          <button
            type="button"
            onClick={() => setShowSample(false)}
            className="rounded-md p-1 text-ink-400 transition-colors hover:text-ink"
            aria-label="Dismiss sample data notice"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total students"
          value={String(active.length)}
          hint={`${data.students.length - active.length} inactive · ${data.classes.length} batches scheduled`}
          icon={Users}
        />
        <SummaryCard
          label="Classes today"
          value={String(today.length)}
          hint={today.length ? `First class at ${formatTime(today[0].startTime)}` : "No classes today"}
          icon={CalendarDays}
          accent="navy"
        />
        <SummaryCard
          label="Collected this month"
          value={formatINR(fees.collected)}
          hint={`${fees.rate}% of ${formatINR(fees.expected)} expected`}
          icon={IndianRupee}
          progress={fees.rate}
        />
        <SummaryCard
          label="Pending fees"
          value={formatINR(fees.pending)}
          hint={`${fees.pendingStudents.length} ${
            fees.pendingStudents.length === 1 ? "student needs" : "students need"
          } a follow-up`}
          icon={Wallet}
          accent="amber"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <section className="rounded-2xl border border-line bg-surface shadow-soft">
            <div className="p-5 pb-3">
              <SectionHeader
                title="Today's schedule"
                description={formatDate(now, "EEEE, d MMMM")}
                action={
                  <Link
                    to="/app/schedule"
                    className="text-[12px] font-medium text-accent-700 underline-offset-4 hover:underline"
                  >
                    Full schedule
                  </Link>
                }
              />
            </div>
            {today.length ? (
              <ul className="divide-y divide-line border-t border-line">
                {today.map((classItem) => {
                  const studentNames = classItem.studentIds
                    .map((id) => data.students.find((student) => student.id === id)?.fullName)
                    .filter((name): name is string => Boolean(name));
                  return (
                    <li
                      key={classItem.id}
                      className="flex flex-wrap items-center gap-3 px-5 py-3.5 sm:flex-nowrap"
                    >
                      <div className="w-[70px] shrink-0">
                        <p className="text-[12px] font-semibold text-ink">
                          {formatTime(classItem.startTime)}
                        </p>
                        <p className="text-[10px] text-ink-400">{formatTime(classItem.endTime)}</p>
                      </div>
                      <span className="h-9 w-0.5 shrink-0 rounded-full bg-accent/50" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-ink">{classItem.title}</p>
                        <p className="text-[11px] text-ink-400">
                          {classItem.studentIds.length} students · {classItem.subject}
                        </p>
                      </div>
                      <div className="flex -space-x-1.5">
                        {studentNames.slice(0, 3).map((name) => (
                          <Avatar
                            key={name}
                            name={name}
                            size="sm"
                            className="ring-2 ring-surface"
                          />
                        ))}
                        {studentNames.length > 3 && (
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-linen text-[10px] font-semibold text-ink-500 ring-2 ring-surface">
                            +{studentNames.length - 3}
                          </span>
                        )}
                      </div>
                      <Link
                        to="/app/attendance"
                        className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11px] font-medium text-ink-600 transition-colors hover:bg-linen/60"
                      >
                        Attendance
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState
                icon={CalendarPlus}
                title="No classes today"
                description="Enjoy the breather, or add a batch to your weekly schedule."
                action={
                  <Link to="/app/schedule" className={buttonStyles({ variant: "secondary", size: "sm" })}>
                    Add a class
                  </Link>
                }
                className="border-t border-line py-10"
              />
            )}
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5 shadow-soft">
            <SectionHeader
              title="Attendance summary"
              description="Last 7 days across all batches"
              action={
                <Link
                  to="/app/attendance"
                  className="text-[12px] font-medium text-accent-700 underline-offset-4 hover:underline"
                >
                  View attendance
                </Link>
              }
            />
            <div className="mt-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-[28px] font-semibold leading-none tracking-[-0.03em] text-ink">
                  {weekRate}%
                </p>
                <p className="mt-1 text-[11px] text-ink-400">
                  {week.length} marked {week.length === 1 ? "session" : "sessions"} this week
                </p>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-ink-400">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                  Present / late
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-linen ring-1 ring-line" aria-hidden="true" />
                  Absent
                </span>
              </div>
            </div>

            <div className="mt-5 flex h-24 items-end gap-2">
              {weekly.map((day) => {
                const attended = day.present + day.late;
                const height = day.total ? Math.max(6, Math.round((attended / day.total) * 100)) : 4;
                return (
                  <div key={day.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                    <div
                      className="flex w-full items-end overflow-hidden rounded-md bg-linen/80"
                      style={{ height: "100%" }}
                      title={`${day.label}: ${attended}/${day.total} attended`}
                    >
                      <div
                        className={cn(
                          "w-full rounded-md",
                          day.total === 0 ? "bg-line" : day.absent > 0 ? "bg-accent/80" : "bg-accent",
                        )}
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-ink-400">{day.label}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5 shadow-soft">
            <SectionHeader
              title="Pending fee payments"
              description={`${fees.pendingStudents.length} students · ${monthLabel(currentMonth)}`}
              action={
                <Link
                  to="/app/fees"
                  className="text-[12px] font-medium text-accent-700 underline-offset-4 hover:underline"
                >
                  Manage fees
                </Link>
              }
            />
            {pendingRows.length ? (
              <ul className="mt-3 divide-y divide-line">
                {pendingRows.map((row) => (
                  <li key={row.student.id} className="flex items-center gap-3 py-3">
                    <Avatar name={row.student.fullName} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-ink">
                        {row.student.fullName}
                      </p>
                      <p className="text-[11px] text-ink-400">
                        {row.student.classLevel} · {row.student.subject}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[13px] font-semibold text-ink">{formatINR(row.due)}</p>
                      <p className="text-[10px] text-ink-400">
                        {row.paid > 0 ? `${formatINR(row.paid)} of ${formatINR(row.expected)}` : "Unpaid"}
                      </p>
                    </div>
                    <Link
                      to="/app/fees"
                      className="hidden rounded-lg border border-line px-2.5 py-1.5 text-[11px] font-medium text-ink-600 transition-colors hover:bg-linen/60 sm:block"
                    >
                      Record
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-accent-tint px-3.5 py-3 text-[12px] text-accent-700">
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                Every active student is fully paid for this month.
              </div>
            )}
          </section>
        </div>

        <div className="space-y-4">
          <section className="overflow-hidden rounded-2xl border border-accent/15 bg-surface shadow-soft">
            <div className="flex items-start justify-between gap-2 bg-accent-tint px-5 py-4">
              <div>
                <p className="flex items-center gap-1.5 text-[12px] font-semibold text-accent-700">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Business insights
                </p>
                <p className="mt-0.5 text-[10px] text-ink-400">Generated from your records</p>
              </div>
              <Badge tone="green">Live</Badge>
            </div>
            <ul className="divide-y divide-line">
              {insights.map((insight) => (
                <li key={insight.id} className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        insight.tone === "warning"
                          ? "bg-amber-500"
                          : insight.tone === "positive"
                            ? "bg-accent"
                            : "bg-ink-300",
                      )}
                      aria-hidden="true"
                    />
                    <p className="text-[12px] font-semibold text-ink">{insight.title}</p>
                  </div>
                  <p className="mt-1 text-[12px] leading-relaxed text-ink-500">{insight.body}</p>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-5 py-3">
              <Link
                to="/app/assistant"
                className="inline-flex items-center gap-1 text-[12px] font-medium text-accent-700 underline-offset-4 hover:underline"
              >
                Ask a follow-up
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5 shadow-soft">
            <SectionHeader title="Recent activity" />
            {recentActivity.length ? (
              <ul className="mt-3 space-y-3.5">
                {recentActivity.map((activity) => {
                  const Icon = activityIcons[activity.type] ?? Sparkles;
                  return (
                    <li key={activity.id} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-linen text-ink-500">
                        <Icon className="h-3 w-3" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[12px] leading-relaxed text-ink-600">{activity.message}</p>
                        <p className="mt-0.5 text-[10px] text-ink-400">
                          {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-[12px] text-ink-400">
                Your latest fee entries, attendance and student changes will appear here.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
