import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Logo } from "../components/Logo";
import { Button } from "../components/ui/Button";
import { createBackend, type Backend } from "../lib/backend";
import {
  EMPTY_DATA,
  type ActivityType,
  type AppData,
  type AttendanceEntry,
  type AttendanceRecord,
  type ClassSession,
  type NewClass,
  type NewPayment,
  type NewStudent,
  type Payment,
  type Student,
} from "../lib/types";
import { DAY_NAMES, formatDate, formatINR, formatTime, monthLabel } from "../lib/utils";
import { useAuth } from "./AuthContext";

interface DataContextValue {
  data: AppData;
  reload: () => Promise<void>;
  createStudent: (input: NewStudent) => Promise<Student>;
  updateStudent: (id: string, patch: Partial<NewStudent>) => Promise<Student>;
  deleteStudent: (id: string) => Promise<void>;
  saveAttendance: (entries: AttendanceEntry[]) => Promise<AttendanceRecord[]>;
  createPayment: (input: NewPayment) => Promise<Payment>;
  deletePayment: (id: string) => Promise<void>;
  createClass: (input: NewClass) => Promise<ClassSession>;
  updateClass: (id: string, patch: Partial<NewClass>) => Promise<ClassSession>;
  deleteClass: (id: string) => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used inside DataProvider.");
  return context;
}

function WorkspaceLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas">
      <Logo />
      <div className="h-1 w-32 overflow-hidden rounded-full bg-linen">
        <div className="h-full w-1/2 animate-[shimmer_1.6s_infinite] rounded-full bg-accent" />
      </div>
      <p className="text-[13px] text-ink-500">Preparing your workspace…</p>
    </div>
  );
}

export function DataProvider({ children }: { children: ReactNode }) {
  const { user, mode } = useAuth();
  const [data, setData] = useState<AppData>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const backend = useMemo<Backend | null>(
    () => (user ? createBackend(mode, user.id) : null),
    [mode, user],
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    if (!backend) {
      setData(EMPTY_DATA);
      setLoading(false);
      return;
    }

    backend
      .load()
      .then((nextData) => {
        if (!active) return;
        setData(nextData);
        setLoading(false);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(loadError instanceof Error ? loadError.message : "Could not load your workspace.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [backend, reloadToken]);

  const reload = useCallback(async () => {
    setReloadToken((token) => token + 1);
  }, []);

  const recordActivity = useCallback(
    async (type: ActivityType, message: string) => {
      if (!backend) return;
      try {
        const activity = await backend.logActivity(type, message);
        setData((current) => ({
          ...current,
          activities: [activity, ...current.activities].slice(0, 60),
        }));
      } catch {
        // Activity history is non-critical; the main mutation has already succeeded.
      }
    },
    [backend],
  );

  const requireBackend = () => {
    if (!backend) throw new Error("Your session has expired. Please log in again.");
    return backend;
  };

  const value = useMemo<DataContextValue>(() => {
    return {
      data,
      reload,

      async createStudent(input) {
        const student = await requireBackend().createStudent(input);
        setData((current) => ({ ...current, students: [student, ...current.students] }));
        void recordActivity(
          "student",
          `Added ${student.fullName} to ${student.classLevel} · ${student.subject}`,
        );
        return student;
      },

      async updateStudent(id, patch) {
        const student = await requireBackend().updateStudent(id, patch);
        setData((current) => ({
          ...current,
          students: current.students.map((item) => (item.id === id ? student : item)),
        }));
        void recordActivity("student", `Updated ${student.fullName}'s profile`);
        return student;
      },

      async deleteStudent(id) {
        const student = data.students.find((item) => item.id === id);
        await requireBackend().deleteStudent(id);
        setData((current) => ({
          ...current,
          students: current.students.filter((item) => item.id !== id),
          attendance: current.attendance.filter((record) => record.studentId !== id),
          payments: current.payments.filter((payment) => payment.studentId !== id),
          classes: current.classes.map((classItem) => ({
            ...classItem,
            studentIds: classItem.studentIds.filter((studentId) => studentId !== id),
          })),
        }));
        if (student) {
          void recordActivity("student", `Removed ${student.fullName} from the workspace`);
        }
      },

      async saveAttendance(entries) {
        const saved = await requireBackend().saveAttendance(entries);
        setData((current) => {
          const keys = new Set(saved.map((record) => `${record.studentId}::${record.date}`));
          return {
            ...current,
            attendance: [
              ...saved,
              ...current.attendance.filter(
                (record) => !keys.has(`${record.studentId}::${record.date}`),
              ),
            ],
          };
        });
        if (saved.length) {
          void recordActivity(
            "attendance",
            `Marked attendance for ${saved.length} ${saved.length === 1 ? "student" : "students"} on ${formatDate(saved[0].date)}`,
          );
        }
        return saved;
      },

      async createPayment(input) {
        const payment = await requireBackend().createPayment(input);
        setData((current) => ({ ...current, payments: [payment, ...current.payments] }));
        const student = data.students.find((item) => item.id === input.studentId);
        void recordActivity(
          "payment",
          `Collected ${formatINR(payment.amount)} from ${student?.fullName ?? "a student"} for ${monthLabel(payment.month)}`,
        );
        return payment;
      },

      async deletePayment(id) {
        const payment = data.payments.find((item) => item.id === id);
        await requireBackend().deletePayment(id);
        setData((current) => ({
          ...current,
          payments: current.payments.filter((item) => item.id !== id),
        }));
        const student = data.students.find((item) => item.id === payment?.studentId);
        if (payment) {
          void recordActivity(
            "payment",
            `Removed a ${formatINR(payment.amount)} payment entry for ${student?.fullName ?? "a student"}`,
          );
        }
      },

      async createClass(input) {
        const classItem = await requireBackend().createClass(input);
        setData((current) => ({ ...current, classes: [...current.classes, classItem] }));
        void recordActivity(
          "class",
          `Scheduled ${classItem.title} on ${DAY_NAMES[classItem.dayOfWeek]} at ${formatTime(classItem.startTime)}`,
        );
        return classItem;
      },

      async updateClass(id, patch) {
        const classItem = await requireBackend().updateClass(id, patch);
        setData((current) => ({
          ...current,
          classes: current.classes.map((item) => (item.id === id ? classItem : item)),
        }));
        void recordActivity(
          "class",
          `Updated ${classItem.title} — ${DAY_NAMES[classItem.dayOfWeek]} at ${formatTime(classItem.startTime)}`,
        );
        return classItem;
      },

      async deleteClass(id) {
        const classItem = data.classes.find((item) => item.id === id);
        await requireBackend().deleteClass(id);
        setData((current) => ({
          ...current,
          classes: current.classes.filter((item) => item.id !== id),
          attendance: current.attendance.map((record) =>
            record.classId === id ? { ...record, classId: null } : record,
          ),
        }));
        if (classItem) {
          void recordActivity("class", `Deleted ${classItem.title} from the schedule`);
        }
      },
    };
  }, [data, recordActivity, reload]);

  if (loading) return <WorkspaceLoader />;

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas px-6 text-center">
        <Logo />
        <div>
          <h1 className="text-lg font-semibold text-ink">We couldn't load your workspace</h1>
          <p className="mt-1 max-w-md text-sm text-ink-500">{error}</p>
        </div>
        <Button onClick={() => void reload()}>Try again</Button>
      </div>
    );
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
