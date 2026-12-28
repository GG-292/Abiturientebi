"use client";

import { checkImageMeta } from "@/lib/image-check";

export { ACCEPT } from "@/lib/image-check";

/** Error codes match the API's, so one set of messages covers both sides. */
export type UploadError =
  | "file_too_large"
  | "unsupported_type"
  | "too_many_images"
  | "rate_limited"
  | "uploads_not_configured"
  | "upload_failed";

const KNOWN = new Set<string>(["file_too_large", "unsupported_type", "too_many_images", "rate_limited", "uploads_not_configured"]);

/** Check a picked file in the browser first, so the user does not wait for a doomed upload. */
export function checkFile(file: File): UploadError | null {
  const bad = checkImageMeta(file);
  return bad === "no_file" ? "unsupported_type" : bad;
}

export async function sendImage<T>(url: string, file: File): Promise<{ data: T } | { error: UploadError }> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch(url, { method: "POST", body }).catch(() => null);
  return readResult<T>(res);
}

export async function sendDelete<T>(url: string): Promise<{ data: T } | { error: UploadError }> {
  return readResult<T>(await fetch(url, { method: "DELETE" }).catch(() => null));
}

async function readResult<T>(res: Response | null): Promise<{ data: T } | { error: UploadError }> {
  const json = await res?.json().catch(() => null);
  if (res?.ok && json) return { data: json as T };
  const code = typeof json?.error === "string" && KNOWN.has(json.error) ? (json.error as UploadError) : "upload_failed";
  return { error: code };
}
