import { addDays, format, getDay, startOfWeek, subDays } from "date-fns";
import {
  attendanceInRange,
  attendanceRate,
  collectionStats,
  feeRows,
  studentsWithAbsences,
  studentAttendance,
  todaysClasses,
} from "./analytics";
import type { AppData, AttendanceStatus, Student } from "./types";
import { formatDate, formatINR, formatTime, monthKey, monthLabel } from "./utils";

export type AssistantLanguage = "en" | "hinglish" | "hi";

export interface AssistantTable {
  columns: string[];
  rows: string[][];
}

export interface AttendanceProposal {
  studentId: string;
  studentName: string;
  status: AttendanceStatus;
  date: string;
  dateLabel: string;
  classId: string | null;
  classTitle: string | null;
  existingStatus?: AttendanceStatus;
  language: AssistantLanguage;
}

export interface AssistantReply {
  text: string;
  bullets?: string[];
  table?: AssistantTable;
  proposal?: AttendanceProposal;
}

export const ASSISTANT_SUGGESTIONS = [
  "Show students with pending fees",
  "How many students were absent this week?",
  "Mark Aarav absent today",
  "Show my monthly fee collection",
  "Which students have missed multiple classes?",
];

export const HINGLISH_SUGGESTIONS = [
  "Baki fees wale students dikhao",
  "Is hafte kitne students absent the?",
  "Aarav ko aaj absent mark karo",
  "Is mahine ki fee collection dikhao",
  "Kaun students multiple classes miss kar rahe hain?",
];

export function detectLanguage(query: string): AssistantLanguage {
  if (/[\u0900-\u097F]/.test(query)) return "hi";
  if (
    /\b(kitne|kitni|kaun|kis|aaj|kal|baki|bakaya|dikhao|batao|karo|kardo|kar do|kya|hai|hain|nahi|mujhe|mera|meri|mahine|mahina|hafte|hafta|kamai|paisa|paise|chhutti|gayab|hazir|upasthiti|lagao|chahiye|wale|wali)\b/i.test(
      query,
    )
  ) {
    return "hinglish";
  }
  return "en";
}

