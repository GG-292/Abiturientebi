import { z } from "zod";
import { FORMATS, LEVELS, SUBJECTS, WEEKDAYS } from "@/lib/catalog";

const signupRole = {
  role: z.enum(["student", "teacher", "business"]),
  companyName: z.string().trim().max(120).optional(),
};
const hasCompany = (d: { role: string; companyName?: string }) =>
  d.role !== "business" || (d.companyName?.length ?? 0) >= 2;
const companyError = { path: ["companyName"], message: "Company name required" };

export const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.email().trim().toLowerCase(),
    password: z.string().min(8).max(128),
    ...signupRole,
  })
  .refine(hasCompany, companyError);

export const googleRequestSchema = z
  .object({
    mode: z.enum(["login", "register"]),
    ...signupRole,
    role: signupRole.role.default("student"),
    next: z.string().max(500).optional().catch(undefined),
  })
  .refine(hasCompany, companyError);

export const googleCookieSchema = z.object({ state: z.string(), nonce: z.string(), request: googleRequestSchema });

export const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1),
});


const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "invalid_time");
const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

export const slotSchema = z
  .object({ day: z.enum(WEEKDAYS), start: time, end: time })
  .refine((s) => toMinutes(s.end) > toMinutes(s.start), { path: ["end"], message: "end_before_start" });

export const classSchema = z
  .object({
    title: z.string().trim().min(3, "too_short").max(120, "too_long"),
    subject: z.enum(SUBJECTS),
    targetLevel: z.enum(LEVELS),
    description: z.string().trim().max(5000).default(""),
    format: z.enum(FORMATS),
    city: z.string().trim().max(60).default(""),
    address: z.string().trim().max(200).default(""),
    meetingInfo: z.string().trim().max(500).default(""),
    startDate: z.iso.date("invalid_date"),
    endDate: z.iso.date("invalid_date"),
    slots: z.array(slotSchema).min(1, "slots_required").max(14),
    capacity: z.coerce.number("invalid_number").int("invalid_number").min(1, "capacity_range").max(500, "capacity_range"),
    pricePerMonth: z.coerce.number().min(0).max(100000).default(0),
    topics: z
      .array(z.object({ id: z.string().optional(), title: z.string().trim().min(1).max(200), done: z.boolean().default(false) }))
      .max(200)
      .default([]),
  })
  .refine((c) => c.endDate >= c.startDate, { path: ["endDate"], message: "end_before_start" })
  .refine((c) => c.format === "online" || c.city.length > 0, { path: ["city"], message: "city_required" });

export type ClassInput = z.input<typeof classSchema>;

export const classSearchSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  subject: z.enum(SUBJECTS).optional().catch(undefined),
  level: z.enum(LEVELS).optional().catch(undefined),
  format: z.enum(FORMATS).optional().catch(undefined),
  city: z.string().trim().max(60).optional().catch(undefined),
  sort: z.enum(["soon", "price", "seats"]).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(1000).default(1).catch(1),
});
export type ClassSort = "soon" | "price" | "seats";
