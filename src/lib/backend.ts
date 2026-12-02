import { supabase } from "./supabase";
import { seedData } from "./seed";
import { uid } from "./utils";
import type {
  Activity,
  ActivityType,
  AppData,
  AppMode,
  AttendanceEntry,
  AttendanceRecord,
  ClassSession,
  NewClass,
  NewPayment,
  NewStudent,
  Payment,
  Student,
} from "./types";

export interface Backend {
  mode: AppMode;
  load(): Promise<AppData>;
  createStudent(input: NewStudent): Promise<Student>;
  updateStudent(id: string, patch: Partial<NewStudent>): Promise<Student>;
  deleteStudent(id: string): Promise<void>;
  saveAttendance(entries: AttendanceEntry[]): Promise<AttendanceRecord[]>;
  createPayment(input: NewPayment): Promise<Payment>;
  deletePayment(id: string): Promise<void>;
  createClass(input: NewClass): Promise<ClassSession>;
  updateClass(id: string, patch: Partial<NewClass>): Promise<ClassSession>;
  deleteClass(id: string): Promise<void>;
  logActivity(type: ActivityType, message: string): Promise<Activity>;
}

/* ------------------------------------------------------------------ */
/* Local demo backend — persists to this browser, no server required.  */
/* ------------------------------------------------------------------ */

const SAMPLE_ID = /^(stu|cls|att|pay|act)-\d+$/;

// Earlier sample workspaces shipped a dozen students. Drop those sample
// records (keeping anything the tutor added) and top up with the single
// sample student, once per browser.
function withoutSampleRecords(data: AppData): AppData {
  const students = data.students.filter((student) => !SAMPLE_ID.test(student.id));
  const studentIds = new Set(students.map((student) => student.id));
  return {
    students,
    classes: data.classes
      .filter((classItem) => !SAMPLE_ID.test(classItem.id))
      .map((classItem) => ({
        ...classItem,
        studentIds: classItem.studentIds.filter((id) => studentIds.has(id)),
      })),
    attendance: data.attendance.filter(
      (record) => !SAMPLE_ID.test(record.id) && studentIds.has(record.studentId),
    ),
    payments: data.payments.filter(
      (payment) => !SAMPLE_ID.test(payment.id) && studentIds.has(payment.studentId),
    ),
    activities: data.activities.filter((activity) => !SAMPLE_ID.test(activity.id)),
  };
}

