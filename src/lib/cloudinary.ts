import "server-only";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

// The SDK reads CLOUDINARY_URL (cloudinary://<api_key>:<api_secret>@<cloud_name>) by itself.
export const cloudinaryConfigured = () => !!process.env.CLOUDINARY_URL;

const ROOT = "abiturientebi";

export type StoredImage = { url: string; publicId: string };

/**
 * Upload an image. Cloudinary stores it as WebP: at most `maxSide` px on the long side,
 * at the lowest quality that still looks the same ("auto:good"). Re-encoding also strips
 * EXIF data (such as GPS position) and anything else hidden in the file.
 * Pages ask for smaller sizes through the URL (see `imageVariant`).
 */
export async function uploadImage(
  bytes: Uint8Array,
  opts: { folder: string; publicId?: string; maxSide?: number },
): Promise<StoredImage> {
  const side = opts.maxSide ?? 1600;
  const res = await new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `${ROOT}/${opts.folder}`,
        public_id: opts.publicId,
        overwrite: true,
        invalidate: true,
        resource_type: "image",
        // No allowed_formats here: with it set, Cloudinary keeps the original format and ignores
        // `format`. Input types are already checked in lib/image-check.ts.
        format: "webp",
        transformation: [{ width: side, height: side, crop: "limit", quality: "auto:good" }],
      },
      (err, result) => (err || !result ? reject(err ?? new Error("upload failed")) : resolve(result)),
    );
    stream.end(Buffer.from(bytes));
  });
  return { url: res.secure_url, publicId: res.public_id };
}

export async function deleteImage(publicId: string) {
  await cloudinary.uploader.destroy(publicId, { invalidate: true, resource_type: "image" });
}
