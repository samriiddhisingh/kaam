import { addDays, format, getDay, subDays, subMonths } from "date-fns";
import type { AppData, AttendanceRecord, ClassSession, Payment, Student } from "./types";

const now = new Date();
const currentMonth = format(now, "yyyy-MM");
const lastMonth = format(subMonths(now, 1), "yyyy-MM");
const twoMonthsAgo = format(subMonths(now, 2), "yyyy-MM");

const students: Student[] = [
  {
    id: "stu-1",
    fullName: "Aarav Mehta",
    classLevel: "Class 10",
    subject: "Mathematics",
    parentName: "Nilesh Mehta",
    contact: "98200 11223",
    monthlyFee: 3500,
    enrollmentDate: "2025-06-12",
    status: "active",
    notes: "Strong in algebra. Needs practice with coordinate geometry before board exams.",
    createdAt: subMonths(now, 8).toISOString(),
  },
  {
    id: "stu-2",
    fullName: "Ananya Iyer",
    classLevel: "Class 10",
    subject: "Mathematics",
    parentName: "Lakshmi Iyer",
    contact: "99870 44120",
    monthlyFee: 3500,
    enrollmentDate: "2025-07-01",
    status: "active",
    notes: "Very consistent. Prefers extra worksheets on weekends.",
    createdAt: subMonths(now, 7).toISOString(),
  },
  {
    id: "stu-3",
    fullName: "Rohan Verma",
    classLevel: "Class 9",
    subject: "Science",
    parentName: "Alok Verma",
    contact: "90045 77881",
    monthlyFee: 3000,
    enrollmentDate: "2025-04-18",
    status: "active",
    notes: "Improving steadily in physics numericals.",
    createdAt: subMonths(now, 9).toISOString(),
  },
  {
    id: "stu-4",
    fullName: "Sara Khan",
    classLevel: "Class 9",
    subject: "English",
    parentName: "Imran Khan",
    contact: "98111 20934",
    monthlyFee: 2800,
    enrollmentDate: "2025-08-05",
    status: "active",
    notes: "Working on writing skills and comprehension speed.",
    createdAt: subMonths(now, 6).toISOString(),
  },
  {
    id: "stu-5",
    fullName: "Kabir Nair",
    classLevel: "Class 12",
    subject: "Physics",
    parentName: "Suresh Nair",
    contact: "97390 55210",
    monthlyFee: 4500,
    enrollmentDate: "2025-03-20",
    status: "active",
    notes: "JEE aspirant. Focus on modern physics and previous-year papers.",
    createdAt: subMonths(now, 10).toISOString(),
  },
  {
    id: "stu-6",
    fullName: "Diya Patel",
    classLevel: "Class 8",
    subject: "Mathematics",
    parentName: "Hardik Patel",
    contact: "98980 33441",
    monthlyFee: 2500,
    enrollmentDate: "2025-09-10",
    status: "active",
    notes: "Enjoys puzzles. Building confidence with fractions.",
    createdAt: subMonths(now, 5).toISOString(),
  },
  {
    id: "stu-7",
    fullName: "Arjun Rao",
    classLevel: "Class 12",
    subject: "Chemistry",
    parentName: "Shalini Rao",
    contact: "99001 87654",
    monthlyFee: 4200,
    enrollmentDate: "2025-05-22",
    status: "active",
    notes: "Organic chemistry is strong; revise physical chemistry formulas.",
    createdAt: subMonths(now, 8).toISOString(),
  },
  {
    id: "stu-8",
    fullName: "Ishita Bose",
    classLevel: "Class 11",
    subject: "English",
    parentName: "Anirban Bose",
    contact: "98301 11229",
    monthlyFee: 3000,
    enrollmentDate: "2025-11-02",
    status: "active",
    notes: "New joiner. Focusing on grammar basics.",
    createdAt: subMonths(now, 3).toISOString(),
  },
  {
    id: "stu-9",
    fullName: "Vivaan Shah",
    classLevel: "Class 8",
    subject: "Science",
    parentName: "Rakesh Shah",
    contact: "98670 90876",
    monthlyFee: 2600,
    enrollmentDate: "2025-02-14",
    status: "inactive",
    notes: "Paused in October — family relocated temporarily. May rejoin next term.",
    createdAt: subMonths(now, 11).toISOString(),
  },
  {
    id: "stu-10",
    fullName: "Meera Joshi",
    classLevel: "Class 11",
    subject: "Mathematics",
    parentName: "Sudhir Joshi",
    contact: "98220 45671",
    monthlyFee: 3800,
    enrollmentDate: "2025-07-19",
    status: "active",
    notes: "Strong calculus student. Preparing for state-level olympiad.",
    createdAt: subMonths(now, 7).toISOString(),
  },
  {
    id: "stu-11",
    fullName: "Zoya Ahmed",
    classLevel: "Class 10",
    subject: "English",
    parentName: "Farah Ahmed",
    contact: "99670 20118",
    monthlyFee: 3000,
    enrollmentDate: "2025-10-06",
    status: "active",
    notes: "Great communicator. Needs help with timed writing.",
    createdAt: subMonths(now, 4).toISOString(),
  },
  {
    id: "stu-12",
    fullName: "Aryan Gupta",
    classLevel: "Class 12",
    subject: "Mathematics",
    parentName: "Vijay Gupta",
    contact: "98109 66772",
    monthlyFee: 4800,
    enrollmentDate: "2025-03-02",
    status: "active",
    notes: "Board exam preparation. Revising integration weekly.",
    createdAt: subMonths(now, 10).toISOString(),
  },
  {
    id: "stu-13",
    fullName: "Nisha Reddy",
    classLevel: "Class 9",
    subject: "Mathematics",
    parentName: "Prakash Reddy",
    contact: "97400 25109",
    monthlyFee: 3000,
    enrollmentDate: "2025-08-26",
    status: "active",
    notes: "Needs regular revision of mensuration.",
    createdAt: subMonths(now, 6).toISOString(),
  },
  {
    id: "stu-14",
    fullName: "Advait Kulkarni",
    classLevel: "Class 11",
    subject: "Physics",
    parentName: "Mangesh Kulkarni",
    contact: "98905 77112",
    monthlyFee: 4000,
    enrollmentDate: "2025-09-30",
    status: "active",
    notes: "Curious learner. Likes practical demonstrations.",
    createdAt: subMonths(now, 5).toISOString(),
  },
];

