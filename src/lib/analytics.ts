import {
  endOfMonth,
  format,
  getDay,
  parseISO,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
} from "date-fns";
import type { AppData, AttendanceRecord, ClassSession, Student } from "./types";
import { formatINR, formatTime, monthKey, monthLabel } from "./utils";

export interface FeeRow {
  student: Student;
  expected: number;
  paid: number;
  due: number;
  paymentsCount: number;
}

export function activeStudents(data: AppData) {
  return data.students.filter((student) => student.status === "active");
}

export function todaysClasses(data: AppData, date: Date = new Date()): ClassSession[] {
  return data.classes
    .filter((classItem) => classItem.dayOfWeek === getDay(date))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
}

export function attendanceInRange(
  data: AppData,
  fromDate: Date,
  toDate: Date,
): AttendanceRecord[] {
  const from = format(fromDate, "yyyy-MM-dd");
  const to = format(toDate, "yyyy-MM-dd");
  return data.attendance.filter((record) => record.date >= from && record.date <= to);
}

export function attendanceRate(records: AttendanceRecord[]) {
  if (!records.length) return 0;
  const attended = records.filter((record) => record.status !== "absent").length;
  return Math.round((attended / records.length) * 100);
}

export function feeRows(data: AppData, month: string, search = ""): FeeRow[] {
  const query = search.trim().toLowerCase();
  return activeStudents(data)
    .filter((student) => (query ? student.fullName.toLowerCase().includes(query) : true))
    .map((student) => {
      const payments = data.payments.filter(
        (payment) => payment.studentId === student.id && payment.month === month,
      );
      const paid = payments.reduce((sum, payment) => sum + payment.amount, 0);
      return {
        student,
        expected: student.monthlyFee,
        paid,
        due: Math.max(student.monthlyFee - paid, 0),
        paymentsCount: payments.length,
      };
    })
    .sort((a, b) => b.due - a.due || a.student.fullName.localeCompare(b.student.fullName));
}

export function collectionStats(data: AppData, month: string) {
  const rows = feeRows(data, month);
  const expected = rows.reduce((sum, row) => sum + row.expected, 0);
  const collected = data.payments
    .filter((payment) => payment.month === month)
    .reduce((sum, payment) => sum + payment.amount, 0);
  const pending = Math.max(expected - collected, 0);
  return {
    expected,
    collected,
    pending,
    rate: expected ? Math.round((collected / expected) * 100) : 0,
    pendingStudents: rows.filter((row) => row.due > 0),
  };
}

export function monthlySeries(data: AppData, monthsBack = 6) {
  const now = new Date();
  return Array.from({ length: monthsBack }, (_, index) => {
    const monthDate = subMonths(startOfMonth(now), monthsBack - 1 - index);
    const key = monthKey(monthDate);
    const collected = data.payments
      .filter((payment) => payment.month === key)
      .reduce((sum, payment) => sum + payment.amount, 0);
    const expected = feeRows(data, key).reduce((sum, row) => sum + row.expected, 0);
    return {
      key,
      label: format(monthDate, "MMM"),
      collected,
      expected,
    };
  });
}

export function weeklyAttendance(data: AppData, days = 7) {
  const now = new Date();
  return Array.from({ length: days }, (_, index) => {
    const date = subDays(now, days - 1 - index);
    const iso = format(date, "yyyy-MM-dd");
    const records = data.attendance.filter((record) => record.date === iso);
    return {
      date: iso,
      label: format(date, "EEE"),
      present: records.filter((record) => record.status === "present").length,
      late: records.filter((record) => record.status === "late").length,
      absent: records.filter((record) => record.status === "absent").length,
      total: records.length,
    };
  });
}

export function studentAttendance(data: AppData, studentId: string, days = 30) {
  const from = format(subDays(new Date(), days), "yyyy-MM-dd");
  const records = data.attendance
    .filter((record) => record.studentId === studentId && record.date >= from)
    .sort((a, b) => b.date.localeCompare(a.date));
  const present = records.filter((record) => record.status === "present").length;
  const absent = records.filter((record) => record.status === "absent").length;
  const late = records.filter((record) => record.status === "late").length;
  return { records, present, absent, late, rate: attendanceRate(records) };
}

export function totalPaidForStudent(data: AppData, studentId: string) {
  return data.payments
    .filter((payment) => payment.studentId === studentId)
    .reduce((sum, payment) => sum + payment.amount, 0);
}

