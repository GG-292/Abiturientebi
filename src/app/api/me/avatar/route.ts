import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { jsonError } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth/session";
import { deleteImage, uploadImage } from "@/lib/cloudinary";
import { readImageUpload } from "@/lib/upload";
import { UserModel } from "@/models/User";

// Teachers and students: profile picture. Businesses: logo.
const ALLOWED = ["teacher", "student", "business"] as const;

async function currentUploader() {
  const user = await getCurrentUser();
  if (!user) return { error: jsonError(401, "unauthorized") } as const;
  if (!(ALLOWED as readonly string[]).includes(user.role)) return { error: jsonError(403, "forbidden") } as const;
  return { user } as const;
}

/** Replace the signed-in user's picture. Body: multipart form with a `file` field. */
export async function POST(req: Request) {
  const who = await currentUploader();
  if (who.error) return who.error;
  const upload = await readImageUpload(req, who.user.id);
  if (upload.error) return upload.error;

  // One fixed id per user, so a new upload overwrites the old file.
  const image = await uploadImage(upload.bytes, { folder: "avatars", publicId: who.user.id, maxSide: 800 }).catch((err) => {
    console.error("avatar upload failed", err);
    return null;
  });
  if (!image) return jsonError(502, "upload_failed");

  await connectDB();
  await UserModel.updateOne({ _id: who.user.id }, { $set: { avatar: image } });
  return NextResponse.json({ avatarUrl: image.url });
}

export async function DELETE() {
  const who = await currentUploader();
  if (who.error) return who.error;
  await connectDB();
  const prev = await UserModel.findByIdAndUpdate(who.user.id, { $set: { avatar: null } }).select("avatar").lean();
  if (prev?.avatar?.publicId) await deleteImage(prev.avatar.publicId).catch((err) => console.error("avatar delete failed", err));
  return NextResponse.json({ avatarUrl: null });
}
