import { getDay, parseISO } from "date-fns";
import { CalendarDays, CheckCheck, ClipboardCheck, History } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/ui/Button";
import { Avatar, Badge, EmptyState, Progress } from "../components/ui/feedback";
import { Field, Input, Select } from "../components/ui/form";
import { useToast } from "../components/ui/Toast";
import { useData } from "../context/DataContext";
import { type AttendanceStatus } from "../lib/types";
import {
  cn,
  formatDate,
  monthKey,
  monthLabel,
  sortByName,
  todayISO,
} from "../lib/utils";

const STATUS_OPTIONS: { value: AttendanceStatus; label: string }[] = [
  { value: "present", label: "Present" },
  { value: "late", label: "Late" },
  { value: "absent", label: "Absent" },
];

const activeStyles: Record<AttendanceStatus, string> = {
  present: "bg-accent text-white shadow-sm",
  late: "bg-amber-500 text-white shadow-sm",
  absent: "bg-danger text-white shadow-sm",
};

const toneFor: Record<AttendanceStatus, "green" | "amber" | "red"> = {
  present: "green",
  late: "amber",
  absent: "red",
};

export default function Attendance() {
  const { data, saveAttendance } = useData();
  const toast = useToast();

  const [tab, setTab] = useState<"mark" | "history">("mark");
  const [date, setDate] = useState(todayISO());
  const [classFilter, setClassFilter] = useState("all");
  const [draft, setDraft] = useState<Record<string, AttendanceStatus>>({});
  const [saving, setSaving] = useState(false);
  const [month, setMonth] = useState(monthKey());
  const [historyDate, setHistoryDate] = useState("");

  const selectedClass = data.classes.find((classItem) => classItem.id === classFilter);

  const visibleStudents = useMemo(
    () =>
      sortByName(
        data.students.filter(
          (student) =>
            student.status === "active" &&
            (!selectedClass || selectedClass.studentIds.includes(student.id)),
        ),
      ),
    [data.students, selectedClass],
  );

  useEffect(() => {
    const next: Record<string, AttendanceStatus> = {};
    visibleStudents.forEach((student) => {
      const existing = data.attendance.find(
        (record) => record.studentId === student.id && record.date === date,
      );
      if (existing) next[student.id] = existing.status;
    });
    setDraft(next);
  }, [date, visibleStudents, data.attendance]);

  const counts = {
    present: Object.values(draft).filter((status) => status === "present").length,
    late: Object.values(draft).filter((status) => status === "late").length,
    absent: Object.values(draft).filter((status) => status === "absent").length,
  };
  const markedCount = Object.keys(draft).length;

  function setStatus(studentId: string, status: AttendanceStatus) {
    setDraft((current) => {
      const next = { ...current };
      if (next[studentId] === status) delete next[studentId];
      else next[studentId] = status;
      return next;
    });
  }

  function markAllPresent() {
    setDraft(Object.fromEntries(visibleStudents.map((student) => [student.id, "present"])));
  }

  async function handleSave() {
    if (!date) {
      toast.error("Choose a date", "Attendance needs a date before it can be saved.");
      return;
    }
    if (date > todayISO()) {
      toast.error("Future date", "Attendance can only be marked for today or earlier.");
      return;
    }
    const entries = visibleStudents
      .filter((student) => draft[student.id])
      .map((student) => {
        const classForDay =
          selectedClass ??
          data.classes.find(
            (classItem) =>
              classItem.dayOfWeek === getDay(parseISO(date)) &&
              classItem.studentIds.includes(student.id),
          );
        return {
          studentId: student.id,
          classId: classForDay?.id ?? null,
          date,
          status: draft[student.id],
        };
      });

    if (!entries.length) {
      toast.info("Nothing to save", "Mark at least one student first.");
      return;
    }

    setSaving(true);
    try {
      await saveAttendance(entries);
      toast.success(
        "Attendance saved",
        `${entries.length} ${entries.length === 1 ? "student" : "students"} · ${formatDate(date, "EEE, d MMM")}`,
      );
    } catch (error) {
      toast.error(
        "Could not save attendance",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  const monthRecords = useMemo(
    () =>
      data.attendance.filter(
        (record) =>
          record.date.startsWith(month) &&
          (!selectedClass || record.classId === selectedClass.id),
      ),
    [data.attendance, month, selectedClass],
  );

  const dateRecords = useMemo(() => {
    if (!historyDate) return [];
    return data.attendance
      .filter(
        (record) =>
          record.date === historyDate &&
          (!selectedClass || record.classId === selectedClass.id),
      )
      .sort((a, b) => {
        const studentA = data.students.find((student) => student.id === a.studentId);
        const studentB = data.students.find((student) => student.id === b.studentId);
        return (studentA?.fullName ?? "").localeCompare(studentB?.fullName ?? "");
      });
  }, [data.attendance, data.students, historyDate, selectedClass]);

  const historyRows = visibleStudents
    .map((student) => {
      const records = monthRecords.filter((record) => record.studentId === student.id);
      const present = records.filter((record) => record.status === "present").length;
      const late = records.filter((record) => record.status === "late").length;
      const absent = records.filter((record) => record.status === "absent").length;
      const rate = records.length ? Math.round(((present + late) / records.length) * 100) : 0;
      return { student, present, late, absent, total: records.length, rate };
    })
    .filter((row) => row.total > 0);

  const monthTotals = historyRows.reduce(
    (acc, row) => ({
      present: acc.present + row.present,
      late: acc.late + row.late,
      absent: acc.absent + row.absent,
      total: acc.total + row.total,
    }),
    { present: 0, late: 0, absent: 0, total: 0 },
  );

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Attendance"
        title="Mark the day"
        description="Present, absent or late — in a few taps, for every batch."
      />

      <div className="flex w-fit gap-1 rounded-xl border border-line bg-surface p-1 shadow-soft">
        {[
          { key: "mark" as const, label: "Mark attendance", icon: ClipboardCheck },
          { key: "history" as const, label: "History", icon: History },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors",
              tab === item.key
                ? "bg-ink text-white"
                : "text-ink-500 hover:bg-linen hover:text-ink",
            )}
            aria-pressed={tab === item.key}
          >
            <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
            {item.label}
          </button>
        ))}
      </div>

      {tab === "mark" ? (
        <>
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-soft sm:flex-row sm:items-end">
            <Field label="Date" htmlFor="attendance-date" className="sm:w-44">
              <Input
                id="attendance-date"
                type="date"
                max={todayISO()}
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </Field>
            <Field label="Class" htmlFor="attendance-class" className="sm:w-64">
              <Select
                id="attendance-class"
                value={classFilter}
                onChange={(event) => setClassFilter(event.target.value)}
              >
                <option value="all">All active students</option>
                {data.classes.map((classItem) => (
                  <option key={classItem.id} value={classItem.id}>
                    {classItem.title}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="flex flex-1 items-center justify-between gap-2 sm:justify-end">
              <p className="text-[11px] text-ink-400">{formatDate(date, "EEEE, d MMMM yyyy")}</p>
              <Button
                variant="secondary"
                size="sm"
                onClick={markAllPresent}
                disabled={!visibleStudents.length}
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                All present
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { label: "Present", value: counts.present, className: "text-accent-700" },
              { label: "Late", value: counts.late, className: "text-warn" },
              { label: "Absent", value: counts.absent, className: "text-danger" },
              {
                label: "Not marked",
                value: Math.max(visibleStudents.length - markedCount, 0),
                className: "text-ink-400",
              },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-line bg-surface px-3.5 py-2.5">
                <p className="text-[10px] uppercase tracking-[0.08em] text-ink-400">{item.label}</p>
                <p className={cn("mt-0.5 text-lg font-semibold", item.className)}>{item.value}</p>
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <h2 className="text-[14px] font-semibold text-ink">
                  {selectedClass ? selectedClass.title : "All active students"}
                </h2>
                <p className="text-[11px] text-ink-400">
                  {visibleStudents.length} {visibleStudents.length === 1 ? "student" : "students"} ·
                  tap again to clear a mark
                </p>
              </div>
              <Badge tone={markedCount === visibleStudents.length && markedCount > 0 ? "green" : "neutral"}>
                {markedCount}/{visibleStudents.length} marked
              </Badge>
            </div>

            {visibleStudents.length ? (
              <>
                <ul className="divide-y divide-line">
                  {visibleStudents.map((student) => {
                    const selected = draft[student.id];
                    return (
                      <li
                        key={student.id}
                        className="flex flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar name={student.fullName} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-medium text-ink">
                              {student.fullName}
                            </p>
                            <p className="text-[11px] text-ink-400">
                              {student.classLevel} · {student.subject}
                              {!selected && <span className="ml-2 text-ink-300">Not marked</span>}
                            </p>
                          </div>
                        </div>
                        <div
                          className="flex w-full shrink-0 rounded-lg border border-line bg-canvas/60 p-0.5 sm:w-auto"
                          role="group"
                          aria-label={`Attendance for ${student.fullName}`}
                        >
                          {STATUS_OPTIONS.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => setStatus(student.id, option.value)}
                              aria-pressed={selected === option.value}
                              className={cn(
                                "flex-1 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors sm:flex-none",
                                selected === option.value
                                  ? activeStyles[option.value]
                                  : "text-ink-500 hover:bg-surface hover:text-ink",
                              )}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-canvas/40 px-5 py-3.5">
                  <p className="text-[11px] text-ink-400">
                    Saving updates existing records for {formatDate(date, "d MMM")}.
                  </p>
                  <Button onClick={() => void handleSave()} loading={saving} disabled={!markedCount}>
                    Save attendance
                  </Button>
                </div>
              </>
            ) : (
              <EmptyState
                icon={CalendarDays}
                title="No students in this class"
                description="Assign active students to this batch from the Schedule page, or choose another class."
                className="py-12"
              />
            )}
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-soft sm:flex-row sm:flex-wrap sm:items-end">
            <Field label="Month" htmlFor="history-month" className="sm:w-48">
              <Input
                id="history-month"
                type="month"
                max={monthKey()}
                value={month}
                onChange={(event) => setMonth(event.target.value)}
              />
            </Field>
            <Field label="Specific date (optional)" htmlFor="history-date" className="sm:w-48">
              <Input
                id="history-date"
                type="date"
                max={todayISO()}
                value={historyDate}
                onChange={(event) => setHistoryDate(event.target.value)}
              />
            </Field>
            <Field label="Class" htmlFor="history-class" className="sm:w-60">
              <Select
                id="history-class"
                value={classFilter}
                onChange={(event) => setClassFilter(event.target.value)}
              >
                <option value="all">All classes</option>
                {data.classes.map((classItem) => (
                  <option key={classItem.id} value={classItem.id}>
                    {classItem.title}
                  </option>
                ))}
              </Select>
            </Field>
            {historyDate && (
              <Button variant="ghost" size="sm" onClick={() => setHistoryDate("")}>
                Clear date
              </Button>
            )}
          </div>

          {historyDate ? (
            <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <div>
                  <h2 className="text-[14px] font-semibold text-ink">
                    {formatDate(historyDate, "EEEE, d MMMM yyyy")}
                  </h2>
                  <p className="text-[11px] text-ink-400">
                    {dateRecords.length} {dateRecords.length === 1 ? "record" : "records"}
                  </p>
                </div>
                <Badge tone="neutral">Daily view</Badge>
              </div>
              {dateRecords.length ? (
                <ul className="divide-y divide-line">
                  {dateRecords.map((record) => {
                    const student = data.students.find((item) => item.id === record.studentId);
                    const classItem = data.classes.find((item) => item.id === record.classId);
                    return (
                      <li
                        key={record.id}
                        className="flex items-center gap-3 px-4 py-3 sm:px-5"
                      >
                        <Avatar name={student?.fullName ?? "Student"} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-medium text-ink">
                            {student?.fullName ?? "Deleted student"}
                          </p>
                          <p className="text-[11px] text-ink-400">
                            {classItem?.title ?? "Unassigned class"}
                          </p>
                        </div>
                        <Badge tone={toneFor[record.status]}>
                          {record.status[0].toUpperCase() + record.status.slice(1)}
                        </Badge>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <EmptyState
                  icon={History}
                  title="No attendance on this date"
                  description="Switch to Mark attendance to record this day."
                  className="py-12"
                />
              )}
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                <div>
                  <h2 className="text-[14px] font-semibold text-ink">{monthLabel(month)}</h2>
                  <p className="text-[11px] text-ink-400">
                    {monthTotals.total} marked sessions · {monthTotals.absent} absences
                  </p>
                </div>
                <Badge tone="green">
                  {monthTotals.total
                    ? `${Math.round(((monthTotals.present + monthTotals.late) / monthTotals.total) * 100)}% overall`
                    : "No records"}
                </Badge>
              </div>

              {historyRows.length ? (
                <>
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left text-[12px]">
                      <thead className="border-b border-line bg-canvas/60">
                        <tr>
                          {["Student", "Present", "Late", "Absent", "Attendance"].map((heading) => (
                            <th
                              key={heading}
                              scope="col"
                              className="px-5 py-2.5 font-medium text-ink-400"
                            >
                              {heading}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {historyRows.map((row) => (
                          <tr key={row.student.id}>
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-2.5">
                                <Avatar name={row.student.fullName} size="sm" />
                                <div>
                                  <p className="font-medium text-ink">{row.student.fullName}</p>
                                  <p className="text-[10px] text-ink-400">{row.student.classLevel}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-3 text-ink-600">{row.present}</td>
                            <td className="px-5 py-3 text-ink-600">{row.late}</td>
                            <td className="px-5 py-3 text-ink-600">{row.absent}</td>
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-3">
                                <Progress
                                  value={row.rate}
                                  tone={row.rate >= 85 ? "accent" : row.rate >= 70 ? "amber" : "red"}
                                  className="w-24"
                                  label={`${row.student.fullName} attendance`}
                                />
                                <span className="w-9 text-right text-[11px] font-medium text-ink">
                                  {row.rate}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <ul className="divide-y divide-line md:hidden">
                    {historyRows.map((row) => (
                      <li key={row.student.id} className="px-4 py-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Avatar name={row.student.fullName} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-medium text-ink">
                                {row.student.fullName}
                              </p>
                              <p className="text-[10px] text-ink-400">{row.student.classLevel}</p>
                            </div>
                          </div>
                          <span className="text-[12px] font-semibold text-ink">{row.rate}%</span>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-3 text-[10px] text-ink-400">
                          <span>
                            {row.present} present · {row.late} late · {row.absent} absent
                          </span>
                          <Progress
                            value={row.rate}
                            tone={row.rate >= 85 ? "accent" : row.rate >= 70 ? "amber" : "red"}
                            className="w-20"
                            label={`${row.student.fullName} attendance`}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <EmptyState
                  icon={History}
                  title="No attendance this month"
                  description="Records you save on the Mark attendance tab appear here as percentages."
                  className="py-12"
                />
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
