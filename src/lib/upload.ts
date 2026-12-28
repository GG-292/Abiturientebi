import "server-only";
import { jsonError } from "@/lib/api";
import { cloudinaryConfigured } from "@/lib/cloudinary";
import { MAX_IMAGE_BYTES, checkImage } from "@/lib/image-check";
import { uploadRateLimited } from "@/lib/rate-limit";

/**
 * Read and check the `file` field of a multipart upload.
 * Returns the bytes, or a ready error response.
 */
export async function readImageUpload(req: Request, userId: string) {
  if (!cloudinaryConfigured()) return { error: jsonError(503, "uploads_not_configured") } as const;

  const wait = await uploadRateLimited(userId, req);
  if (wait > 0) {
    const res = jsonError(429, "rate_limited", { retryAfter: wait });
    res.headers.set("Retry-After", String(wait));
    return { error: res } as const;
  }

  // Reject big bodies before buffering them. The form adds a little around the file.
  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > MAX_IMAGE_BYTES + 16 * 1024) return { error: jsonError(413, "file_too_large") } as const;

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return { error: jsonError(400, "no_file") } as const;
  if (file.size > MAX_IMAGE_BYTES) return { error: jsonError(413, "file_too_large") } as const;

  const bytes = new Uint8Array(await file.arrayBuffer());
  const bad = checkImage(file, bytes);
  if (bad) return { error: jsonError(bad === "file_too_large" ? 413 : 415, bad) } as const;
  return { bytes } as const;
}