export function createLocalBackend(userId: string): Backend {
  const storageKey = `kaam.data.v1.${userId}`;
  const seedStampKey = `kaam.seed.v2.${userId}`;
  let cache: AppData;
  cache = load();

  function load(): AppData {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as AppData;
        if (parsed && Array.isArray(parsed.students)) {
          if (localStorage.getItem(seedStampKey)) return parsed;
          const existing = withoutSampleRecords(parsed);
          const seed = seedData();
          const merged: AppData = {
            students: [...existing.students, ...seed.students],
            classes: [...existing.classes, ...seed.classes],
            attendance: [...existing.attendance, ...seed.attendance],
            payments: [...existing.payments, ...seed.payments],
            activities: [...existing.activities, ...seed.activities].slice(0, 60),
          };
          persist(merged);
          try {
            localStorage.setItem(seedStampKey, "1");
          } catch {
            // Storage may be unavailable; the trimmed workspace still loads.
          }
          return merged;
        }
      }
    } catch {
      // Corrupt or unavailable storage: fall back to a fresh sample workspace.
    }
    const seeded = seedData();
    persist(seeded);
    try {
      localStorage.setItem(seedStampKey, "1");
    } catch {
      // Storage may be unavailable; the sample workspace still loads.
    }
    return seeded;
  }

  function persist(next: AppData) {
    cache = next;
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Storage can be full or blocked; the in-memory workspace still works.
    }
  }

  return {
    mode: "demo",

    async load() {
      return cache;
    },

    async createStudent(input) {
      const student: Student = {
        ...input,
        id: uid(),
        createdAt: new Date().toISOString(),
      };
      persist({ ...cache, students: [student, ...cache.students] });
      return student;
    },

    async updateStudent(id, patch) {
      const existing = cache.students.find((student) => student.id === id);
      if (!existing) throw new Error("Student not found.");
      const updated = { ...existing, ...patch };
      persist({
        ...cache,
        students: cache.students.map((student) => (student.id === id ? updated : student)),
      });
      return updated;
    },

    async deleteStudent(id) {
      persist({
        ...cache,
        students: cache.students.filter((student) => student.id !== id),
        attendance: cache.attendance.filter((record) => record.studentId !== id),
        payments: cache.payments.filter((payment) => payment.studentId !== id),
        classes: cache.classes.map((classItem) => ({
          ...classItem,
          studentIds: classItem.studentIds.filter((studentId) => studentId !== id),
        })),
      });
    },

    async saveAttendance(entries) {
      const saved: AttendanceRecord[] = entries.map((entry) => {
        const existing = cache.attendance.find(
          (record) => record.studentId === entry.studentId && record.date === entry.date,
        );
        return {
          id: existing?.id ?? uid(),
          studentId: entry.studentId,
          classId: entry.classId,
          date: entry.date,
          status: entry.status,
          createdAt: existing?.createdAt ?? new Date().toISOString(),
        };
      });

      const keyOf = (record: { studentId: string; date: string }) => `${record.studentId}::${record.date}`;
      const savedKeys = new Set(saved.map(keyOf));
      persist({
        ...cache,
        attendance: [
          ...saved,
          ...cache.attendance.filter((record) => !savedKeys.has(keyOf(record))),
        ],
      });
      return saved;
    },

    async createPayment(input) {
      const payment: Payment = {
        ...input,
        id: uid(),
        createdAt: new Date().toISOString(),
      };
      persist({ ...cache, payments: [payment, ...cache.payments] });
      return payment;
    },

    async deletePayment(id) {
      persist({ ...cache, payments: cache.payments.filter((payment) => payment.id !== id) });
    },

    async createClass(input) {
      const classItem: ClassSession = {
        ...input,
        id: uid(),
        createdAt: new Date().toISOString(),
      };
      persist({ ...cache, classes: [...cache.classes, classItem] });
      return classItem;
    },

    async updateClass(id, patch) {
      const existing = cache.classes.find((classItem) => classItem.id === id);
      if (!existing) throw new Error("Class not found.");
      const updated = { ...existing, ...patch };
      persist({
        ...cache,
        classes: cache.classes.map((classItem) => (classItem.id === id ? updated : classItem)),
      });
      return updated;
    },

    async deleteClass(id) {
      persist({
        ...cache,
        classes: cache.classes.filter((classItem) => classItem.id !== id),
        attendance: cache.attendance.map((record) =>
          record.classId === id ? { ...record, classId: null } : record,
        ),
      });
    },

    async logActivity(type, message) {
      const activity: Activity = {
        id: uid(),
        type,
        message,
        createdAt: new Date().toISOString(),
      };
      persist({ ...cache, activities: [activity, ...cache.activities].slice(0, 60) });
      return activity;
    },
  };
}

/* ------------------------------------------------------------------ */
/* Supabase backend — every query is scoped by user_id and protected   */
/* by Row Level Security in supabase/schema.sql.                       */
/* ------------------------------------------------------------------ */

type Row = Record<string, any>;

function requireClient() {
  if (!supabase) throw new Error("Supabase is not configured.");
  return supabase;
}

// Supabase infers row types from the generated schema; this project types rows
// locally, so the helper deliberately erases that generic.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function unwrap(result: { data: any; error: { message: string } | null }): any {
  if (result.error) throw new Error(result.error.message);
  if (result.data === null) throw new Error("The database returned an empty response.");
  return result.data;
}

