import "server-only";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { ClassModel, type ClassDoc } from "@/models/Class";
import { UserModel } from "@/models/User";
import { BusinessProfileModel, TeacherProfileModel } from "@/models/Profiles";
import { SponsorshipModel } from "@/models/Sponsorship";
import { EnrollmentModel } from "@/models/Enrollment";
import type { Level, Subject, Weekday } from "@/lib/catalog";

type LeanClass = ClassDoc & { _id: Types.ObjectId; createdAt?: Date; updatedAt?: Date };

const ymd = (d: Date) => d.toISOString().slice(0, 10);

/** Plain, serializable class shape for components. Private fields only when `includePrivate`. */
export function toClassView(c: LeanClass, includePrivate = false) {
  const topics = (c.topics ?? []).map((t) => ({
    id: String((t as { _id?: Types.ObjectId })._id ?? ""),
    title: t.title,
    done: !!t.done,
  }));
  const done = topics.filter((t) => t.done).length;
  return {
    id: String(c._id),
    teacherId: String(c.teacherId),
    title: c.title,
    subject: c.subject as Subject,
    targetLevel: c.targetLevel as Level,
    description: c.description ?? "",
    format: c.format as "online" | "offline",
    city: c.city ?? "",
    address: includePrivate ? c.address ?? "" : "",
    meetingInfo: includePrivate ? c.meetingInfo ?? "" : "",
    startDate: ymd(c.startDate),
    endDate: ymd(c.endDate),
    slots: (c.slots ?? []).map((s) => ({ day: s.day as Weekday, start: s.start, end: s.end })),
    capacity: c.capacity,
    activeCount: c.activeCount ?? 0,
    pricePerMonth: c.pricePerMonth ?? 0,
    topics,
    progress: topics.length ? Math.round((done / topics.length) * 100) : 0,
    status: c.status as "active" | "hidden" | "finished",
  };
}
export type ClassView = ReturnType<typeof toClassView>;

export type SponsorBadge = { businessId: string; name: string };

/** Active sponsors per teacher (only approved businesses). */
export async function getSponsorsByTeacher(teacherIds: string[]): Promise<Map<string, SponsorBadge[]>> {
  const map = new Map<string, SponsorBadge[]>();
  if (!teacherIds.length) return map;
  await connectDB();
  const sponsorships = await SponsorshipModel.find({ teacherId: { $in: teacherIds }, status: "active" }).lean();
  const businessIds = [...new Set(sponsorships.map((s) => String(s.businessId)))];
  const [activeBusinesses, profiles] = await Promise.all([
    UserModel.find({ _id: { $in: businessIds }, status: "active" }).select("_id").lean(),
    BusinessProfileModel.find({ userId: { $in: businessIds } }).lean(),
  ]);
  const active = new Set(activeBusinesses.map((b) => String(b._id)));
  const names = new Map(profiles.map((p) => [String(p.userId), p.companyName]));
  for (const s of sponsorships) {
    const bid = String(s.businessId);
    if (!active.has(bid)) continue;
    const list = map.get(String(s.teacherId)) ?? [];
    list.push({ businessId: bid, name: names.get(bid) ?? "—" });
    map.set(String(s.teacherId), list);
  }
  return map;
}

export type TeacherSummary = { id: string; name: string; avatarUrl: string | null; city: string; ratingAvg: number; ratingCount: number; bio: string };

export async function getTeacherSummaries(teacherIds: string[]): Promise<Map<string, TeacherSummary>> {
  await connectDB();
  const [users, profiles] = await Promise.all([
    UserModel.find({ _id: { $in: teacherIds } }).select("name avatar").lean(),
    TeacherProfileModel.find({ userId: { $in: teacherIds } }).lean(),
  ]);
  const prof = new Map(profiles.map((p) => [String(p.userId), p]));
  return new Map(
    users.map((u) => {
      const p = prof.get(String(u._id));
      return [
        String(u._id),
        { id: String(u._id), name: u.name, avatarUrl: u.avatar?.url ?? null, city: p?.city ?? "", ratingAvg: p?.ratingAvg ?? 0, ratingCount: p?.ratingCount ?? 0, bio: p?.bio ?? "" },
      ];
    }),
  );
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const PAGE_SIZE = 12;

/** Public search: active classes of approved teachers only. */
type SearchFilters = {
  q?: string; subject?: string; level?: string; format?: string; city?: string; page: number;
  /** soon = earliest start (default), price = lowest monthly price, seats = most seats left. */
  sort?: "soon" | "price" | "seats";
};

export async function searchClasses(f: SearchFilters) {
  await connectDB();
  const activeTeacherIds = await UserModel.find({ role: "teacher", status: "active" }).distinct("_id");
  const filter: Record<string, unknown> = {
    status: "active",
    endDate: { $gte: new Date(new Date().toISOString().slice(0, 10)) },
    teacherId: { $in: activeTeacherIds },
  };
  if (f.subject) filter.subject = f.subject;
  if (f.level) filter.targetLevel = f.level;
  if (f.format) filter.format = f.format;
  if (f.city) filter.city = new RegExp(`^${escapeRegex(f.city)}$`, "i");
  if (f.q) {
    const rx = new RegExp(escapeRegex(f.q), "i");
    const nameMatches = await UserModel.find({ _id: { $in: activeTeacherIds }, name: rx }).distinct("_id");
    filter.$or = [{ title: rx }, { description: rx }, { teacherId: { $in: nameMatches } }];
  }
  const sortStage: Record<string, 1 | -1> =
    f.sort === "price" ? { pricePerMonth: 1, startDate: 1, _id: 1 }
    : f.sort === "seats" ? { seatsLeft: -1, startDate: 1, _id: 1 }
    : { startDate: 1, _id: 1 };
  const [docs, total] = await Promise.all([
    ClassModel.aggregate([
      { $match: filter },
      { $addFields: { seatsLeft: { $subtract: ["$capacity", { $ifNull: ["$activeCount", 0] }] } } },
      { $sort: sortStage },
      { $skip: (f.page - 1) * PAGE_SIZE },
      { $limit: PAGE_SIZE },
    ]),
    ClassModel.countDocuments(filter),
  ]);
  const classes = docs.map((d) => toClassView(d as LeanClass));
  const teacherIds = [...new Set(classes.map((c) => c.teacherId))];
  const [teachers, sponsors] = await Promise.all([getTeacherSummaries(teacherIds), getSponsorsByTeacher(teacherIds)]);
  return { classes, teachers, sponsors, total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getClassById(id: string) {
  if (!Types.ObjectId.isValid(id)) return null;
  await connectDB();
  return (await ClassModel.findById(id).lean()) as LeanClass | null;
}

/** Owner teacher, admin, or enrolled student may see address/meeting info. */
export async function canSeePrivate(c: LeanClass, user: { id: string; role: string } | null) {
  if (!user) return false;
  if (user.role === "admin" || String(c.teacherId) === user.id) return true;
  if (user.role !== "student") return false;
  await connectDB();
  return !!(await EnrollmentModel.exists({ classId: c._id, studentId: user.id }));
}

export async function getTeacherClasses(teacherId: string) {
  await connectDB();
  const docs = await ClassModel.find({ teacherId }).sort({ status: 1, startDate: -1 }).lean();
  return docs.map((d) => toClassView(d as LeanClass, true));
}

export async function getUserStatus(userId: string) {
  await connectDB();
  return (await UserModel.findById(userId).select("status").lean())?.status ?? null;
}
