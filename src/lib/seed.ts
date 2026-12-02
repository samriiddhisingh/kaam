import { format, getDay, subDays, subMonths } from "date-fns";
import type { AppData, AttendanceRecord, ClassSession, Payment, Student } from "./types";

const now = new Date();
const currentMonth = format(now, "yyyy-MM");
const lastMonth = format(subMonths(now, 1), "yyyy-MM");

const student: Student = {
  id: "stu-1",
  fullName: "Aarav Mehta",
  classLevel: "Class 10",
  subject: "Mathematics",
  parentName: "Nilesh Mehta",
  contact: "98200 11223",
  monthlyFee: 3500,
  enrollmentDate: format(subMonths(now, 3), "yyyy-MM-dd"),
  status: "active",
  notes: "Sample student. Strong in algebra, needs practice with coordinate geometry.",
  createdAt: subMonths(now, 3).toISOString(),
};

const sampleClass: ClassSession = {
  id: "cls-1",
  title: "Class 10 · Maths",
  subject: "Mathematics",
  classLevel: "Class 10",
  dayOfWeek: getDay(now),
  startTime: "17:00",
  endTime: "18:30",
  studentIds: [student.id],
  createdAt: subMonths(now, 3).toISOString(),
};

// A handful of recent sessions for the sample class, so charts and
// attendance history have something real to show without filling the app.
const attendance: AttendanceRecord[] = [];
for (let week = 0; week < 5; week += 1) {
  const date = subDays(now, week * 7);
  attendance.push({
    id: `att-${week}`,
    studentId: student.id,
    classId: sampleClass.id,
    date: format(date, "yyyy-MM-dd"),
    status: week === 3 ? "absent" : week === 1 ? "late" : "present",
    createdAt: date.toISOString(),
  });
}

const currentDay = Math.max(1, Math.min(now.getDate(), 9));

const payments: Payment[] = [
  {
    id: "pay-1",
    studentId: student.id,
    month: lastMonth,
    amount: student.monthlyFee,
    method: "upi",
    paidOn: `${lastMonth}-0${Math.min(5, 9)}`,
    note: "Monthly tuition fee",
    createdAt: new Date(`${lastMonth}-05T10:00:00`).toISOString(),
  },
  {
    id: "pay-0",
    studentId: student.id,
    month: currentMonth,
    amount: student.monthlyFee,
    method: "upi",
    paidOn: `${currentMonth}-0${currentDay}`,
    note: "Monthly tuition fee",
    createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
  },
];

const activities = [
  {
    id: "act-1",
    type: "payment" as const,
    message: `Collected ₹3,500 from ${student.fullName} for Mathematics`,
    createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "act-2",
    type: "attendance" as const,
    message: `Marked attendance for ${sampleClass.title}`,
    createdAt: new Date(now.getTime() - 20 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "act-3",
    type: "system" as const,
    message: "Sample workspace created with one student — add yours to get started",
    createdAt: subMonths(now, 3).toISOString(),
  },
];

export function seedData(): AppData {
  return {
    students: [student],
    classes: [sampleClass],
    attendance,
    payments,
    activities,
  };
}