const mapStudent = (row: Row): Student => ({
  id: row.id,
  fullName: row.full_name,
  classLevel: row.class_level,
  subject: row.subject ?? "",
  parentName: row.parent_name ?? "",
  contact: row.contact ?? "",
  monthlyFee: Number(row.monthly_fee ?? 0),
  enrollmentDate: row.enrollment_date ?? "",
  status: row.status === "inactive" ? "inactive" : "active",
  notes: row.notes ?? "",
  createdAt: row.created_at,
});

const mapClass = (row: Row): ClassSession => ({
  id: row.id,
  title: row.title,
  subject: row.subject ?? "",
  classLevel: row.class_level ?? "",
  dayOfWeek: Number(row.day_of_week ?? 0),
  startTime: (row.start_time ?? "17:00").slice(0, 5),
  endTime: (row.end_time ?? "18:00").slice(0, 5),
  studentIds: Array.isArray(row.class_students)
    ? row.class_students.map((link: Row) => link.student_id)
    : [],
  createdAt: row.created_at,
});

const mapAttendance = (row: Row): AttendanceRecord => ({
  id: row.id,
  studentId: row.student_id,
  classId: row.class_id ?? null,
  date: row.date,
  status: row.status,
  createdAt: row.created_at,
});

const mapPayment = (row: Row): Payment => ({
  id: row.id,
  studentId: row.student_id,
  month: row.month,
  amount: Number(row.amount ?? 0),
  method: row.method ?? "cash",
  paidOn: row.paid_on,
  note: row.note ?? "",
  createdAt: row.created_at,
});

