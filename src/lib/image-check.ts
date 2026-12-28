/**
 * Upload checks for user images. No server-only imports, so the browser and tests can use it too.
 * Every upload is also re-encoded to WebP by Cloudinary, which drops anything hidden in the file.
 */

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_IMAGE_MB = MAX_IMAGE_BYTES / 1024 / 1024;

const TYPES = {
  jpeg: { mime: "image/jpeg", ext: ["jpg", "jpeg"] },
  png: { mime: "image/png", ext: ["png"] },
  webp: { mime: "image/webp", ext: ["webp"] },
} as const;
export type ImageType = keyof typeof TYPES;

export const ACCEPT = Object.values(TYPES).map((t) => t.mime).join(",");

/** Real image type from the file's first bytes; the browser's Content-Type and the file name can lie. */
export function sniffImageType(bytes: Uint8Array): ImageType | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((b, i) => bytes[i] === b)) return "png";
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  return null;
}

// Markup or code inside an "image" means a polyglot file built to run in a browser or on a server.
const UNSAFE = ["<script", "<?php", "<?=", "<html", "<svg", "<iframe", "<body", "javascript:", "onerror=", "onload="];

function hasUnsafeText(bytes: Uint8Array) {
  // latin1 maps each byte to one char, so offsets and binary data survive.
  const text = new TextDecoder("latin1").decode(bytes).toLowerCase();
  return UNSAFE.some((needle) => text.includes(needle));
}

export type ImageCheckError = "no_file" | "file_too_large" | "unsupported_type";

/** Cheap checks on name, declared type and size. The browser runs these before sending. */
export function checkImageMeta(file: { name: string; type: string; size: number }): ImageCheckError | null {
  if (file.size === 0) return "no_file";
  if (file.size > MAX_IMAGE_BYTES) return "file_too_large";
  const ext = file.name.toLowerCase().split(".").pop() ?? "";
  const known = Object.values(TYPES).find((t) => t.mime === file.type);
  if (!known || !(known.ext as readonly string[]).includes(ext)) return "unsupported_type";
  return null;
}

/** Full check on the server: the above, plus the bytes must really be that image type and hold no markup. */
export function checkImage(file: { name: string; type: string; size: number }, bytes: Uint8Array): ImageCheckError | null {
  const meta = checkImageMeta(file);
  if (meta) return meta;
  if (bytes.length !== file.size || bytes.length > MAX_IMAGE_BYTES) return "file_too_large";
  const real = sniffImageType(bytes);
  if (!real || TYPES[real].mime !== file.type) return "unsupported_type";
  if (hasUnsafeText(bytes)) return "unsupported_type";
  return null;
}
