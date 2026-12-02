import { Check, IndianRupee, Plus, ReceiptText, Trash2, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { PaymentModal } from "../components/PaymentModal";
import { Button, buttonStyles } from "../components/ui/Button";
import { Avatar, Badge, EmptyState, Progress, SectionHeader } from "../components/ui/feedback";
import { SearchInput, Select } from "../components/ui/form";
import { ConfirmDialog } from "../components/ui/Modal";
import { useToast } from "../components/ui/Toast";
import { useData } from "../context/DataContext";
import { collectionStats, feeRows, monthOptions } from "../lib/analytics";
import { PAYMENT_METHODS, type Payment, type Student } from "../lib/types";
import { formatDate, formatINR, monthLabel, monthKey } from "../lib/utils";

type StatusFilter = "all" | "paid" | "partial" | "unpaid";

const methodLabels = Object.fromEntries(
  PAYMENT_METHODS.map((method) => [method.value, method.label]),
) as Record<string, string>;

export default function Fees() {
  const { data, deletePayment } = useData();
  const toast = useToast();
  const currentMonth = monthKey();

  const [month, setMonth] = useState(currentMonth);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalStudent, setModalStudent] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState<Payment | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const months = monthOptions(8);
  if (!months.some((option) => option.value === month)) {
    months.push({ value: month, label: monthLabel(month) });
  }

  const stats = collectionStats(data, month);
  const allRows = feeRows(data, month);
  const displayRows = allRows.filter((row) => {
    const query = search.trim().toLowerCase();
    const matchesQuery =
      !query ||
      row.student.fullName.toLowerCase().includes(query) ||
      row.student.classLevel.toLowerCase().includes(query) ||
      row.student.subject.toLowerCase().includes(query);
    const status =
      row.due === 0 ? "paid" : row.paid > 0 ? "partial" : "unpaid";
    return matchesQuery && (statusFilter === "all" || status === statusFilter);
  });

  const payments = useMemo(() => {
    const query = search.trim().toLowerCase();
    return data.payments
      .filter((payment) => payment.month === month)
      .filter((payment) => {
        if (!query) return true;
        const student = data.students.find((item) => item.id === payment.studentId);
        return student?.fullName.toLowerCase().includes(query) ?? false;
      })
      .sort((a, b) => b.paidOn.localeCompare(a.paidOn) || b.createdAt.localeCompare(a.createdAt));
  }, [data.payments, data.students, month, search]);

  const paymentsTotal = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const fullyPaid = allRows.filter((row) => row.due === 0).length;
  const hasFilters = search.trim() !== "" || statusFilter !== "all";

  function openPayment(student?: Student) {
    setModalStudent(student ?? null);
    setModalOpen(true);
  }

  async function handleDeletePayment() {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await deletePayment(deleting.id);
      toast.success("Payment removed", "The fee record has been updated.");
      setDeleting(null);
    } catch (error) {
      toast.error(
        "Could not remove payment",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Fees"
        title="Collection, clearly"
        description="See what's paid, what's pending and record payments without touching a spreadsheet."
        action={
          <Button onClick={() => openPayment()} disabled={!data.students.some((s) => s.status === "active")}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Record payment
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            label: "Expected",
            value: formatINR(stats.expected),
            hint: `${allRows.length} active students`,
            icon: Wallet,
          },
          {
            label: "Collected",
            value: formatINR(stats.collected),
            hint: `${stats.rate}% of expected`,
            icon: IndianRupee,
            progress: stats.rate,
          },
          {
            label: "Pending",
            value: formatINR(stats.pending),
            hint: `${stats.pendingStudents.length} students`,
            icon: ReceiptText,
            warn: true,
          },
          {
            label: "Fully paid",
            value: `${fullyPaid}/${allRows.length}`,
            hint: "Students settled this month",
            icon: Check,
          },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[11px] font-medium text-ink-500">{item.label}</p>
              <item.icon
                className={`h-3.5 w-3.5 ${item.warn ? "text-warn" : "text-accent-700"}`}
                aria-hidden="true"
              />
            </div>
            <p className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-ink sm:text-2xl">
              {item.value}
            </p>
            {typeof item.progress === "number" ? (
              <div className="mt-2.5">
                <Progress value={item.progress} className="h-1" label="Collection rate" />
                <p className="mt-1 text-[10px] text-ink-400">{item.hint}</p>
              </div>
            ) : (
              <p className="mt-1 text-[10px] text-ink-400">{item.hint}</p>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface p-3 shadow-soft lg:flex-row lg:items-center">
        <div className="flex gap-2.5">
          <label htmlFor="fee-month" className="sr-only">
            Fee month
          </label>
          <Select
            id="fee-month"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
            className="lg:w-44"
          >
            {months.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <label htmlFor="fee-status" className="sr-only">
            Payment status
          </label>
          <Select
            id="fee-status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
            className="w-32"
          >
            <option value="all">All statuses</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="unpaid">Unpaid</option>
          </Select>
        </div>
        <SearchInput
          value={search}
          onChange={setSearch}
          label="Search fee records"
          placeholder="Search student or class"
          className="flex-1"
        />
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
            }}
            className="text-[12px] font-medium text-accent-700 underline-offset-4 hover:underline"
          >
            Clear
          </button>
        )}
      </div>

      <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
          <SectionHeader
            title={`${monthLabel(month)} fee register`}
            description={`${displayRows.length} of ${allRows.length} students shown`}
          />
          <Badge tone={stats.pending > 0 ? "amber" : "green"}>
            {stats.pending > 0 ? `${formatINR(stats.pending)} pending` : "All settled"}
          </Badge>
        </div>

        {!allRows.length ? (
          <EmptyState
            icon={Wallet}
            title="No active students yet"
            description="Add students first, then their fees will appear here each month."
            action={
              <Link to="/app/students" className={buttonStyles({ variant: "secondary", size: "sm" })}>
                Go to students
              </Link>
            }
            className="py-12"
          />
        ) : displayRows.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title="No fee records match"
            description="Try a different student name or payment status."
            className="py-12"
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-[12px]">
                <thead className="border-b border-line bg-canvas/60">
                  <tr>
                    {["Student", "Class", "Expected", "Paid", "Pending", "Status", ""].map(
                      (heading, index) => (
                        <th
                          key={`${heading}-${index}`}
                          scope="col"
                          className="px-5 py-2.5 font-medium text-ink-400"
                        >
                          {heading}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {displayRows.map((row) => {
                    const status = row.due === 0 ? "paid" : row.paid > 0 ? "partial" : "unpaid";
                    return (
                      <tr key={row.student.id} className="transition-colors hover:bg-canvas/40">
                        <td className="px-5 py-3">
                          <Link
                            to={`/app/students/${row.student.id}`}
                            className="flex items-center gap-2.5 rounded-lg"
                          >
                            <Avatar name={row.student.fullName} size="sm" />
                            <div>
                              <p className="font-medium text-ink hover:text-accent-700">
                                {row.student.fullName}
                              </p>
                              <p className="text-[10px] text-ink-400">{row.student.subject}</p>
                            </div>
                          </Link>
                        </td>
                        <td className="px-5 py-3 text-ink-500">{row.student.classLevel}</td>
                        <td className="px-5 py-3 text-ink-500">{formatINR(row.expected)}</td>
                        <td className="px-5 py-3 font-medium text-ink">{formatINR(row.paid)}</td>
                        <td className="px-5 py-3">
                          <span className={row.due > 0 ? "font-medium text-warn" : "text-ink-400"}>
                            {formatINR(row.due)}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <Badge
                            tone={status === "paid" ? "green" : status === "partial" ? "amber" : "red"}
                          >
                            {status === "paid" ? "Paid" : status === "partial" ? "Partial" : "Unpaid"}
                          </Badge>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openPayment(row.student)}
                            className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11px] font-medium text-ink-600 transition-colors hover:bg-linen/60"
                          >
                            Record
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-line md:hidden">
              {displayRows.map((row) => {
                const status = row.due === 0 ? "paid" : row.paid > 0 ? "partial" : "unpaid";
                return (
                  <li key={row.student.id} className="px-4 py-3.5">
                    <div className="flex items-start gap-2.5">
                      <Avatar name={row.student.fullName} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-ink">
                          {row.student.fullName}
                        </p>
                        <p className="text-[10px] text-ink-400">
                          {row.student.classLevel} · {formatINR(row.expected)} expected
                        </p>
                      </div>
                      <Badge tone={status === "paid" ? "green" : status === "partial" ? "amber" : "red"}>
                        {status === "paid" ? "Paid" : status === "partial" ? "Partial" : "Unpaid"}
                      </Badge>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-ink-400">
                        Paid {formatINR(row.paid)} · Pending{" "}
                        <span className={row.due > 0 ? "font-medium text-warn" : "text-ink-400"}>
                          {formatINR(row.due)}
                        </span>
                      </span>
                      <Button variant="secondary" size="sm" onClick={() => openPayment(row.student)}>
                        Record
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
          <SectionHeader
            title="Payment history"
            description={`${payments.length} ${payments.length === 1 ? "payment" : "payments"} in ${monthLabel(month)}`}
          />
          <p className="text-[13px] font-semibold text-ink">{formatINR(paymentsTotal)}</p>
        </div>

        {payments.length ? (
          <ul className="divide-y divide-line">
            {payments.map((payment) => {
              const student = data.students.find((item) => item.id === payment.studentId);
              return (
                <li key={payment.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-light text-accent-700">
                    <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-ink">
                      {student?.fullName ?? "Deleted student"}
                    </p>
                    <p className="text-[11px] text-ink-400">
                      {formatDate(payment.paidOn, "d MMM yyyy")} ·{" "}
                      {methodLabels[payment.method] ?? "Other"}
                      {payment.note ? ` · ${payment.note}` : ""}
                    </p>
                  </div>
                  <p className="text-[13px] font-semibold text-ink">{formatINR(payment.amount)}</p>
                  <button
                    type="button"
                    onClick={() => setDeleting(payment)}
                    className="rounded-lg p-1.5 text-ink-300 transition-colors hover:bg-danger-light hover:text-danger"
                    aria-label={`Delete payment of ${formatINR(payment.amount)} from ${student?.fullName ?? "student"}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState
            icon={ReceiptText}
            title="No payments recorded this month"
            description="Record a payment and it will appear here with its method and date."
            action={
              allRows.length ? (
                <Button variant="secondary" size="sm" onClick={() => openPayment()}>
                  Record payment
                </Button>
              ) : undefined
            }
            className="py-12"
          />
        )}
      </section>

      <p className="text-[11px] leading-relaxed text-ink-400">
        KAAM records fees but does not process real payments in this version. Payment history can be
        corrected by deleting an entry.
      </p>

      <PaymentModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultStudentId={modalStudent?.id}
        defaultMonth={month}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => void handleDeletePayment()}
        loading={deleteLoading}
        title="Delete this payment?"
        confirmLabel="Delete payment"
        description={
          deleting
            ? `The ${formatINR(deleting.amount)} payment recorded on ${formatDate(deleting.paidOn)} will be removed. The student's pending balance will increase accordingly.`
            : ""
        }
      />
    </div>
  );
}