function t(lang: AssistantLanguage, en: string, hinglish: string, hi: string) {
  if (lang === "hi") return hi;
  if (lang === "hinglish") return hinglish;
  return en;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findStudents(query: string, data: AppData): Student[] {
  const text = ` ${query.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ")} `;
  return data.students.filter((student) => {
    const fullName = student.fullName.toLowerCase();
    const firstName = fullName.split(" ")[0];
    if (text.includes(` ${fullName} `)) return true;
    if (firstName.length < 3) return false;
    return new RegExp(`(^|\\s)${escapeRegExp(firstName)}(\\s|$)`).test(text);
  });
}

const statusLabel = (lang: AssistantLanguage, status: AttendanceStatus) =>
  status === "absent"
    ? t(lang, "absent", "absent", "अनुपस्थित")
    : status === "late"
      ? t(lang, "late", "late", "देर से")
      : t(lang, "present", "present", "उपस्थित");

function helpReply(lang: AssistantLanguage): AssistantReply {
  return {
    text: t(
      lang,
      "I work with the records in your workspace. Ask in English, Hindi or Hinglish — here is what I can do right now.",
      "Main aapke workspace ke records se kaam karta hoon. English, Hindi ya Hinglish mein poochhiye — abhi main ye kar sakta hoon.",
      "मैं आपके वर्कस्पेस के रिकॉर्ड से काम करता हूँ। अंग्रेज़ी, हिंदी या हिंग्लिश में पूछिए — अभी मैं ये कर सकता हूँ।",
    ),
    bullets: [
      t(lang, "List students with pending fees", "Baki fees wale students ki list", "बकाया फीस वाले छात्रों की सूची"),
      t(lang, "Count absences this week", "Is hafte ki absence count", "इस हफ्ते की अनुपस्थिति गिनती"),
      t(lang, "Mark a student absent, present or late — with confirmation", "Student ko absent/present/late mark karna — confirmation ke saath", "छात्र को अनुपस्थित/उपस्थित मार्क करना — पुष्टि के साथ"),
      t(lang, "Show this month's fee collection", "Is mahine ki fee collection", "इस महीने की फीस कलेक्शन"),
      t(lang, "Find students who missed multiple classes", "Multiple classes miss karne wale students", "कई क्लास मिस करने वाले छात्र"),
      t(lang, "Show today's schedule", "Aaj ka schedule", "आज का शेड्यूल"),
    ],
  };
}

function markReply(query: string, data: AppData, lang: AssistantLanguage, now: Date): AssistantReply {
  const normalized = query.toLowerCase();
  const students = findStudents(query, data);
  const isAbsent = /(absent|abs|gayab|gairhazir|अनुपस्थित|गायब)/i.test(normalized);
  const isLate = /(late|der|देर)/i.test(normalized);
  const isPresent = /(present|hazir|उपस्थित|हाजिर)/i.test(normalized);

  if (!isAbsent && !isLate && !isPresent) {
    return {
      text: t(
        lang,
        "I can mark attendance — should the student be present, absent or late?",
        "Main attendance mark kar sakta hoon — student present, absent ya late?",
        "मैं उपस्थिति दर्ज कर सकता हूँ — छात्र उपस्थित, अनुपस्थित या देर से?",
      ),
    };
  }

  const status: AttendanceStatus = isAbsent ? "absent" : isLate ? "late" : "present";

  if (students.length === 0) {
    return {
      text: t(
        lang,
        'I could not find that student. Try the saved name, for example: "Mark Aarav absent today".',
        'Main us student ko nahi dhoondh paaya. Saved naam try kijiye, jaise: "Mark Aarav absent today".',
        'मुझे वह छात्र नहीं मिला। सहेजा हुआ नाम आज़माएँ, जैसे: "Mark Aarav absent today"।',
      ),
      bullets: data.students.slice(0, 6).map((student) => student.fullName),
    };
  }

  if (students.length > 1) {
    return {
      text: t(
        lang,
        "I found more than one matching student. Please include the full name.",
        "Ek se zyada student match hue. Poora naam likhiye.",
        "एक से अधिक छात्र मिले। कृपया पूरा नाम लिखें।",
      ),
      bullets: students.map((student) => `${student.fullName} · ${student.classLevel}`),
    };
  }

  const student = students[0];
  const isYesterday = /(yesterday|kal|कल)/i.test(normalized) && !/(aaj|today|आज)/i.test(normalized);
  const date = isYesterday ? subDays(now, 1) : now;
  const isoDate = format(date, "yyyy-MM-dd");
  const existing = data.attendance.find(
    (record) => record.studentId === student.id && record.date === isoDate,
  );
  const matchingClass = data.classes.find(
    (classItem) =>
      classItem.dayOfWeek === getDay(date) && classItem.studentIds.includes(student.id),
  );

  const dateLabel = formatDate(isoDate, "EEE, d MMM");
  const readableStatus = statusLabel(lang, status);
  const existingLine = existing
    ? t(
        lang,
        `${student.fullName} is already marked ${statusLabel(lang, existing.status)} for ${dateLabel}. Confirming will change it to ${readableStatus}.`,
        `${student.fullName} ${dateLabel} ke liye pehle se ${statusLabel(lang, existing.status)} marked hai. Confirm karne par ${readableStatus} ho jayega.`,
        `${student.fullName} ${dateLabel} के लिए पहले से ${statusLabel(lang, existing.status)} दर्ज है। पुष्टि करने पर ${readableStatus} हो जाएगा।`,
      )
    : t(
        lang,
        `I will mark ${student.fullName} ${readableStatus} for ${dateLabel}. Nothing is saved until you confirm.`,
        `Main ${student.fullName} ko ${dateLabel} ke liye ${readableStatus} mark karunga. Confirm karne tak kuch save nahi hoga.`,
        `मैं ${student.fullName} को ${dateLabel} के लिए ${readableStatus} दर्ज करूँगा। पुष्टि होने तक कुछ सहेजा नहीं जाएगा।`,
      );

  return {
    text: existingLine,
    proposal: {
      studentId: student.id,
      studentName: student.fullName,
      status,
      date: isoDate,
      dateLabel,
      classId: matchingClass?.id ?? null,
      classTitle: matchingClass?.title ?? null,
      existingStatus: existing?.status,
      language: lang,
    },
  };
}

export function answerQuery(query: string, data: AppData, now: Date = new Date()): AssistantReply {
  const trimmed = query.trim();
  const lang = detectLanguage(trimmed);
  const lower = trimmed.toLowerCase();
  const currentMonth = monthKey(now);

  const hasMarkVerb = /(mark|lagao|lagado|laga do|darj|update attendance|करो|लगाओ|मार्क|दर्ज)/i.test(
    trimmed,
  );
  const hasStatusWord = /(absent|present|late|gayab|hazir|der|अनुपस्थित|उपस्थित|देर|गायब)/i.test(
    lower,
  );

  if (hasMarkVerb && hasStatusWord) {
    return markReply(trimmed, data, lang, now);
  }

  if (/\b(hello|hi|hey|namaste|namaskar|नमस्ते)\b/i.test(lower)) {
    return {
      text: t(
        lang,
        `Namaste! You have ${data.students.filter((student) => student.status === "active").length} active students. Ask me about fees, attendance, collections or today's schedule.`,
        `Namaste! Aapke paas ${data.students.filter((student) => student.status === "active").length} active students hain. Fees, attendance, collection ya aaj ke schedule ke baare mein poochhiye.`,
        `नमस्ते! आपके पास ${data.students.filter((student) => student.status === "active").length} सक्रिय छात्र हैं। फीस, उपस्थिति, कलेक्शन या आज के शेड्यूल के बारे में पूछिए।`,
      ),
    };
  }

  const pendingIntent =
    /(pending|baki|bakaya|due|unpaid|owed|overdue|बकाया|बाकी)/i.test(lower) &&
    /(fee|fees|payment|फीस|पैसा|paise)/i.test(lower);

  if (pendingIntent) {
    const rows = feeRows(data, currentMonth).filter((row) => row.due > 0);
    const totalDue = rows.reduce((sum, row) => sum + row.due, 0);
    if (!rows.length) {
      return {
        text: t(
          lang,
          `No pending fees for ${monthLabel(currentMonth)}. Every active student is fully paid.`,
          `${monthLabel(currentMonth)} ke liye koi fees baki nahi hai. Sabhi active students ka payment ho chuka hai.`,
          `${monthLabel(currentMonth)} के लिए कोई फीस बाकी नहीं है। सभी सक्रिय छात्रों का भुगतान हो चुका है।`,
        ),
      };
    }
    return {
      text: t(
        lang,
        `${rows.length} students have pending fees for ${monthLabel(currentMonth)}. Total outstanding: ${formatINR(totalDue)}.`,
        `${monthLabel(currentMonth)} ke liye ${rows.length} students ki fees baki hai. Kul baki: ${formatINR(totalDue)}.`,
        `${monthLabel(currentMonth)} के लिए ${rows.length} छात्रों की फीस बाकी है। कुल बकाया: ${formatINR(totalDue)}।`,
      ),
      table: {
        columns: [
          t(lang, "Student", "Student", "छात्र"),
          t(lang, "Class", "Class", "कक्षा"),
          t(lang, "Pending", "Baki", "बकाया"),
        ],
        rows: rows.map((row) => [
          row.student.fullName,
          row.student.classLevel,
          formatINR(row.due),
        ]),
      },
    };
  }

  const absentCountIntent =
    /(how many|kitne|kitni|count|number|कितने|कितनी)/i.test(lower) &&
    /(absent|gayab|chhutti|अनुपस्थित|गायब|छुट्टी)/i.test(lower);

  if (absentCountIntent) {
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekRecords = attendanceInRange(data, weekStart, now);
    const absences = weekRecords.filter((record) => record.status === "absent");
    const uniqueStudents = Array.from(new Set(absences.map((record) => record.studentId)));
    const rate = attendanceRate(weekRecords);

    if (!absences.length) {
      return {
        text: t(
          lang,
          `No absences recorded this week. Attendance is at ${rate}% across ${weekRecords.length} marked sessions.`,
          `Is hafte koi absence record nahi hui. ${weekRecords.length} marked sessions mein attendance ${rate}% hai.`,
          `इस हफ्ते कोई अनुपस्थिति दर्ज नहीं हुई। ${weekRecords.length} दर्ज सत्रों में उपस्थिति ${rate}% है।`,
        ),
      };
    }

    return {
      text: t(
        lang,
        `${uniqueStudents.length} ${uniqueStudents.length === 1 ? "student was" : "students were"} absent this week, across ${absences.length} ${absences.length === 1 ? "absence" : "absences"}. Weekly attendance is ${rate}%.`,
        `Is hafte ${uniqueStudents.length} students absent the, total ${absences.length} absences. Hafte ki attendance ${rate}% hai.`,
        `इस हफ्ते ${uniqueStudents.length} छात्र अनुपस्थित थे, कुल ${absences.length} अनुपस्थितियाँ। साप्ताहिक उपस्थिति ${rate}% है।`,
      ),
      table: {
        columns: [
          t(lang, "Student", "Student", "छात्र"),
          t(lang, "Date", "Date", "तारीख"),
          t(lang, "Class", "Class", "कक्षा"),
        ],
        rows: absences.slice(0, 8).map((record) => {
          const student = data.students.find((item) => item.id === record.studentId);
          const classItem = data.classes.find((item) => item.id === record.classId);
          return [
            student?.fullName ?? "Unknown",
            formatDate(record.date, "d MMM"),
            classItem?.title ?? student?.classLevel ?? "—",
          ];
        }),
      },
    };
  }

  const collectionIntent = /(collection|collected|collect|kamai|revenue|earned|कमाई|वसूली|जमा|collection)/i.test(
    lower,
  );
  if (collectionIntent) {
    const stats = collectionStats(data, currentMonth);
    const recentPayments = data.payments
      .filter((payment) => payment.month === currentMonth)
      .sort((a, b) => b.paidOn.localeCompare(a.paidOn))
      .slice(0, 5);

    return {
      text: t(
        lang,
        `Collected ${formatINR(stats.collected)} of ${formatINR(stats.expected)} expected in ${monthLabel(currentMonth)} (${stats.rate}%). ${formatINR(stats.pending)} is still pending.`,
        `${monthLabel(currentMonth)} mein ${formatINR(stats.expected)} expected mein se ${formatINR(stats.collected)} collect hua (${stats.rate}%). ${formatINR(stats.pending)} abhi baki hai.`,
        `${monthLabel(currentMonth)} में ${formatINR(stats.expected)} अपेक्षित में से ${formatINR(stats.collected)} जमा हुआ (${stats.rate}%)। ${formatINR(stats.pending)} अभी बाकी है।`,
      ),
      table: recentPayments.length
        ? {
            columns: [
              t(lang, "Student", "Student", "छात्र"),
              t(lang, "Amount", "Amount", "राशि"),
              t(lang, "Paid on", "Paid on", "भुगतान तिथि"),
            ],
            rows: recentPayments.map((payment) => {
              const student = data.students.find((item) => item.id === payment.studentId);
              return [
                student?.fullName ?? "Unknown",
                formatINR(payment.amount),
                formatDate(payment.paidOn, "d MMM"),
              ];
            }),
          }
        : undefined,
    };
  }

  const missedIntent =
    /(missed|miss|gayab|absent|मिस|अनुपस्थित)/i.test(lower) &&
    /(multiple|several|kaafi|zyada|बार|कई|मल्टीपल|repeatedly)/i.test(lower);

  if (missedIntent) {
    const missed = studentsWithAbsences(data, 30).filter((entry) => entry.count >= 2);
    if (!missed.length) {
      return {
        text: t(
          lang,
          "No active student has missed two or more classes in the last 30 days.",
          "Pichhle 30 din mein kisi active student ne do ya zyada classes miss nahi ki hain.",
          "पिछले 30 दिनों में किसी सक्रिय छात्र ने दो या अधिक क्लास नहीं छोड़ी हैं।",
        ),
      };
    }
    return {
      text: t(
        lang,
        `${missed.length} ${missed.length === 1 ? "student has" : "students have"} missed 2 or more classes in the last 30 days. A quick call home is usually the best follow-up.`,
        `Pichhle 30 din mein ${missed.length} students ne 2 ya zyada classes miss ki hain. Ghar par ek call karna sabse accha follow-up hota hai.`,
        `पिछले 30 दिनों में ${missed.length} छात्रों ने 2 या अधिक क्लास छोड़ी हैं। घर पर एक कॉल करना सबसे अच्छा फॉलो-अप होता है।`,
      ),
      table: {
        columns: [
          t(lang, "Student", "Student", "छात्र"),
          t(lang, "Class", "Class", "कक्षा"),
          t(lang, "Missed", "Missed", "छूटी क्लास"),
        ],
        rows: missed.map((entry) => [
          entry.student.fullName,
          entry.student.classLevel,
          `${entry.count} ${t(lang, "classes", "classes", "क्लास")}`,
        ]),
      },
    };
  }

  const scheduleIntent = /(schedule|timetable|time table|today's class|aaj ki class|aaj ka|शेड्यूल|समय|आज)/i.test(
    lower,
  );
  if (scheduleIntent) {
    const today = todaysClasses(data, now);
    if (!today.length) {
      let next: { title: string; dayLabel: string; time: string } | null = null;
      for (let offset = 1; offset <= 7; offset += 1) {
        const date = addDays(now, offset);
        const classes = data.classes.filter((item) => item.dayOfWeek === getDay(date));
        if (classes.length) {
          const first = [...classes].sort((a, b) => a.startTime.localeCompare(b.startTime))[0];
          next = { title: first.title, dayLabel: format(date, "EEEE"), time: formatTime(first.startTime) };
          break;
        }
      }
      return {
        text: next
          ? t(
              lang,
              `No classes today. Your next class is ${next.title} on ${next.dayLabel} at ${next.time}.`,
              `Aaj koi class nahi hai. Agli class ${next.title}, ${next.dayLabel} ko ${next.time} par hai.`,
              `आज कोई क्लास नहीं है। अगली क्लास ${next.title}, ${next.dayLabel} को ${next.time} बजे है।`,
            )
          : t(
              lang,
              "No classes are scheduled in the coming week. Add one from the Schedule page.",
              "Agle hafte koi class scheduled nahi hai. Schedule page se add kijiye.",
              "आने वाले हफ्ते में कोई क्लास निर्धारित नहीं है। शेड्यूल पेज से जोड़िए।",
            ),
      };
    }
    return {
      text: t(
        lang,
        `You have ${today.length} ${today.length === 1 ? "class" : "classes"} today.`,
        `Aaj aapke paas ${today.length} ${today.length === 1 ? "class" : "classes"} hain.`,
        `आज आपके पास ${today.length} क्लास हैं।`,
      ),
      table: {
        columns: [
          t(lang, "Time", "Time", "समय"),
          t(lang, "Class", "Class", "क्लास"),
          t(lang, "Students", "Students", "छात्र"),
        ],
        rows: today.map((classItem) => [
          formatTime(classItem.startTime),
          classItem.title,
          String(classItem.studentIds.length),
        ]),
      },
    };
  }

  if (/(attendance|upasthiti|उपस्थिति|percentage|प्रतिशत)/i.test(lower)) {
    const matched = findStudents(trimmed, data);
    if (matched.length === 1) {
      const stats = studentAttendance(data, matched[0].id, 30);
      return {
        text: t(
          lang,
          `${matched[0].fullName} has ${stats.rate}% attendance in the last 30 days — ${stats.present} present, ${stats.late} late, ${stats.absent} absent across ${stats.records.length} marked sessions.`,
          `${matched[0].fullName} ki pichhle 30 din ki attendance ${stats.rate}% hai — ${stats.present} present, ${stats.late} late, ${stats.absent} absent, total ${stats.records.length} sessions.`,
          `${matched[0].fullName} की पिछले 30 दिनों की उपस्थिति ${stats.rate}% है — ${stats.present} उपस्थित, ${stats.late} देर से, ${stats.absent} अनुपस्थित, कुल ${stats.records.length} सत्र।`,
        ),
        table: stats.records.length
          ? {
              columns: [
                t(lang, "Date", "Date", "तारीख"),
                t(lang, "Status", "Status", "स्थिति"),
              ],
              rows: stats.records.slice(0, 5).map((record) => [
                formatDate(record.date, "d MMM"),
                statusLabel(lang, record.status),
              ]),
            }
          : undefined,
      };
    }
    if (matched.length > 1) {
      return {
        text: t(
          lang,
          "Which student do you mean? Include their full name.",
          "Kis student ki baat kar rahe hain? Poora naam likhiye.",
          "किस छात्र की बात है? पूरा नाम लिखिए।",
        ),
        bullets: matched.map((student) => student.fullName),
      };
    }
  }

  return helpReply(lang);
}

export function confirmationMessage(proposal: AttendanceProposal): string {
  const lang = proposal.language;
  return t(
    lang,
    `Done — ${proposal.studentName} is marked ${statusLabel(lang, proposal.status)} for ${proposal.dateLabel}. The attendance record is saved.`,
    `Ho gaya — ${proposal.studentName} ko ${proposal.dateLabel} ke liye ${statusLabel(lang, proposal.status)} mark kar diya gaya. Attendance save ho gayi.`,
    `हो गया — ${proposal.studentName} को ${proposal.dateLabel} के लिए ${statusLabel(lang, proposal.status)} दर्ज कर दिया गया। उपस्थिति सहेज ली गई।`,
  );
}

export function cancellationMessage(language: AssistantLanguage): string {
  return t(
    language,
    "No changes were made. You can mark attendance from the Attendance page any time.",
    "Koi change nahi kiya gaya. Aap kabhi bhi Attendance page se attendance mark kar sakte hain.",
    "कोई बदलाव नहीं किया गया। आप कभी भी उपस्थिति पेज से उपस्थिति दर्ज कर सकते हैं।",
  );
}