const todayDay = getDay(now);
const dayFromToday = (offset: number) => (todayDay + offset) % 7;

const classes: ClassSession[] = [
  {
    id: "cls-1",
    title: "Class 10 · Maths (Batch A)",
    subject: "Mathematics",
    classLevel: "Class 10",
    dayOfWeek: dayFromToday(0),
    startTime: "17:00",
    endTime: "18:30",
    studentIds: ["stu-1", "stu-2", "stu-11"],
    createdAt: subMonths(now, 5).toISOString(),
  },
  {
    id: "cls-2",
    title: "Class 12 · Physics",
    subject: "Physics",
    classLevel: "Class 12",
    dayOfWeek: dayFromToday(0),
    startTime: "18:45",
    endTime: "20:15",
    studentIds: ["stu-5", "stu-14"],
    createdAt: subMonths(now, 5).toISOString(),
  },
  {
    id: "cls-3",
    title: "Class 9 · Science",
    subject: "Science",
    classLevel: "Class 9",
    dayOfWeek: dayFromToday(1),
    startTime: "16:00",
    endTime: "17:30",
    studentIds: ["stu-3", "stu-4"],
    createdAt: subMonths(now, 4).toISOString(),
  },
  {
    id: "cls-4",
    title: "Class 8 · Maths",
    subject: "Mathematics",
    classLevel: "Class 8",
    dayOfWeek: dayFromToday(2),
    startTime: "15:00",
    endTime: "16:15",
    studentIds: ["stu-6"],
    createdAt: subMonths(now, 3).toISOString(),
  },
  {
    id: "cls-5",
    title: "Class 12 · Chemistry",
    subject: "Chemistry",
    classLevel: "Class 12",
    dayOfWeek: dayFromToday(3),
    startTime: "10:00",
    endTime: "11:30",
    studentIds: ["stu-7", "stu-12"],
    createdAt: subMonths(now, 4).toISOString(),
  },
  {
    id: "cls-6",
    title: "Class 11 · English",
    subject: "English",
    classLevel: "Class 11",
    dayOfWeek: dayFromToday(4),
    startTime: "11:00",
    endTime: "12:30",
    studentIds: ["stu-8", "stu-10"],
    createdAt: subMonths(now, 2).toISOString(),
  },
  {
    id: "cls-7",
    title: "Class 11 · Maths",
    subject: "Mathematics",
    classLevel: "Class 11",
    dayOfWeek: dayFromToday(1),
    startTime: "18:00",
    endTime: "19:30",
    studentIds: ["stu-10", "stu-14"],
    createdAt: subMonths(now, 2).toISOString(),
  },
  {
    id: "cls-8",
    title: "Class 9 · Maths",
    subject: "Mathematics",
    classLevel: "Class 9",
    dayOfWeek: dayFromToday(5),
    startTime: "16:30",
    endTime: "18:00",
    studentIds: ["stu-13", "stu-3"],
    createdAt: subMonths(now, 1).toISOString(),
  },
  {
    id: "cls-9",
    title: "Class 10 · English",
    subject: "English",
    classLevel: "Class 10",
    dayOfWeek: dayFromToday(6),
    startTime: "17:00",
    endTime: "18:00",
    studentIds: ["stu-11", "stu-2"],
    createdAt: subMonths(now, 1).toISOString(),
  },
];

