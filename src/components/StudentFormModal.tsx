import { useEffect, useState, type FormEvent } from "react";
import { useData } from "../context/DataContext";
import { CLASS_LEVELS, SUBJECTS, type NewStudent, type Student } from "../lib/types";
import { formatDate, todayISO } from "../lib/utils";
import { Button } from "./ui/Button";
import { Field, Input, Select, Textarea } from "./ui/form";
import { Modal } from "./ui/Modal";
import { useToast } from "./ui/Toast";

interface Props {
  open: boolean;
  onClose: () => void;
  student?: Student | null;
  onSaved?: (student: Student) => void;
}

type FormState = {
  fullName: string;
  classLevel: string;
  subject: string;
  parentName: string;
  contact: string;
  monthlyFee: string;
  enrollmentDate: string;
  status: "active" | "inactive";
  notes: string;
};

const emptyForm: FormState = {
  fullName: "",
  classLevel: "Class 10",
  subject: "Mathematics",
  parentName: "",
  contact: "",
  monthlyFee: "3000",
  enrollmentDate: todayISO(),
  status: "active",
  notes: "",
};

export function StudentFormModal({ open, onClose, student, onSaved }: Props) {
  const { createStudent, updateStudent } = useData();
  const toast = useToast();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setFormError("");
    setForm(
      student
        ? {
            fullName: student.fullName,
            classLevel: student.classLevel,
            subject: student.subject,
            parentName: student.parentName,
            contact: student.contact,
            monthlyFee: String(student.monthlyFee),
            enrollmentDate: student.enrollmentDate || todayISO(),
            status: student.status,
            notes: student.notes,
          }
        : emptyForm,
    );
  }, [open, student]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Partial<Record<keyof FormState, string>> = {};
    if (form.fullName.trim().length < 2) nextErrors.fullName = "Enter the student's full name.";
    if (!form.parentName.trim()) nextErrors.parentName = "Enter a parent or guardian name.";
    const digits = form.contact.replace(/\D/g, "");
    if (digits.length < 10) nextErrors.contact = "Enter a valid 10-digit contact number.";
    const fee = Number(form.monthlyFee);
    if (!Number.isFinite(fee) || fee < 0) nextErrors.monthlyFee = "Enter a valid monthly fee.";
    if (!form.enrollmentDate) nextErrors.enrollmentDate = "Choose an enrollment date.";
    else if (form.enrollmentDate > todayISO())
      nextErrors.enrollmentDate = "Enrollment date cannot be in the future.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload: NewStudent = {
      fullName: form.fullName.trim(),
      classLevel: form.classLevel,
      subject: form.subject,
      parentName: form.parentName.trim(),
      contact: form.contact.trim(),
      monthlyFee: Math.round(fee),
      enrollmentDate: form.enrollmentDate,
      status: form.status,
      notes: form.notes.trim(),
    };

    setSubmitting(true);
    setFormError("");
    try {
      const saved = student
        ? await updateStudent(student.id, payload)
        : await createStudent(payload);
      toast.success(
        student ? "Student updated" : "Student added",
        `${saved.fullName} · ${saved.classLevel}`,
      );
      onSaved?.(saved);
      onClose();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not save the student.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={student ? "Edit student" : "Add a student"}
      description={
        student
          ? `Last updated ${formatDate(student.enrollmentDate)} enrollment date. Changes save instantly.`
          : "Only the name is public — everything stays inside your workspace."
      }
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="student-form" loading={submitting}>
            {student ? "Save changes" : "Add student"}
          </Button>
        </>
      }
    >
      <form id="student-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && (
          <p className="rounded-lg bg-danger-light px-3 py-2 text-[12px] text-danger" role="alert">
            {formError}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="student-name" error={errors.fullName} required>
            <Input
              id="student-name"
              value={form.fullName}
              onChange={(event) => update("fullName", event.target.value)}
              placeholder="e.g. Aarav Mehta"
              invalid={Boolean(errors.fullName)}
              autoFocus
            />
          </Field>
          <Field label="Status" htmlFor="student-status">
            <Select
              id="student-status"
              value={form.status}
              onChange={(event) => update("status", event.target.value as "active" | "inactive")}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </Field>
          <Field label="Class / grade" htmlFor="student-class" required>
            <Select
              id="student-class"
              value={form.classLevel}
              onChange={(event) => update("classLevel", event.target.value)}
            >
              {CLASS_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Subject" htmlFor="student-subject" required>
            <Select
              id="student-subject"
              value={form.subject}
              onChange={(event) => update("subject", event.target.value)}
            >
              {SUBJECTS.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Parent / guardian" htmlFor="student-parent" error={errors.parentName} required>
            <Input
              id="student-parent"
              value={form.parentName}
              onChange={(event) => update("parentName", event.target.value)}
              placeholder="e.g. Nilesh Mehta"
              invalid={Boolean(errors.parentName)}
            />
          </Field>
          <Field label="Contact number" htmlFor="student-contact" error={errors.contact} required>
            <Input
              id="student-contact"
              type="tel"
              inputMode="tel"
              value={form.contact}
              onChange={(event) => update("contact", event.target.value)}
              placeholder="98200 11223"
              invalid={Boolean(errors.contact)}
            />
          </Field>
          <Field label="Monthly fee (₹)" htmlFor="student-fee" error={errors.monthlyFee} required>
            <Input
              id="student-fee"
              type="number"
              inputMode="numeric"
              min={0}
              step={50}
              value={form.monthlyFee}
              onChange={(event) => update("monthlyFee", event.target.value)}
              invalid={Boolean(errors.monthlyFee)}
            />
          </Field>
          <Field
            label="Enrollment date"
            htmlFor="student-enrollment"
            error={errors.enrollmentDate}
            required
          >
            <Input
              id="student-enrollment"
              type="date"
              max={todayISO()}
              value={form.enrollmentDate}
              onChange={(event) => update("enrollmentDate", event.target.value)}
              invalid={Boolean(errors.enrollmentDate)}
            />
          </Field>
        </div>

        <Field label="Notes" htmlFor="student-notes" hint="Optional — learning goals, parent preferences, anything useful.">
          <Textarea
            id="student-notes"
            value={form.notes}
            onChange={(event) => update("notes", event.target.value)}
            placeholder="e.g. Needs extra practice with coordinate geometry before boards."
          />
        </Field>
      </form>
    </Modal>
  );
}