export function studentsWithAbsences(data: AppData, days = 30) {
  const from = format(subDays(new Date(), days), "yyyy-MM-dd");
  const map = new Map<string, number>();
  data.attendance.forEach((record) => {
    if (record.date < from || record.status !== "absent") return;
    map.set(record.studentId, (map.get(record.studentId) ?? 0) + 1);
  });
  return Array.from(map.entries())
    .map(([studentId, count]) => ({
      student: data.students.find((item) => item.id === studentId),
      count,
    }))
    .filter(
      (entry): entry is { student: Student; count: number } =>
        Boolean(entry.student) && entry.student!.status === "active",
    )
    .sort((a, b) => b.count - a.count);
}

export interface Insight {
  id: string;
  title: string;
  body: string;
  tone: "positive" | "neutral" | "warning";
}

export function buildInsights(data: AppData): Insight[] {
  const now = new Date();
  const current = monthKey(now);
  const previous = monthKey(subMonths(now, 1));
  const currentStats = collectionStats(data, current);
  const previousStats = collectionStats(data, previous);
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const week = attendanceInRange(data, weekStart, now);
  const weekRate = attendanceRate(week);
  const lastWeekStart = startOfWeek(subDays(weekStart, 7), { weekStartsOn: 1 });
  const lastWeekRate = attendanceRate(
    attendanceInRange(data, lastWeekStart, subDays(weekStart, 1)),
  );
  const missed = studentsWithAbsences(data, 30).filter((entry) => entry.count >= 3);
  const today = todaysClasses(data);

  const insights: Insight[] = [];

  if (currentStats.pendingStudents.length) {
    insights.push({
      id: "fees",
      title: "Fees follow-up",
      body: `${currentStats.pendingStudents.length} ${
        currentStats.pendingStudents.length === 1 ? "student has" : "students have"
      } pending fees of ${formatINR(currentStats.pending)} for ${monthLabel(current)}. A gentle reminder today usually recovers most of it.`,
      tone: "warning",
    });
  } else {
    insights.push({
      id: "fees",
      title: "Fees on track",
      body: `All active students are fully paid for ${monthLabel(current)}. Collection stands at ${formatINR(currentStats.collected)}.`,
      tone: "positive",
    });
  }

  const delta =
    previousStats.collected > 0
      ? Math.round(((currentStats.collected - previousStats.collected) / previousStats.collected) * 100)
      : 0;
  insights.push({
    id: "collection",
    title: "Collection trend",
    body:
      previousStats.collected > 0
        ? `You have collected ${formatINR(currentStats.collected)} this month — ${
            delta >= 0 ? "up" : "down"
          } ${Math.abs(delta)}% vs ${monthLabel(previous)}.`
        : `You have collected ${formatINR(currentStats.collected)} this month.`,
    tone: delta >= 0 ? "positive" : "neutral",
  });

  if (week.length) {
    insights.push({
      id: "attendance",
      title: "Attendance this week",
      body: `Attendance is at ${weekRate}% this week across ${week.length} marked sessions${
        lastWeekRate
          ? `, ${weekRate >= lastWeekRate ? "up" : "down"} from ${lastWeekRate}% last week`
          : ""
      }.${weekRate < 80 ? " Two students may need a follow-up call." : " Keep it up."}`,
      tone: weekRate < 80 ? "warning" : "positive",
    });
  } else {
    insights.push({
      id: "attendance",
      title: "Attendance this week",
      body: "No attendance has been marked yet this week. Marking today's classes keeps your reports accurate.",
      tone: "neutral",
    });
  }

  if (missed.length) {
    insights.push({
      id: "missed",
      title: "Students to check in with",
      body: `${missed
        .slice(0, 3)
        .map((entry) => entry.student.fullName)
        .join(", ")} ${missed.length === 1 ? "has" : "have"} missed 3 or more classes in the last 30 days.`,
      tone: "warning",
    });
  }

  if (today.length) {
    insights.push({
      id: "schedule",
      title: "Today's plan",
            body: `${today.length} ${today.length === 1 ? "class" : "classes"} scheduled today, starting at ${formatTime(today[0].startTime)}. ${today.length > 1 ? "Back-to-back batches — keep notes handy." : "You have a calm day ahead."}` ,
      tone: "neutral",
    });
  }

  return insights.slice(0, 4);
}

export function monthOptions(count = 6) {
  const now = new Date();
  return Array.from({ length: count }, (_, index) => {
    const date = subMonths(now, index);
    return { value: monthKey(date), label: monthLabel(monthKey(date)) };
  });
}

export function monthBounds(month: string) {
  const start = startOfMonth(parseISO(`${month}-01`));
  return { start, end: endOfMonth(start) };
}
