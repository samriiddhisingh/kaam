import { clsx, type ClassValue } from "clsx";
import { format, isValid, parseISO } from "date-fns";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function uid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function formatINR(value: number, decimals = false) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: decimals ? 2 : 0,
    minimumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);
}

export function monthKey(date: Date = new Date()) {
  return format(date, "yyyy-MM");
}

export function monthLabel(key: string) {
  const parsed = parseISO(`${key}-01`);
  return isValid(parsed) ? format(parsed, "MMMM yyyy") : key;
}

export function formatDate(value: string | Date, pattern = "d MMM yyyy") {
  const date = typeof value === "string" ? parseISO(value) : value;
  return isValid(date) ? format(date, pattern) : "—";
}

export function todayISO() {
  return format(new Date(), "yyyy-MM-dd");
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function formatTime(value: string) {
  const [rawHour, rawMinute] = value.split(":").map(Number);
  if (Number.isNaN(rawHour)) return value;
  const suffix = rawHour >= 12 ? "PM" : "AM";
  const hour = rawHour % 12 === 0 ? 12 : rawHour % 12;
  return `${hour}:${String(rawMinute || 0).padStart(2, "0")} ${suffix}`;
}

export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function greeting(date: Date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function average(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function sortByName<T extends { fullName: string }>(items: T[]) {
  return [...items].sort((a, b) => a.fullName.localeCompare(b.fullName));
}
