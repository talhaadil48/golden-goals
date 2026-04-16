export type SubjectType = "Math" | "Arabic" | "English";
export type PackageType = "1week" | "4weeks" | "8weeks";

export const PACKAGE_LABELS: Record<PackageType, string> = {
  "1week": "1 Week – 100 AED",
  "4weeks": "4 Weeks – 350 AED",
  "8weeks": "8 Weeks – 650 AED",
};

export const PACKAGE_PRICES: Record<PackageType, number> = {
  "1week": 100,
  "4weeks": 350,
  "8weeks": 650,
};

export const ALL_SUBJECTS: SubjectType[] = ["Math", "Arabic", "English"];

export const TIME_SLOTS: string[] = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
];

export function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${m.toString().padStart(2, "0")} ${ampm}`;
}

export interface Student {
  id: string;
  parentName: string;
  parentPhone: string;
  parentAddress: string;
  childName: string;
  childAge: number;
  childDob: string;
  schoolName: string;
  subjects: SubjectType[];
  package: PackageType;
  image: string;
  createdAt: string;
}

export interface ScheduleEntry {
  id: string;
  date: string;
  time: string;
  studentId: string;
  createdAt: string;
}