export function createSupabaseBackend(userId: string): Backend {
  const client = requireClient();

  const studentPayload = (input: Partial<NewStudent>) => {
    const payload: Row = {};
    if (input.fullName !== undefined) payload.full_name = input.fullName;
    if (input.classLevel !== undefined) payload.class_level = input.classLevel;
    if (input.subject !== undefined) payload.subject = input.subject;
    if (input.parentName !== undefined) payload.parent_name = input.parentName;
    if (input.contact !== undefined) payload.contact = input.contact;
    if (input.monthlyFee !== undefined) payload.monthly_fee = input.monthlyFee;
    if (input.enrollmentDate !== undefined) payload.enrollment_date = input.enrollmentDate;
    if (input.status !== undefined) payload.status = input.status;
    if (input.notes !== undefined) payload.notes = input.notes;
    return payload;
  };

  async function syncClassStudents(classId: string, studentIds: string[]) {
    const { error: deleteError } = await client
      .from("class_students")
      .delete()
      .eq("class_id", classId);
    if (deleteError) throw new Error(deleteError.message);
    if (!studentIds.length) return;
    const { error } = await client.from("class_students").insert(
      studentIds.map((studentId) => ({
        class_id: classId,
        student_id: studentId,
        user_id: userId,
      })),
    );
    if (error) throw new Error(error.message);
  }

  return {
    mode: "supabase",

    async load() {
      const [students, classes, attendance, payments, activities] = await Promise.all([
        client.from("students").select("*").order("created_at", { ascending: true }),
        client.from("classes").select("*, class_students(student_id)").order("start_time", {
          ascending: true,
        }),
        client.from("attendance").select("*").order("date", { ascending: false }),
        client.from("payments").select("*").order("paid_on", { ascending: false }),
        client.from("activities").select("*").order("created_at", { ascending: false }).limit(60),
      ]);

      return {
        students: unwrap(students).map(mapStudent),
        classes: unwrap(classes).map(mapClass),
        attendance: unwrap(attendance).map(mapAttendance),
        payments: unwrap(payments).map(mapPayment),
        activities: unwrap(activities).map(
          (row: Row): Activity => ({
            id: row.id,
            type: row.type,
            message: row.message,
            createdAt: row.created_at,
          }),
        ),
      };
    },

    async createStudent(input) {
      const inserted = unwrap(
        await client
          .from("students")
          .insert({ ...studentPayload(input), user_id: userId })
          .select()
          .single(),
      );
      return mapStudent(inserted);
    },

    async updateStudent(id, patch) {
      const updated = unwrap(
        await client
          .from("students")
          .update(studentPayload(patch))
          .eq("id", id)
          .eq("user_id", userId)
          .select()
          .single(),
      );
      return mapStudent(updated);
    },

    async deleteStudent(id) {
      const { error } = await client.from("students").delete().eq("id", id).eq("user_id", userId);
      if (error) throw new Error(error.message);
    },

    async saveAttendance(entries) {
      if (!entries.length) return [];
      const { error } = await client.from("attendance").upsert(
        entries.map((entry) => ({
          user_id: userId,
          student_id: entry.studentId,
          class_id: entry.classId,
          date: entry.date,
          status: entry.status,
        })),
        { onConflict: "student_id,date" },
      );
      if (error) throw new Error(error.message);

      const studentIds = Array.from(new Set(entries.map((entry) => entry.studentId)));
      const saved = unwrap(
        await client
          .from("attendance")
          .select("*")
          .eq("date", entries[0].date)
          .in("student_id", studentIds),
      );
      return saved.map(mapAttendance);
    },

    async createPayment(input) {
      const inserted = unwrap(
        await client
          .from("payments")
          .insert({
            user_id: userId,
            student_id: input.studentId,
            month: input.month,
            amount: input.amount,
            method: input.method,
            paid_on: input.paidOn,
            note: input.note,
          })
          .select()
          .single(),
      );
      return mapPayment(inserted);
    },

    async deletePayment(id) {
      const { error } = await client.from("payments").delete().eq("id", id).eq("user_id", userId);
      if (error) throw new Error(error.message);
    },

    async createClass(input) {
      const inserted = unwrap(
        await client
          .from("classes")
          .insert({
            user_id: userId,
            title: input.title,
            subject: input.subject,
            class_level: input.classLevel,
            day_of_week: input.dayOfWeek,
            start_time: input.startTime,
            end_time: input.endTime,
          })
          .select()
          .single(),
      );
      await syncClassStudents(inserted.id, input.studentIds);
      return { ...mapClass(inserted), studentIds: input.studentIds };
    },

    async updateClass(id, patch) {
      const payload: Row = {};
      if (patch.title !== undefined) payload.title = patch.title;
      if (patch.subject !== undefined) payload.subject = patch.subject;
      if (patch.classLevel !== undefined) payload.class_level = patch.classLevel;
      if (patch.dayOfWeek !== undefined) payload.day_of_week = patch.dayOfWeek;
      if (patch.startTime !== undefined) payload.start_time = patch.startTime;
      if (patch.endTime !== undefined) payload.end_time = patch.endTime;

      const updated = unwrap(
        await client
          .from("classes")
          .update(payload)
          .eq("id", id)
          .eq("user_id", userId)
          .select()
          .single(),
      );
      if (patch.studentIds) await syncClassStudents(id, patch.studentIds);
      return {
        ...mapClass(updated),
        studentIds: patch.studentIds ?? [],
      };
    },

    async deleteClass(id) {
      const { error } = await client.from("classes").delete().eq("id", id).eq("user_id", userId);
      if (error) throw new Error(error.message);
    },

    async logActivity(type, message) {
      const inserted = unwrap(
        await client
          .from("activities")
          .insert({ user_id: userId, type, message })
          .select()
          .single(),
      );
      return {
        id: inserted.id,
        type: inserted.type,
        message: inserted.message,
        createdAt: inserted.created_at,
      };
    },
  };
}

export function createBackend(mode: AppMode, userId: string): Backend {
  return mode === "supabase" ? createSupabaseBackend(userId) : createLocalBackend(userId);
}
