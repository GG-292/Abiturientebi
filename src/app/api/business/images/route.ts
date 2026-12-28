import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { jsonError } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth/session";
import { deleteImage, uploadImage } from "@/lib/cloudinary";
import { readImageUpload } from "@/lib/upload";
import { BusinessProfileModel, MAX_BUSINESS_IMAGES } from "@/models/Profiles";

async function currentBusiness() {
  const user = await getCurrentUser();
  if (!user) return { error: jsonError(401, "unauthorized") } as const;
  if (user.role !== "business") return { error: jsonError(403, "forbidden") } as const;
  return { user } as const;
}

const toView = (images: { _id: unknown; url: string }[]) => images.map((i) => ({ id: String(i._id), url: i.url }));

/** Add one photo to the business's gallery. Body: multipart form with a `file` field. */
export async function POST(req: Request) {
  const who = await currentBusiness();
  if (who.error) return who.error;

  await connectDB();
  const profile = await BusinessProfileModel.findOne({ userId: who.user.id }).select("images").lean();
  if (!profile) return jsonError(404, "not_found");
  // Profiles made before photos existed have no `images` field.
  if ((profile.images ?? []).length >= MAX_BUSINESS_IMAGES) return jsonError(409, "too_many_images");

  const upload = await readImageUpload(req, who.user.id);
  if (upload.error) return upload.error;
  const image = await uploadImage(upload.bytes, { folder: `businesses/${who.user.id}` }).catch((err) => {
    console.error("business image upload failed", err);
    return null;
  });
  if (!image) return jsonError(502, "upload_failed");

  // The size check in the filter keeps two parallel uploads from passing the limit.
  const updated = await BusinessProfileModel.findOneAndUpdate(
    { userId: who.user.id, [`images.${MAX_BUSINESS_IMAGES - 1}`]: { $exists: false } },
    { $push: { images: image } },
    { new: true },
  ).lean();
  if (!updated) {
    await deleteImage(image.publicId).catch(() => null);
    return jsonError(409, "too_many_images");
  }
  return NextResponse.json({ images: toView(updated.images ?? []) });
}

/** Remove one photo: DELETE /api/business/images?id=<image id> */
export async function DELETE(req: Request) {
  const who = await currentBusiness();
  if (who.error) return who.error;
  const id = new URL(req.url).searchParams.get("id");
  if (!id || !Types.ObjectId.isValid(id)) return jsonError(400, "invalid_id");

  await connectDB();
  const before = await BusinessProfileModel.findOneAndUpdate(
    { userId: who.user.id },
    { $pull: { images: { _id: id } } },
  ).lean();
  if (!before) return jsonError(404, "not_found");
  const images = before.images ?? [];
  const removed = images.find((i) => String(i._id) === id);
  if (!removed) return jsonError(404, "not_found");
  await deleteImage(removed.publicId).catch((err) => console.error("business image delete failed", err));
  return NextResponse.json({ images: toView(images.filter((i) => String(i._id) !== id)) });
}
