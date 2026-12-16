// Fixed option lists. Labels live in messages/*.json under "catalog".
export const SUBJECTS = [
  "math", "georgian", "english", "russian", "german", "physics", "chemistry",
  "biology", "history", "geography", "civics", "informatics", "other",
] as const;
export type Subject = (typeof SUBJECTS)[number];

export const LEVELS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "abiturient"] as const;
export type Level = (typeof LEVELS)[number];

export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export const CITIES = ["Tbilisi", "Batumi", "Kutaisi", "Rustavi", "Zugdidi", "Gori", "Poti", "Telavi"] as const;

export const FORMATS = ["online", "offline"] as const;

/** Timetable-style subject inks (muted, distinguishable). Used as small dots/chips, never as text color. */
export const SUBJECT_INK: Record<Subject, string> = {
  math: "oklch(0.55 0.15 262)",
  georgian: "oklch(0.55 0.17 25)",
  english: "oklch(0.58 0.13 200)",
  russian: "oklch(0.55 0.12 300)",
  german: "oklch(0.5 0.08 60)",
  physics: "oklch(0.6 0.14 240)",
  chemistry: "oklch(0.6 0.15 150)",
  biology: "oklch(0.6 0.15 130)",
  history: "oklch(0.55 0.12 50)",
  geography: "oklch(0.6 0.12 175)",
  civics: "oklch(0.55 0.1 330)",
  informatics: "oklch(0.5 0.1 280)",
  other: "oklch(0.55 0.02 260)",
};
