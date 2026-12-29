/**
 * Otimizador de imagens client-side (P0 — proteção do limite de 1 GB Storage
 * e 5 GB Egress/mês do plano Supabase Free).
 * - Converte PNG/JPG/WebP para WebP redimensionado via <canvas> antes do upload.
 * - Minifica arquivos SVG mantendo qualidade vetorial intacta.
 */

export async function optimizeImageToWebp(
  file,
  { maxWidth = 1280, maxHeight = 1280, quality = 0.82 } = {}
) {
  if (!file || file.type === "image/svg+xml" || file.type === "image/gif") {
    return file;
  }

  if (typeof document === "undefined" || typeof createImageBitmap !== "function") {
    return file;
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file;
  }

  try {
    const scale = Math.min(
      1,
      maxWidth / bitmap.width,
      maxHeight / bitmap.height
    );
    const targetW = Math.max(1, Math.round(bitmap.width * scale));
    const targetH = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(bitmap, 0, 0, targetW, targetH);

    const blob = await new Promise((resolve) =>
      canvas.toBlob((result) => resolve(result), "image/webp", quality)
    );

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
    return new File([blob], `${baseName}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });
  } finally {
    bitmap.close();
  }
}

export async function minifySvgFile(file) {
  if (!file || file.type !== "image/svg+xml") return file;
  try {
    const raw = await file.text();
    const compact = raw
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/\s+/g, " ")
      .replace(/>\s+</g, "><")
      .trim();
    return new File([compact], file.name, {
      type: "image/svg+xml",
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}
