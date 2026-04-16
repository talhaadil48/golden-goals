import type { Student, ScheduleEntry } from "./types";

const KEYS = {
  AUTH: "gg_auth",
  STUDENTS: "gg_students",
  SCHEDULE: "gg_schedule",
} as const;

// Auth
export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(KEYS.AUTH) === "true";
}

export function login(): void {
  localStorage.setItem(KEYS.AUTH, "true");
}

export function logout(): void {
  localStorage.removeItem(KEYS.AUTH);
}

// Students
export function getStudents(): Student[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEYS.STUDENTS);
    return raw ? (JSON.parse(raw) as Student[]) : [];
  } catch {
    return [];
  }
}

export function saveStudents(students: Student[]): void {
  localStorage.setItem(KEYS.STUDENTS, JSON.stringify(students));
}

export function addStudent(student: Student): void {
  const students = getStudents();
  students.unshift(student);
  saveStudents(students);
}

export function deleteStudent(id: string): void {
  const students = getStudents().filter((s) => s.id !== id);
  saveStudents(students);
  // Also remove associated schedule entries
  const entries = getSchedule().filter((e) => e.studentId !== id);
  saveSchedule(entries);
}

// Schedule
export function getSchedule(): ScheduleEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEYS.SCHEDULE);
    return raw ? (JSON.parse(raw) as ScheduleEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveSchedule(entries: ScheduleEntry[]): void {
  localStorage.setItem(KEYS.SCHEDULE, JSON.stringify(entries));
}

export function addScheduleEntry(entry: ScheduleEntry): void {
  const entries = getSchedule();
  entries.push(entry);
  saveSchedule(entries);
}

export function deleteScheduleEntry(id: string): void {
  const entries = getSchedule().filter((e) => e.id !== id);
  saveSchedule(entries);
}

export function getScheduleForDate(date: string): ScheduleEntry[] {
  return getSchedule().filter((e) => e.date === date);
}

export function isSlotBooked(date: string, time: string): boolean {
  return getSchedule().some((e) => e.date === date && e.time === time);
}

let _idCounter = 0;

export function generateId(): string {
  _idCounter += 1;
  return `${Date.now()}-${_idCounter}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getTodayStr(): string {
  return new Date().toISOString().split("T")[0];
}
