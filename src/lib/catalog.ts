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
