import {
  ArrowLeft,
  CalendarDays,
  ClipboardCheck,
  IndianRupee,
  NotebookPen,
  Pencil,
  Phone,
  Plus,
  ReceiptText,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { StudentFormModal } from "../components/StudentFormModal";
import { Button, buttonStyles } from "../components/ui/Button";
import { Avatar, Badge, EmptyState, Progress } from "../components/ui/feedback";
import { useData } from "../context/DataContext";
import { attendanceRate, feeRows, studentAttendance, totalPaidForStudent } from "../lib/analytics";
import {
  PAYMENT_METHODS,
  type AttendanceRecord,
  type AttendanceStatus,
} from "../lib/types";
import { cn, formatDate, formatINR, monthKey, monthLabel } from "../lib/utils";

const statusTone: Record<AttendanceStatus, "green" | "amber" | "red"> = {
  present: "green",
  late: "amber",
  absent: "red",
};

const methodLabels = Object.fromEntries(
  PAYMENT_METHODS.map((method) => [method.value, method.label]),
) as Record<string, string>;

export default function StudentProfile() {
  const { id } = useParams<{ id: string }>();
  const { data } = useData();
  const [editOpen, setEditOpen] = useState(false);
  const [tab, setTab] = useState<"attendance" | "fees" | "notes">("attendance");

  const student = data.students.find((item) => item.id === id);

  if (!student) {
    return (
      <div className="rounded-2xl border border-line bg-surface shadow-soft">
        <EmptyState
          icon={UserRound}
          title="Student not found"
          description="This profile may have been deleted, or the link is incorrect."
          action={
            <Link to="/app/students" className={buttonStyles({ variant: "secondary" })}>
              Back to students
            </Link>
          }
        />
      </div>
    );
  }

  const attendance = studentAttendance(data, student.id, 30);
  const allRecords = data.attendance.filter((record) => record.studentId === student.id);
  const overallRate = attendanceRate(allRecords);
  const payments = data.payments
    .filter((payment) => payment.studentId === student.id)
    .sort((a, b) => b.paidOn.localeCompare(a.paidOn));
  const totalPaid = totalPaidForStudent(data, student.id);
  const currentMonth = monthKey();
  const currentFee = feeRows(data, currentMonth).find((row) => row.student.id === student.id);

  const tabs = [
    { key: "attendance" as const, label: "Attendance", icon: ClipboardCheck },
    { key: "fees" as const, label: "Fee history", icon: ReceiptText },
    { key: "notes" as const, label: "Notes", icon: NotebookPen },
  ];

  return (
    <div className="space-y-5">
      <Link
        to="/app/students"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-500 transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        All students
      </Link>

      <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
          <div className="flex items-start gap-4">
            <Avatar name={student.fullName} size="xl" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold tracking-[-0.02em] text-ink">
                  {student.fullName}
                </h1>
                <Badge tone={student.status === "active" ? "green" : "neutral"}>
                  {student.status === "active" ? "Active" : "Inactive"}
                </Badge>
              </div>
              <p className="mt-1 text-[13px] text-ink-500">
                {student.classLevel} · {student.subject}
              </p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[12px] text-ink-500">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
                  {student.contact}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <UserRound className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
                  Parent: {student.parentName}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
                  Enrolled {formatDate(student.enrollmentDate)}
                </span>
              </div>
            </div>
          </div>
          <Button variant="secondary" onClick={() => setEditOpen(true)}>
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            Edit profile
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-px border-t border-line bg-line sm:grid-cols-4">
          {[
            {
              label: "Attendance (30 days)",
              value: `${attendance.rate}%`,
              hint: `${attendance.records.length} sessions`,
            },
            {
              label: "Monthly fee",
              value: formatINR(student.monthlyFee),
              hint: "Expected each month",
            },
            {
              label: "Total paid",
              value: formatINR(totalPaid),
              hint: `${payments.length} payments recorded`,
            },
            {
              label: monthLabel(currentMonth),
              value: currentFee && currentFee.due === 0 ? "Paid" : formatINR(currentFee?.due ?? student.monthlyFee),
              hint: currentFee?.due === 0 ? "Fully settled" : "Outstanding this month",
            },
          ].map((item) => (
            <div key={item.label} className="bg-surface px-5 py-4">
              <p className="text-[10px] uppercase tracking-[0.08em] text-ink-400">{item.label}</p>
              <p className="mt-1 text-lg font-semibold tracking-[-0.02em] text-ink">{item.value}</p>
              <p className="text-[10px] text-ink-400">{item.hint}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="surface overflow-hidden">
        <div className="flex gap-1 overflow-x-auto border-b border-line px-4 pt-3">
          {tabs.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 pb-3 pt-1 text-[13px] transition-colors",
                tab === item.key
                  ? "border-accent font-semibold text-ink"
                  : "border-transparent text-ink-500 hover:text-ink",
              )}
              aria-current={tab === item.key ? "page" : undefined}
            >
              <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </div>

        {tab === "attendance" && (
          <div className="p-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[13px] font-medium text-ink">Last 30 days</p>
                <p className="text-[11px] text-ink-400">
                  {attendance.present} present · {attendance.late} late · {attendance.absent} absent
                </p>
              </div>
              <div className="w-full sm:w-56">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-ink-400">Attendance rate</span>
                  <span className="font-semibold text-ink">{attendance.rate}%</span>
                </div>
                <Progress
                  value={attendance.rate}
                  tone={attendance.rate >= 85 ? "accent" : attendance.rate >= 70 ? "amber" : "red"}
                  className="mt-1.5"
                  label="Attendance rate"
                />
              </div>
            </div>

            {attendance.records.length ? (
              <div className="mt-5 overflow-hidden rounded-xl border border-line">
                <table className="w-full text-left text-[12px]">
                  <thead className="bg-canvas/60">
                    <tr>
                      <th scope="col" className="px-4 py-2.5 font-medium text-ink-400">
                        Date
                      </th>
                      <th scope="col" className="px-4 py-2.5 font-medium text-ink-400">
                        Class
                      </th>
                      <th scope="col" className="px-4 py-2.5 font-medium text-ink-400">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {attendance.records.slice(0, 12).map((record: AttendanceRecord) => {
                      const classItem = data.classes.find((item) => item.id === record.classId);
                      return (
                        <tr key={record.id}>
                          <td className="px-4 py-2.5 text-ink-600">
                            {formatDate(record.date, "EEE, d MMM")}
                          </td>
                          <td className="px-4 py-2.5 text-ink-500">
                            {classItem?.title ?? student.classLevel}
                          </td>
                          <td className="px-4 py-2.5">
                            <Badge tone={statusTone[record.status]}>
                              {record.status[0].toUpperCase() + record.status.slice(1)}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                icon={ClipboardCheck}
                title="No attendance yet"
                description="Attendance you mark for this student will show up here."
                action={
                  <Link to="/app/attendance" className={buttonStyles({ variant: "secondary", size: "sm" })}>
                    Mark attendance
                  </Link>
                }
                className="py-10"
              />
            )}
            <p className="mt-4 text-[11px] text-ink-400">
              Lifetime attendance: {overallRate}% across {allRecords.length} marked sessions.
            </p>
          </div>
        )}

        {tab === "fees" && (
          <div className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[13px] font-medium text-ink">Payment history</p>
                <p className="text-[11px] text-ink-400">
                  {formatINR(totalPaid)} received across {payments.length}{" "}
                  {payments.length === 1 ? "payment" : "payments"}
                </p>
              </div>
              <Link
                to="/app/fees"
                className={buttonStyles({ variant: "secondary", size: "sm" })}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Record payment
              </Link>
            </div>

            {payments.length ? (
              <div className="mt-4 overflow-hidden rounded-xl border border-line">
                <table className="w-full text-left text-[12px]">
                  <thead className="bg-canvas/60">
                    <tr>
                      {["Month", "Amount", "Method", "Paid on", "Note"].map((heading) => (
                        <th key={heading} scope="col" className="px-4 py-2.5 font-medium text-ink-400">
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {payments.map((payment) => (
                      <tr key={payment.id}>
                        <td className="px-4 py-2.5 font-medium text-ink">
                          {monthLabel(payment.month)}
                        </td>
                        <td className="px-4 py-2.5 text-ink-600">{formatINR(payment.amount)}</td>
                        <td className="px-4 py-2.5 text-ink-500">
                          {methodLabels[payment.method] ?? "Other"}
                        </td>
                        <td className="px-4 py-2.5 text-ink-500">
                          {formatDate(payment.paidOn, "d MMM yyyy")}
                        </td>
                        <td className="max-w-[180px] truncate px-4 py-2.5 text-ink-400">
                          {payment.note || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                icon={IndianRupee}
                title="No payments recorded"
                description="Record the first fee payment from the Fees page."
                action={
                  <Link to="/app/fees" className={buttonStyles({ variant: "secondary", size: "sm" })}>
                    Go to fees
                  </Link>
                }
                className="py-10"
              />
            )}
          </div>
        )}

        {tab === "notes" && (
          <div className="p-5">
            {student.notes ? (
              <div className="rounded-xl border border-line bg-canvas/50 p-4">
                <p className="text-[13px] leading-relaxed text-ink-600">{student.notes}</p>
              </div>
            ) : (
              <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-line bg-canvas/40 p-5">
                <p className="text-[13px] text-ink-500">
                  No notes yet. Add learning goals, parent preferences or reminders.
                </p>
                <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Add notes
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <StudentFormModal open={editOpen} onClose={() => setEditOpen(false)} student={student} />
    </div>
  );
}
