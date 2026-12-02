import { Pencil, Plus, SearchX, Trash2, UserPlus, Users } from "lucide-react";
import { useMemo, useState } from "react";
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
                {filtered.map((student) => (
                  <tr key={student.id} className="group transition-colors hover:bg-canvas/50">
                    <td className="px-5 py-3.5">
                      <Link
                        to={`/app/students/${student.id}`}
                        className="flex items-center gap-3 rounded-lg focus-visible:ring-offset-0"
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
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-2.5 md:hidden">
            {filtered.map((student) => (
              <li key={student.id} className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
                <div className="flex items-start gap-3">
                  <Avatar name={student.fullName} size="md" />
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/app/students/${student.id}`}
                      className="block truncate text-[14px] font-semibold text-ink"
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
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[11px] text-ink-400">
        <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Each student belongs only to your workspace. Deleting a student also removes their
        attendance and payment records.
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
    </div>
  );
}
