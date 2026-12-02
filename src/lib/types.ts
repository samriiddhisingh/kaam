export type AppMode = "demo" | "supabase";

export type AttendanceStatus = "present" | "absent" | "late";

export type StudentStatus = "active" | "inactive";

export type PaymentMethod = "cash" | "upi" | "bank" | "other";

export type ActivityType = "student" | "payment" | "attendance" | "class" | "system";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  businessName: string;
}

export interface Student {
  id: string;
  fullName: string;
  classLevel: string;
  subject: string;
  parentName: string;
  contact: string;
  monthlyFee: number;
  enrollmentDate: string;
  status: StudentStatus;
  notes: string;
  createdAt: string;
}

export type NewStudent = Omit<Student, "id" | "createdAt">;

export interface ClassSession {
  id: string;
  title: string;
  subject: string;
  classLevel: string;
  /** 0 = Sunday ... 6 = Saturday */
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  studentIds: string[];
  createdAt: string;
}

export type NewClass = Omit<ClassSession, "id" | "createdAt">;

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classId: string | null;
  /** yyyy-MM-dd */
  date: string;
  status: AttendanceStatus;
  createdAt: string;
}

export interface AttendanceEntry {
  studentId: string;
  classId: string | null;
  date: string;
  status: AttendanceStatus;
}

export interface Payment {
  id: string;
  studentId: string;
  /** yyyy-MM */
  month: string;
  amount: number;
  method: PaymentMethod;
  /** yyyy-MM-dd */
  paidOn: string;
  note: string;
  createdAt: string;
}

export type NewPayment = Omit<Payment, "id" | "createdAt">;

export interface Activity {
  id: string;
  type: ActivityType;
  message: string;
  createdAt: string;
}

export interface AppData {
  students: Student[];
  classes: ClassSession[];
  attendance: AttendanceRecord[];
  payments: Payment[];
  activities: Activity[];
}

export const CLASS_LEVELS = [
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11",
  "Class 12",
];

export const SUBJECTS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Hindi",
  "Social Science",
  "Computer Science",
];

export const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "cash", label: "Cash" },
  { value: "upi", label: "UPI" },
  { value: "bank", label: "Bank transfer" },
  { value: "other", label: "Other" },
];

export const EMPTY_DATA: AppData = {
  students: [],
  classes: [],
  attendance: [],
  payments: [],
  activities: [],
};
