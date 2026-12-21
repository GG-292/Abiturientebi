"use server";
import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { ClassModel } from "@/models/Class";
import { classSchema, type ClassInput } from "@/lib/validation";

export type ActionResult =
  | { ok: true; id: string }
  | { ok: false; error: string; issues?: { path: string; message: string }[] };

async function requireTeacher() {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") throw new Error("Unauthorized");
  return user;
}

async function ownedClass(teacherId: string, classId: string) {
  if (!Types.ObjectId.isValid(classId)) return null;
  await connectDB();
  return ClassModel.findOne({ _id: classId, teacherId });
}

function revalidateClass(id?: string) {
  revalidatePath("/dashboard/teacher");
  revalidatePath("/classes");
  if (id) revalidatePath(`/classes/${id}`);
}

function parse(input: ClassInput) {
  const parsed = classSchema.safeParse(input);
  if (parsed.success) return { data: parsed.data } as const;
  return {
    result: {
      ok: false,
      error: "validation_error",
      issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    } satisfies ActionResult,
  } as const;
}

const toDoc = (d: ReturnType<typeof classSchema.parse>) => ({
  ...d,
  city: d.format === "online" ? "" : d.city,
  address: d.format === "online" ? "" : d.address,
  meetingInfo: d.format === "offline" ? "" : d.meetingInfo,
  startDate: new Date(d.startDate),
  endDate: new Date(d.endDate),
  // Keep existing topic ids so "done" state and references survive edits.
  topics: d.topics.map(({ id, ...t }) => (id && Types.ObjectId.isValid(id) ? { _id: id, ...t } : t)),
});

export async function createClass(input: ClassInput): Promise<ActionResult> {
  const user = await requireTeacher();
  const p = parse(input);
  if (!p.data) return p.result;
  await connectDB();
  const doc = await ClassModel.create({ ...toDoc(p.data), teacherId: user.id });
  revalidateClass(String(doc._id));
  return { ok: true, id: String(doc._id) };
}

export async function updateClass(classId: string, input: ClassInput): Promise<ActionResult> {
  const user = await requireTeacher();
  const p = parse(input);
  if (!p.data) return p.result;
  const doc = await ownedClass(user.id, classId);
  if (!doc) return { ok: false, error: "not_found" };
  if (p.data.capacity < (doc.activeCount ?? 0)) {
    return { ok: false, error: "validation_error", issues: [{ path: "capacity", message: "capacity_below_active" }] };
  }
  doc.set(toDoc(p.data));
  await doc.save();
  revalidateClass(classId);
  return { ok: true, id: classId };
}

export async function toggleTopic(classId: string, topicId: string, done: boolean) {
  const user = await requireTeacher();
  if (!Types.ObjectId.isValid(classId) || !Types.ObjectId.isValid(topicId)) return;
  await connectDB();
  await ClassModel.updateOne({ _id: classId, teacherId: user.id, "topics._id": topicId }, { $set: { "topics.$.done": done } });
  revalidateClass(classId);
}

export async function setClassStatus(classId: string, status: "active" | "hidden" | "finished") {
  const user = await requireTeacher();
  if (!["active", "hidden", "finished"].includes(status)) return;
  if (!Types.ObjectId.isValid(classId)) return;
  await connectDB();
  await ClassModel.updateOne({ _id: classId, teacherId: user.id }, { $set: { status } });
  revalidateClass(classId);
}