function classForStudentOn(studentId: string, date: Date) {
  return classes.find(
    (item) => item.dayOfWeek === getDay(date) && item.studentIds.includes(studentId),
  );
}

const attendance: AttendanceRecord[] = [];
let attendanceIndex = 0;
const activeStudents = students.filter((student) => student.status === "active");

for (let offset = 0; offset < 32; offset += 1) {
  const date = subDays(now, offset);
  const isoDate = format(date, "yyyy-MM-dd");
  activeStudents.forEach((student, studentIndex) => {
    const session = classForStudentOn(student.id, date);
    if (!session) return;
    // Deterministic pattern that gives realistic, varied attendance.
    const bucket = (offset + studentIndex * 3) % 11;
    const status = bucket === 0 ? "absent" : bucket === 5 ? "late" : "present";
    attendance.push({
      id: `att-${attendanceIndex++}`,
      studentId: student.id,
      classId: session.id,
      date: isoDate,
      status,
      createdAt: addDays(date, 0).toISOString(),
    });
  });
}

const payments: Payment[] = [];
let paymentIndex = 0;

function addPayment(
  student: Student,
  month: string,
  amount: number,
  method: Payment["method"],
  day: number,
  note = "",
) {
  payments.push({
    id: `pay-${paymentIndex++}`,
    studentId: student.id,
    month,
    amount,
    method,
    paidOn: `${month}-${String(day).padStart(2, "0")}`,
    note,
    createdAt: new Date(`${month}-${String(day).padStart(2, "0")}T10:00:00`).toISOString(),
  });
}

activeStudents.forEach((student, index) => {
  const method: Payment["method"] = index % 3 === 0 ? "upi" : index % 3 === 1 ? "cash" : "bank";
  addPayment(student, twoMonthsAgo, student.monthlyFee, method, 4 + (index % 4));
  addPayment(student, lastMonth, student.monthlyFee, method, 3 + (index % 5));
});

const paidThisMonth = new Set(["stu-1", "stu-2", "stu-4", "stu-5", "stu-7", "stu-8", "stu-10", "stu-14"]);
const partialThisMonth = new Set(["stu-11"]);

activeStudents.forEach((student, index) => {
  const method: Payment["method"] = index % 3 === 0 ? "upi" : index % 3 === 1 ? "cash" : "bank";
  const currentDay = Math.max(1, Math.min(now.getDate(), 9));
  if (paidThisMonth.has(student.id)) {
    addPayment(
      student,
      currentMonth,
      student.monthlyFee,
      method,
      Math.max(1, currentDay - (index % 2)),
      "Monthly tuition fee",
    );
  } else if (partialThisMonth.has(student.id)) {
    addPayment(
      student,
      currentMonth,
      Math.round(student.monthlyFee / 2),
      "upi",
      Math.max(1, currentDay - 1),
      "Part payment",
    );
  }
});

const activities = [
  {
    id: "act-1",
    type: "payment" as const,
    message: "Collected ₹3,500 from Ananya Iyer for Mathematics",
    createdAt: new Date(now.getTime() - 45 * 60 * 1000).toISOString(),
  },
  {
    id: "act-2",
    type: "attendance" as const,
    message: "Marked attendance for Class 10 · Maths (Batch A)",
    createdAt: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "act-3",
    type: "student" as const,
    message: "Added Ishita Bose to Class 11 · English",
    createdAt: new Date(now.getTime() - 26 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "act-4",
    type: "class" as const,
    message: "Scheduled Class 9 · Maths for Saturday, 4:30 PM",
    createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "act-5",
    type: "payment" as const,
    message: "Recorded ₹4,500 from Kabir Nair for Physics",
    createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "act-6",
    type: "system" as const,
    message: "Sample workspace created with tutors' typical data",
    createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export function seedData(): AppData {
  return {
    students,
    classes,
    attendance,
    payments,
    activities,
  };
}
