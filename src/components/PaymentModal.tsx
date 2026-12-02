import { AlertCircle } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useData } from "../context/DataContext";
import { PAYMENT_METHODS, type PaymentMethod } from "../lib/types";
import { formatINR, monthKey, monthLabel, todayISO } from "../lib/utils";
import { Button } from "./ui/Button";
import { Field, Input, Select, Textarea } from "./ui/form";
import { Modal } from "./ui/Modal";
import { useToast } from "./ui/Toast";

interface Props {
  open: boolean;
  onClose: () => void;
  defaultStudentId?: string;
  defaultMonth?: string;
  onSaved?: () => void;
}

export function PaymentModal({ open, onClose, defaultStudentId, defaultMonth, onSaved }: Props) {
  const { data, createPayment } = useData();
  const toast = useToast();
  const activeStudents = data.students.filter((student) => student.status === "active");

  const [studentId, setStudentId] = useState(defaultStudentId ?? "");
  const [amount, setAmount] = useState("");
  const [month, setMonth] = useState(defaultMonth ?? monthKey());
  const [method, setMethod] = useState<PaymentMethod>("upi");
  const [paidOn, setPaidOn] = useState(todayISO());
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setFormError("");
    setStudentId(defaultStudentId ?? "");
    setMonth(defaultMonth ?? monthKey());
    setMethod("upi");
    setPaidOn(todayISO());
    setNote("");
    setAmount("");
  }, [open, defaultStudentId, defaultMonth]);

  const student = activeStudents.find((item) => item.id === studentId);
  const paidForMonth = data.payments
    .filter((payment) => payment.studentId === studentId && payment.month === month)
    .reduce((sum, payment) => sum + payment.amount, 0);
  const due = student ? Math.max(student.monthlyFee - paidForMonth, 0) : 0;

  useEffect(() => {
    if (open && amount === "" && due > 0) setAmount(String(due));
    // Only prefill once per opened student/month; manual edits are preserved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, studentId, month]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!student) nextErrors.student = "Choose a student.";
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) nextErrors.amount = "Enter an amount above ₹0.";
    if (!month) nextErrors.month = "Choose the fee month.";
    if (!paidOn) nextErrors.paidOn = "Choose the payment date.";
    else if (paidOn > todayISO()) nextErrors.paidOn = "Payment date cannot be in the future.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    setFormError("");
    try {
      await createPayment({
        studentId,
        month,
        amount: Math.round(numeric),
        method,
        paidOn,
        note: note.trim(),
      });
      toast.success(
        "Payment recorded",
        `${formatINR(Math.round(numeric))} from ${student?.fullName} for ${monthLabel(month)}.`,
      );
      onSaved?.();
      onClose();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not record the payment.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Record a payment"
      description="This records a fee payment in KAAM. No money is moved — mark the method you received."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="payment-form" loading={submitting}>
            Save payment
          </Button>
        </>
      }
    >
      <form id="payment-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && (
          <p className="rounded-lg bg-danger-light px-3 py-2 text-[12px] text-danger" role="alert">
            {formError}
          </p>
        )}

        <Field label="Student" htmlFor="payment-student" error={errors.student} required>
          <Select
            id="payment-student"
            value={studentId}
            onChange={(event) => {
              setStudentId(event.target.value);
              setAmount("");
              setErrors((current) => ({ ...current, student: "" }));
            }}
            invalid={Boolean(errors.student)}
          >
            <option value="">Choose a student</option>
            {activeStudents.map((item) => (
              <option key={item.id} value={item.id}>
                {item.fullName} · {item.classLevel}
              </option>
            ))}
          </Select>
        </Field>

        {student && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-canvas/50 px-3.5 py-2.5 text-[11px] text-ink-500">
            <span>
              {monthLabel(month)}: {formatINR(paidForMonth)} paid of {formatINR(student.monthlyFee)}
            </span>
            <span className={due > 0 ? "font-medium text-warn" : "font-medium text-accent-700"}>
              {due > 0 ? `${formatINR(due)} pending` : "Fully paid"}
            </span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Amount (₹)" htmlFor="payment-amount" error={errors.amount} required>
            <Input
              id="payment-amount"
              type="number"
              min={1}
              step={50}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              invalid={Boolean(errors.amount)}
              placeholder={due > 0 ? String(due) : "3500"}
            />
            {due > 0 && (
              <button
                type="button"
                onClick={() => setAmount(String(due))}
                className="mt-1.5 text-[11px] font-medium text-accent-700 underline-offset-4 hover:underline"
              >
                Use pending amount ({formatINR(due)})
              </button>
            )}
          </Field>
          <Field label="Fee month" htmlFor="payment-month" error={errors.month} required>
            <Input
              id="payment-month"
              type="month"
              max={monthKey()}
              value={month}
              onChange={(event) => setMonth(event.target.value)}
              invalid={Boolean(errors.month)}
            />
          </Field>
          <Field label="Payment method" htmlFor="payment-method">
            <Select
              id="payment-method"
              value={method}
              onChange={(event) => setMethod(event.target.value as PaymentMethod)}
            >
              {PAYMENT_METHODS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Paid on" htmlFor="payment-date" error={errors.paidOn} required>
            <Input
              id="payment-date"
              type="date"
              max={todayISO()}
              value={paidOn}
              onChange={(event) => setPaidOn(event.target.value)}
              invalid={Boolean(errors.paidOn)}
            />
          </Field>
        </div>

        <Field label="Note" htmlFor="payment-note" hint="Optional — receipt number, part payment, etc.">
          <Textarea
            id="payment-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="e.g. UPI ref 8821, part payment"
            className="min-h-[70px]"
          />
        </Field>

        <p className="flex items-start gap-1.5 text-[11px] text-ink-400">
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Payments are records only. KAAM does not process real transactions in this version.
        </p>
      </form>
    </Modal>
  );
}
