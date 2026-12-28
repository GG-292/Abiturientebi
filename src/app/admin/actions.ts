"use server";
import { revalidatePath } from "next/cache";
import { Error as MongooseError, Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/password";
import { deleteImage } from "@/lib/cloudinary";
import { getCollection, type Collection } from "@/lib/admin/registry";
import { fromFormValues, type FieldErrors } from "@/lib/admin/data";
import type { FormValues } from "@/lib/admin/fields";
import { UserModel } from "@/models/User";
import { BusinessProfileModel, StudentProfileModel, TeacherProfileModel } from "@/models/Profiles";

export type AdminResult =
  | { ok: true; id: string }
  | { ok: false; error: string; fields?: FieldErrors };

/** Every action re-checks: the proxy and the layout are not enough on their own. */
async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin" || user.status !== "active") throw new Error("Unauthorized");
  return user;
}

function collectionOrThrow(key: string) {
  const c = getCollection(key);
  if (!c) throw new Error("Unknown collection");
  return c;
}

/** Mongoose and Mongo errors -> per-field codes the form can show. */
function saveError(err: unknown): AdminResult {
  if (err instanceof MongooseError.ValidationError) {
    const fields: FieldErrors = {};
    for (const [path, e] of Object.entries(err.errors)) fields[path.split(".")[0]] = e.kind === "required" ? "required" : e.message;
    return { ok: false, error: "validation_error", fields };
  }
  if (err instanceof MongooseError.CastError) return { ok: false, error: "validation_error", fields: { [err.path]: "invalid_value" } };
  if (typeof err === "object" && err && "code" in err && err.code === 11000) {
    const field = Object.keys((err as { keyValue?: object }).keyValue ?? {})[0];
    return { ok: false, error: "duplicate", fields: field ? { [field]: "duplicate" } : undefined };
  }
  console.error("admin save failed", err);
  return { ok: false, error: "save_failed" };
}

function revalidate(c: Collection, id?: string) {
  revalidatePath("/admin");
  revalidatePath(`/admin/${c.key}`);
  if (id) revalidatePath(`/admin/${c.key}/${id}`);
  // Public pages read users, profiles and classes.
  revalidatePath("/classes");
}

const PROFILE_BY_ROLE = { teacher: TeacherProfileModel, student: StudentProfileModel, business: BusinessProfileModel } as const;

export async function createDoc(key: string, values: FormValues): Promise<AdminResult> {
  await requireAdmin();
  const c = collectionOrThrow(key);
  const { data, errors, password } = fromFormValues(c.fields, values);
  if (c.key === "users") {
    if (password && password.length < 8) errors.password = "password_too_short";
    if (!password && !data.googleId) errors.password = "required";
  }
  if (Object.keys(errors).length) return { ok: false, error: "validation_error", fields: errors };

  await connectDB();
  try {
    if (c.key === "users") data.passwordHash = await hashPassword(password);
    const doc = await c.model().create(data);
    // A user needs the profile for their role, as at sign-up.
    if (c.key === "users" && doc.role in PROFILE_BY_ROLE) {
      const Profile = PROFILE_BY_ROLE[doc.role as keyof typeof PROFILE_BY_ROLE];
      await (Profile as typeof TeacherProfileModel)
        .create({ userId: doc._id, ...(doc.role === "business" ? { companyName: doc.name } : {}) })
        .catch(async (err: unknown) => {
          await UserModel.deleteOne({ _id: doc._id });
          throw err;
        });
    }
    revalidate(c, String(doc._id));
    return { ok: true, id: String(doc._id) };
  } catch (err) {
    return saveError(err);
  }
}

export async function updateDoc(key: string, id: string, values: FormValues): Promise<AdminResult> {
  const admin = await requireAdmin();
  const c = collectionOrThrow(key);
  if (!Types.ObjectId.isValid(id)) return { ok: false, error: "not_found" };
  const { data, errors, password } = fromFormValues(c.fields, values);
  if (c.key === "users") {
    if (password && password.length < 8) errors.password = "password_too_short";
    // An admin must not lock themselves out.
    if (id === admin.id && (data.role !== "admin" || data.status !== "active")) errors.role = "cannot_demote_self";
  }
  if (Object.keys(errors).length) return { ok: false, error: "validation_error", fields: errors };

  await connectDB();
  const doc = await c.model().findById(id);
  if (!doc) return { ok: false, error: "not_found" };
  try {
    doc.set(data);
    if (c.key === "users" && password) doc.set("passwordHash", await hashPassword(password));
    await doc.save(); // save() runs the schema validators
    revalidate(c, id);
    return { ok: true, id };
  } catch (err) {
    return saveError(err);
  }
}

export async function deleteDoc(key: string, id: string): Promise<AdminResult> {
  const admin = await requireAdmin();
  const c = collectionOrThrow(key);
  if (!Types.ObjectId.isValid(id)) return { ok: false, error: "not_found" };
  if (c.key === "users" && id === admin.id) return { ok: false, error: "cannot_delete_self" };

  await connectDB();
  const doc = await c.model().findByIdAndDelete(id).lean<Record<string, unknown>>();
  if (!doc) return { ok: false, error: "not_found" };

  // Images live on Cloudinary, not in Mongo: remove them too. Failures only leave an unused file.
  const images: string[] = [];
  const collect = (img: unknown) => {
    if (img && typeof img === "object" && "publicId" in img) images.push(String(img.publicId));
  };
  if (c.key === "users") {
    collect(doc.avatar);
    // The role profile belongs to the user and goes with it.
    const [, , business] = await Promise.all([
      TeacherProfileModel.deleteOne({ userId: id }),
      StudentProfileModel.deleteOne({ userId: id }),
      BusinessProfileModel.findOneAndDelete({ userId: id }).lean(),
    ]);
    business?.images?.forEach(collect);
  }
  if (c.key === "business-profiles") (doc.images as unknown[] | undefined)?.forEach(collect);
  await Promise.all(images.map((p) => deleteImage(p).catch((err) => console.error("image delete failed", p, err))));

  revalidate(c);
  return { ok: true, id };
}
