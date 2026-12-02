import { addDays, format, getDay, startOfWeek } from "date-fns";
import { CalendarDays, CalendarPlus, Clock, Pencil, Plus, Trash2, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { ClassFormModal } from "../components/ClassFormModal";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/ui/Button";
import { Avatar, EmptyState, SectionHeader } from "../components/ui/feedback";
import { ConfirmDialog } from "../components/ui/Modal";
import { useToast } from "../components/ui/Toast";
import { useData } from "../context/DataContext";
import type { ClassSession } from "../lib/types";
import {
  cn,
  DAY_NAMES,
  DAY_SHORT,
  formatTime,
  todayISO,
} from "../lib/utils";

export default function Schedule() {
  const { data, deleteClass } = useData();
  const toast = useToast();
  const now = new Date();
  const todayDay = getDay(now);

  const [view, setView] = useState<"week" | "day">("week");
  const [selectedDay, setSelectedDay] = useState(todayDay);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClassSession | null>(null);
  const [defaultDay, setDefaultDay] = useState(todayDay);
  const [deleting, setDeleting] = useState<ClassSession | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const weekDays = useMemo(() => {
    const start = startOfWeek(now, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, index) => {
      const date = addDays(start, index);
      return {
        date,
        dayOfWeek: getDay(date),
        isToday: format(date, "yyyy-MM-dd") === todayISO(),
      };
    });
    // The current day is enough to anchor this week's view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const classesFor = (day: number) =>
    data.classes
      .filter((classItem) => classItem.dayOfWeek === day)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const selectedDayClasses = classesFor(selectedDay);
  const selectedDate = weekDays.find((day) => day.dayOfWeek === selectedDay)?.date ?? now;
  const totalWeeklyStudents = new Set(
    data.classes.flatMap((classItem) => classItem.studentIds),
  ).size;

  function openAdd(day?: number) {
    setEditing(null);
    setDefaultDay(day ?? selectedDay);
    setModalOpen(true);
  }

  function openEdit(classItem: ClassSession) {
    setEditing(classItem);
    setModalOpen(true);
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await deleteClass(deleting.id);
      toast.success("Class deleted", `${deleting.title} was removed from your schedule.`);
      setDeleting(null);
    } catch (error) {
      toast.error(
        "Could not delete class",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Schedule"
        title="Your teaching week"
        description={`${data.classes.length} weekly ${
          data.classes.length === 1 ? "batch" : "batches"
        } · ${totalWeeklyStudents} students assigned`}
        action={
          <Button onClick={() => openAdd()}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add class
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1 rounded-xl border border-line bg-surface p-1 shadow-soft">
          {[
            { key: "week" as const, label: "Week" },
            { key: "day" as const, label: "Day" },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setView(item.key)}
              aria-pressed={view === item.key}
              className={cn(
                "rounded-lg px-3.5 py-1.5 text-[12px] font-medium transition-colors",
                view === item.key ? "bg-ink text-white" : "text-ink-500 hover:bg-linen",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        {view === "day" && (
          <p className="text-[12px] text-ink-400">{format(selectedDate, "EEEE, d MMMM")}</p>
        )}
      </div>

      {!data.classes.length ? (
        <div className="rounded-2xl border border-line bg-surface shadow-soft">
          <EmptyState
            icon={CalendarPlus}
            title="Build your weekly schedule"
            description="Add a batch, pick a day and time, then assign the students who attend."
            action={
              <Button onClick={() => openAdd()}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Schedule your first class
              </Button>
            }
          />
        </div>
      ) : view === "week" ? (
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[860px] grid-cols-7 gap-2">
            {weekDays.map((day) => {
              const dayClasses = classesFor(day.dayOfWeek);
              return (
                <div key={day.dayOfWeek} className="flex min-w-0 flex-col">
                  <div
                    className={cn(
                      "mb-2 rounded-xl px-2 py-2 text-center",
                      day.isToday ? "bg-ink text-white" : "bg-surface ring-1 ring-line",
                    )}
                  >
                    <p className="text-[10px] uppercase tracking-[0.06em] opacity-70">
                      {DAY_SHORT[day.dayOfWeek]}
                    </p>
                    <p className={cn("text-[15px] font-semibold", !day.isToday && "text-ink")}>
                      {format(day.date, "d")}
                    </p>
                  </div>
                  <div className="flex-1 space-y-2 rounded-xl border border-line bg-canvas/50 p-2">
                    {dayClasses.map((classItem) => (
                      <button
                        key={classItem.id}
                        type="button"
                        onClick={() => openEdit(classItem)}
                        className="w-full rounded-lg border border-line bg-surface p-2 text-left shadow-sm transition-colors hover:border-accent/40 hover:bg-accent-tint/40"
                      >
                        <p className="text-[9px] font-semibold text-accent-700">
                          {formatTime(classItem.startTime)}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium leading-snug text-ink">
                          {classItem.title}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-[9px] text-ink-400">
                          <Users className="h-2.5 w-2.5" aria-hidden="true" />
                          {classItem.studentIds.length}
                        </p>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => openAdd(day.dayOfWeek)}
                      className="flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-line py-1.5 text-[10px] text-ink-400 transition-colors hover:border-accent/40 hover:text-accent-700"
                      aria-label={`Add class on ${DAY_NAMES[day.dayOfWeek]}`}
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      Add
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          <div className="hide-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
            {weekDays.map((day) => {
              const count = classesFor(day.dayOfWeek).length;
              const active = selectedDay === day.dayOfWeek;
              return (
                <button
                  key={day.dayOfWeek}
                  type="button"
                  onClick={() => setSelectedDay(day.dayOfWeek)}
                  aria-pressed={active}
                  className={cn(
                    "flex min-w-[66px] flex-1 flex-col items-center rounded-xl border px-2 py-2 transition-colors",
                    active
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-surface text-ink-500 hover:bg-linen/60",
                  )}
                >
                  <span className="text-[10px] uppercase tracking-[0.06em] opacity-70">
                    {DAY_SHORT[day.dayOfWeek]}
                  </span>
                  <span className="text-[15px] font-semibold">{format(day.date, "d")}</span>
                  <span className={cn("mt-0.5 text-[9px]", active ? "text-white/60" : "text-ink-400")}>
                    {count} {count === 1 ? "class" : "classes"}
                  </span>
                </button>
              );
            })}
          </div>

          <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
              <SectionHeader
                title={DAY_NAMES[selectedDay]}
                description={`${selectedDayClasses.length} ${
                  selectedDayClasses.length === 1 ? "class" : "classes"
                } scheduled`}
              />
              <Button variant="secondary" size="sm" onClick={() => openAdd(selectedDay)}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add class
              </Button>
            </div>

            {selectedDayClasses.length ? (
              <ul className="divide-y divide-line">
                {selectedDayClasses.map((classItem) => {
                  const names = classItem.studentIds
                    .map((id) => data.students.find((student) => student.id === id)?.fullName)
                    .filter((name): name is string => Boolean(name));
                  return (
                    <li
                      key={classItem.id}
                      className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5"
                    >
                      <div className="flex w-full shrink-0 items-center gap-2 rounded-lg border border-line bg-canvas/60 px-3 py-2 sm:w-32 sm:flex-col sm:items-start sm:gap-0.5">
                        <span className="flex items-center gap-1 text-[12px] font-semibold text-ink">
                          <Clock className="h-3 w-3 text-accent-700 sm:hidden" aria-hidden="true" />
                          {formatTime(classItem.startTime)}
                        </span>
                        <span className="text-[10px] text-ink-400">
                          to {formatTime(classItem.endTime)}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-medium text-ink">{classItem.title}</p>
                        <p className="mt-0.5 text-[11px] text-ink-400">
                          {classItem.classLevel} · {classItem.subject} ·{" "}
                          {classItem.studentIds.length} students
                        </p>
                        {names.length > 0 && (
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            <div className="flex -space-x-1.5">
                              {names.slice(0, 4).map((name) => (
                                <Avatar
                                  key={name}
                                  name={name}
                                  size="sm"
                                  className="h-6 w-6 text-[9px] ring-2 ring-surface"
                                />
                              ))}
                            </div>
                            {names.length > 4 && (
                              <span className="text-[10px] text-ink-400">
                                +{names.length - 4} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 self-end sm:self-auto">
                        <button
                          type="button"
                          onClick={() => openEdit(classItem)}
                          className="rounded-lg border border-line p-2 text-ink-500 transition-colors hover:bg-linen/60 hover:text-ink"
                          aria-label={`Edit ${classItem.title}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(classItem)}
                          className="rounded-lg border border-line p-2 text-ink-400 transition-colors hover:bg-danger-light hover:text-danger"
                          aria-label={`Delete ${classItem.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState
                icon={CalendarDays}
                title="No classes on this day"
                description="Add a class to fill this slot, or switch to the week view to see everything."
                action={
                  <Button variant="secondary" size="sm" onClick={() => openAdd(selectedDay)}>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add class
                  </Button>
                }
                className="py-12"
              />
            )}
          </section>
        </>
      )}

      <p className="flex items-center gap-1.5 text-[11px] text-ink-400">
        <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Classes repeat weekly. Edits update the schedule for every future week.
      </p>

      <ClassFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        classItem={editing}
        defaultDay={defaultDay}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => void handleDelete()}
        loading={deleteLoading}
        title="Delete this class?"
        confirmLabel="Delete class"
        description={
          deleting
            ? `${deleting.title} will be removed from the weekly schedule. Past attendance records stay, but will no longer be linked to this class.`
            : ""
        }
      />
    </div>
  );
}
