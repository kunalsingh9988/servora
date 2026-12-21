/**
 * Compress a user-uploaded photo client-side: longest edge capped, re-encoded
 * as WebP. A 4MB phone shot lands around 30–80KB — small enough to persist in
 * the demo workspace store and fast on guest connections. The production path
 * will upload originals to object storage instead.
 */
export async function compressImage(
  file: File,
  maxEdge = 640,
  quality = 0.72,
): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unsupported");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  return canvas.toDataURL("image/webp", quality);
}
