import { Check, Pencil, Plus, SearchX, Trash2, UserPlus, Users, X } from "lucide-react";
import { useMemo, useRef, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { StudentFormModal } from "../components/StudentFormModal";
import { Button, buttonStyles } from "../components/ui/Button";
import { Avatar, Badge, EmptyState } from "../components/ui/feedback";
import { SearchInput, Select } from "../components/ui/form";
import { ConfirmDialog } from "../components/ui/Modal";
import { useToast } from "../components/ui/Toast";
import { useData } from "../context/DataContext";
import { CLASS_LEVELS, type Student } from "../lib/types";
import { formatDate, formatINR, sortByName } from "../lib/utils";

type StatusFilter = "all" | "active" | "inactive";

const LONG_PRESS_MS = 450;

export default function Students() {
  const { data, deleteStudent } = useData();
  const toast = useToast();

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState<Student | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Multi-select: a long press (or mouse hold) on a student starts selection,
  // then tapping more students adds them to the selection.
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const pressTimer = useRef<number | null>(null);
  const selecting = selected.size > 0;

  const classOptions = useMemo(() => {
    const present = new Set(data.students.map((student) => student.classLevel));
    return CLASS_LEVELS.filter((level) => present.has(level));
  }, [data.students]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sortByName(
      data.students.filter((student) => {
        const matchesQuery =
          !query ||
          student.fullName.toLowerCase().includes(query) ||
          student.parentName.toLowerCase().includes(query) ||
          student.contact.replace(/\s/g, "").includes(query.replace(/\s/g, "")) ||
          student.subject.toLowerCase().includes(query);
        const matchesClass = classFilter === "all" || student.classLevel === classFilter;
        const matchesStatus = statusFilter === "all" || student.status === statusFilter;
        return matchesQuery && matchesClass && matchesStatus;
      }),
    );
  }, [data.students, search, classFilter, statusFilter]);

  const hasFilters = search.trim() !== "" || classFilter !== "all" || statusFilter !== "all";
  const allFilteredSelected =
    filtered.length > 0 && filtered.every((student) => selected.has(student.id));

  function clearFilters() {
    setSearch("");
    setClassFilter("all");
    setStatusFilter("all");
  }

  function openAdd() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(student: Student) {
    setEditing(student);
    setModalOpen(true);
  }

  function cancelPress() {
    if (pressTimer.current !== null) {
      window.clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  }

  function startPress(id: string) {
    cancelPress();
    pressTimer.current = window.setTimeout(() => {
      pressTimer.current = null;
      setSelected((current) => (current.size ? new Set(current).add(id) : new Set([id])));
    }, LONG_PRESS_MS);
  }

  function toggleSelected(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function clearSelection() {
    cancelPress();
    setSelected(new Set());
  }

  function toggleSelectAll() {
    setSelected((current) => {
      if (filtered.every((student) => current.has(student.id))) return new Set();
      return new Set(filtered.map((student) => student.id));
    });
  }

  function handleRowClick(id: string) {
    if (selecting) toggleSelected(id);
  }

  function handleLinkClick(event: MouseEvent, id: string) {
    if (!selecting) return;
    event.preventDefault();
    event.stopPropagation();
    toggleSelected(id);
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await deleteStudent(deleting.id);
      toast.success("Student removed", `${deleting.fullName} and their records were deleted.`);
      setDeleting(null);
    } catch (error) {
      toast.error(
        "Could not remove student",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setDeleteLoading(false);
    }
  }

  async function handleBulkDelete() {
    const ids = Array.from(selected);
    if (!ids.length) return;
    setBulkDeleting(true);
    let removed = 0;
    try {
      for (const id of ids) {
        await deleteStudent(id);
        removed += 1;
      }
      toast.success(
        removed === 1 ? "Student removed" : `${removed} students removed`,
        "Their attendance and fee records were deleted too.",
      );
      setBulkDeleteOpen(false);
      setSelected(new Set());
    } catch (error) {
      toast.error(
        "Could not remove every student",
        error instanceof Error ? error.message : "Please try again.",
      );
      setSelected(new Set(ids.slice(removed)));
    } finally {
      setBulkDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Students"
        title="Everyone you teach"
        description="Profiles, parent contacts, fees and attendance — kept together."
        action={
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add student
          </Button>
        }
      />

      <div className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface p-3 shadow-soft sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          label="Search students"
          placeholder="Search name, parent or phone"
          className="flex-1"
        />
        <div className="flex gap-2.5">
          <div className="flex-1 sm:w-[150px]">
            <label htmlFor="class-filter" className="sr-only">
              Filter by class
            </label>
            <Select
              id="class-filter"
              value={classFilter}
              onChange={(event) => setClassFilter(event.target.value)}
            >
              <option value="all">All classes</option>
              {classOptions.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex-1 sm:w-[140px]">
            <label htmlFor="status-filter" className="sr-only">
              Filter by status
            </label>
            <Select
              id="status-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </div>
        </div>
      </div>

      {selecting ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-accent/30 bg-accent-light px-3.5 py-2.5">
          <p className="text-[12px] font-medium text-accent-700">
            {selected.size} selected
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleSelectAll}
              className="rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-ink-600 transition-colors hover:bg-surface/70 hover:text-ink"
            >
              {allFilteredSelected ? "Deselect all" : "Select all"}
            </button>
            <button
              type="button"
              onClick={clearSelection}
              className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-ink-600 transition-colors hover:bg-surface/70 hover:text-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Cancel
            </button>
            <Button size="sm" variant="danger" onClick={() => setBulkDeleteOpen(true)}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <p className="text-[12px] text-ink-500">
            {filtered.length} {filtered.length === 1 ? "student" : "students"}
            {hasFilters && <span className="text-ink-400"> · filtered</span>}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-[12px] font-medium text-accent-700 underline-offset-4 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {!data.students.length ? (
        <div className="rounded-2xl border border-line bg-surface shadow-soft">
          <EmptyState
            icon={UserPlus}
            title="Add your first student"
            description="Once a student is in, you can track attendance, fees and their class schedule."
            action={
              <Button onClick={openAdd}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add student
              </Button>
            }
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface shadow-soft">
          <EmptyState
            icon={SearchX}
            title="No students match these filters"
            description="Try a different name, class or status."
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-line bg-surface shadow-soft md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-canvas/60">
                  {["Student", "Class & subject", "Parent & contact", "Monthly fee", "Status", "Actions"].map(
                    (heading) => (
                      <th
                        key={heading}
                        scope="col"
                        className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400"
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((student) => {
                  const isSelected = selected.has(student.id);
                  return (
                    <tr
                      key={student.id}
                      onClick={() => handleRowClick(student.id)}
                      onPointerDown={() => startPress(student.id)}
                      onPointerUp={cancelPress}
                      onPointerLeave={cancelPress}
                      onPointerCancel={cancelPress}
                      className={`group transition-colors ${
                        isSelected ? "bg-accent-light/60" : "hover:bg-canvas/50"
                      } ${selecting ? "cursor-pointer" : ""}`}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {selecting && (
                            <span
                              aria-hidden="true"
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                isSelected
                                  ? "border-accent bg-accent text-white"
                                  : "border-ink-300 bg-surface"
                              }`}
                            >
                              {isSelected && <Check className="h-3 w-3" />}
                            </span>
                          )}
                          <Link
                            to={`/app/students/${student.id}`}
                            onClick={(event) => handleLinkClick(event, student.id)}
                            className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:ring-offset-0"
                            tabIndex={selecting ? -1 : undefined}
                          >
                            <Avatar name={student.fullName} size="sm" />
                            <span className="min-w-0">
                              <span className="block truncate text-[13px] font-medium text-ink group-hover:text-accent-700">
                                {student.fullName}
                              </span>
                              <span className="block text-[11px] text-ink-400">
                                Joined {formatDate(student.enrollmentDate)}
                              </span>
                            </span>
                          </Link>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-[12px] font-medium text-ink">{student.classLevel}</p>
                        <p className="text-[11px] text-ink-400">{student.subject}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-[12px] text-ink-600">{student.parentName}</p>
                        <p className="text-[11px] text-ink-400">{student.contact}</p>
                      </td>
                      <td className="px-5 py-3.5 text-[12px] font-medium text-ink">
                        {formatINR(student.monthlyFee)}
                        <span className="ml-1 text-[10px] font-normal text-ink-400">/mo</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={student.status === "active" ? "green" : "neutral"}>
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              student.status === "active" ? "bg-accent" : "bg-ink-300"
                            }`}
                            aria-hidden="true"
                          />
                          {student.status === "active" ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          {selecting ? (
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                toggleSelected(student.id);
                              }}
                              className="rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-accent-700 hover:bg-surface"
                            >
                              {isSelected ? "Deselect" : "Select"}
                            </button>
                          ) : (
                            <>
                              <Link
                                to={`/app/students/${student.id}`}
                                className="rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-ink-500 transition-colors hover:bg-linen hover:text-ink"
                              >
                                View
                              </Link>
                              <button
                                type="button"
                                onClick={() => openEdit(student)}
                                className="rounded-lg p-1.5 text-ink-400 transition-colors hover:bg-linen hover:text-ink"
                                aria-label={`Edit ${student.fullName}`}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleting(student)}
                                className="rounded-lg p-1.5 text-ink-400 transition-colors hover:bg-danger-light hover:text-danger"
                                aria-label={`Delete ${student.fullName}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <ul className="space-y-2.5 md:hidden">
            {filtered.map((student) => {
              const isSelected = selected.has(student.id);
              return (
                <li
                  key={student.id}
                  onClick={() => handleRowClick(student.id)}
                  onPointerDown={() => startPress(student.id)}
                  onPointerUp={cancelPress}
                  onPointerLeave={cancelPress}
                  onPointerCancel={cancelPress}
                  className={`rounded-2xl border bg-surface p-4 shadow-soft transition-colors ${
                    isSelected ? "border-accent/50 bg-accent-light/40" : "border-line"
                  } ${selecting ? "cursor-pointer" : ""}`}
                >
                  <div className="flex items-start gap-3">
                    {selecting && (
                      <span
                        aria-hidden="true"
                        className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? "border-accent bg-accent text-white"
                            : "border-ink-300 bg-surface"
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3" />}
                      </span>
                    )}
                    <Avatar name={student.fullName} size="md" />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/app/students/${student.id}`}
                        onClick={(event) => handleLinkClick(event, student.id)}
                        className="block truncate text-[14px] font-semibold text-ink"
                        tabIndex={selecting ? -1 : undefined}
                      >
                        {student.fullName}
                      </Link>
                      <p className="text-[11px] text-ink-400">
                        {student.classLevel} · {student.subject}
                      </p>
                    </div>
                    <Badge tone={student.status === "active" ? "green" : "neutral"}>
                      {student.status === "active" ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
                    <div>
                      <dt className="text-[10px] uppercase tracking-[0.06em] text-ink-400">Fee</dt>
                      <dd className="font-medium text-ink">{formatINR(student.monthlyFee)}/mo</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase tracking-[0.06em] text-ink-400">Parent</dt>
                      <dd className="truncate text-ink-600">{student.parentName}</dd>
                    </div>
                  </dl>
                  {selecting ? (
                    <p className="mt-3 border-t border-line pt-3 text-[11px] font-medium text-accent-700">
                      {isSelected ? "Selected — tap to remove" : "Tap to select"}
                    </p>
                  ) : (
                    <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                      <Link
                        to={`/app/students/${student.id}`}
                        className={buttonStyles({ variant: "secondary", size: "sm", className: "flex-1" })}
                      >
                        View profile
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEdit(student)}
                        className="rounded-lg border border-line p-2 text-ink-500 hover:bg-linen"
                        aria-label={`Edit ${student.fullName}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(student)}
                        className="rounded-lg border border-line p-2 text-ink-500 hover:bg-danger-light hover:text-danger"
                        aria-label={`Delete ${student.fullName}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[11px] text-ink-400">
        <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Long-press a student (or click and hold) to select several at once. Deleting a student also
        removes their attendance and payment records.
      </div>

      <StudentFormModal open={modalOpen} onClose={() => setModalOpen(false)} student={editing} />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => void handleDelete()}
        loading={deleteLoading}
        title="Delete this student?"
        confirmLabel="Delete student"
        description={
          deleting
            ? `${deleting.fullName} will be removed from your workspace, along with their attendance history and fee records. This cannot be undone.`
            : ""
        }
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onClose={() => setBulkDeleteOpen(false)}
        onConfirm={() => void handleBulkDelete()}
        loading={bulkDeleting}
        title={`Delete ${selected.size} ${selected.size === 1 ? "student" : "students"}?`}
        confirmLabel={selected.size === 1 ? "Delete student" : `Delete ${selected.size} students`}
        description="The selected students will be removed from your workspace, along with their attendance history and fee records. This cannot be undone."
      />
    </div>
  );
}
