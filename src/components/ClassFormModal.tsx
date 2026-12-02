import { Check } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useData } from "../context/DataContext";
import {
  CLASS_LEVELS,
  SUBJECTS,
  type ClassSession,
  type NewClass,
} from "../lib/types";
import { cn, DAY_NAMES, sortByName } from "../lib/utils";
import { Button } from "./ui/Button";
import { Field, Input, Select } from "./ui/form";
import { Modal } from "./ui/Modal";
import { useToast } from "./ui/Toast";

interface Props {
  open: boolean;
  onClose: () => void;
  classItem?: ClassSession | null;
  defaultDay?: number;
}

export function ClassFormModal({ open, onClose, classItem, defaultDay }: Props) {
  const { data, createClass, updateClass } = useData();
  const toast = useToast();
  const activeStudents = useMemo(
    () => sortByName(data.students.filter((student) => student.status === "active")),
    [data.students],
  );

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Mathematics");
  const [classLevel, setClassLevel] = useState("Class 10");
  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [startTime, setStartTime] = useState("17:00");
  const [endTime, setEndTime] = useState("18:30");
  const [studentIds, setStudentIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setFormError("");
    if (classItem) {
      setTitle(classItem.title);
      setSubject(classItem.subject);
      setClassLevel(classItem.classLevel);
      setDayOfWeek(classItem.dayOfWeek);
      setStartTime(classItem.startTime);
      setEndTime(classItem.endTime);
      setStudentIds(classItem.studentIds);
    } else {
      setTitle("");
      setSubject("Mathematics");
      setClassLevel("Class 10");
      setDayOfWeek(defaultDay ?? 1);
      setStartTime("17:00");
      setEndTime("18:30");
      setStudentIds([]);
    }
  }, [open, classItem, defaultDay]);

  function toggleStudent(id: string) {
    setStudentIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
    setErrors((current) => ({ ...current, students: "" }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (title.trim().length < 3) nextErrors.title = "Give the class a clear name.";
    if (startTime >= endTime) nextErrors.endTime = "End time must be after the start time.";
    if (!studentIds.length) nextErrors.students = "Assign at least one student.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload: NewClass = {
      title: title.trim(),
      subject,
      classLevel,
      dayOfWeek,
      startTime,
      endTime,
      studentIds,
    };

    setSubmitting(true);
    setFormError("");
    try {
      if (classItem) {
        await updateClass(classItem.id, payload);
        toast.success("Class updated", `${payload.title} · ${DAY_NAMES[dayOfWeek]}`);
      } else {
        await createClass(payload);
        toast.success("Class scheduled", `${payload.title} · ${DAY_NAMES[dayOfWeek]}`);
      }
      onClose();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not save the class.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={classItem ? "Edit class" : "Schedule a class"}
      description="Classes repeat weekly on the day you choose."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="class-form" loading={submitting}>
            {classItem ? "Save changes" : "Schedule class"}
          </Button>
        </>
      }
    >
      <form id="class-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && (
          <p className="rounded-lg bg-danger-light px-3 py-2 text-[12px] text-danger" role="alert">
            {formError}
          </p>
        )}

        <Field
          label="Class name"
          htmlFor="class-title"
          error={errors.title}
          hint="e.g. Class 10 · Maths (Batch A)"
          required
        >
          <Input
            id="class-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            invalid={Boolean(errors.title)}
            placeholder="Class 10 · Maths (Batch A)"
            autoFocus
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Class / grade" htmlFor="class-level">
            <Select
              id="class-level"
              value={classLevel}
              onChange={(event) => setClassLevel(event.target.value)}
            >
              {CLASS_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Subject" htmlFor="class-subject">
            <Select
              id="class-subject"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
            >
              {SUBJECTS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Day" htmlFor="class-day">
            <Select
              id="class-day"
              value={dayOfWeek}
              onChange={(event) => setDayOfWeek(Number(event.target.value))}
            >
              {DAY_NAMES.map((day, index) => (
                <option key={day} value={index}>
                  {day}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Starts" htmlFor="class-start">
              <Input
                id="class-start"
                type="time"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
              />
            </Field>
            <Field label="Ends" htmlFor="class-end" error={errors.endTime}>
              <Input
                id="class-end"
                type="time"
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                invalid={Boolean(errors.endTime)}
              />
            </Field>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <p className="field-label mb-0">
              Assigned students
              <span className="ml-1.5 font-normal text-ink-400">({studentIds.length} selected)</span>
            </p>
            <button
              type="button"
              onClick={() =>
                setStudentIds(
                  studentIds.length === activeStudents.length
                    ? []
                    : activeStudents.map((student) => student.id),
                )
              }
              className="text-[11px] font-medium text-accent-700 underline-offset-4 hover:underline"
            >
              {studentIds.length === activeStudents.length ? "Clear all" : "Select all"}
            </button>
          </div>
          {errors.students && <p className="mt-1 text-xs text-danger">{errors.students}</p>}
          <div className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-line">
            {activeStudents.length ? (
              <ul className="divide-y divide-line">
                {activeStudents.map((student) => {
                  const selected = studentIds.includes(student.id);
                  return (
                    <li key={student.id}>
                      <label className="flex cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors hover:bg-canvas/60">
                        <span
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                            selected
                              ? "border-accent bg-accent text-white"
                              : "border-ink-300 bg-surface",
                          )}
                        >
                          {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                        </span>
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={selected}
                          onChange={() => toggleStudent(student.id)}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[12px] font-medium text-ink">
                            {student.fullName}
                          </span>
                          <span className="block text-[10px] text-ink-400">
                            {student.classLevel} · {student.subject}
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-3 py-6 text-center text-[12px] text-ink-400">
                Add active students first, then assign them to a class.
              </p>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}
