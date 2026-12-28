/**
 * Same Cloudinary image, resized on delivery, in the best format the browser takes.
 * `fill` crops to the box around the most interesting part (faces first); `limit` only shrinks.
 * Safe in client and server code.
 */
export function imageVariant(url: string, width: number, height = width, crop: "fill" | "limit" = "fill") {
  const t = crop === "fill" ? `c_fill,g_auto,w_${width},h_${height}` : `c_limit,w_${width},h_${height}`;
  return url.replace("/image/upload/", `/image/upload/${t},f_auto,q_auto/`);
}
