const IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/heic",
  "image/heif",
  "image/gif"
]);
const PDF_MIMES = new Set(["application/pdf"]);
const STL_MIMES = new Set(["model/stl", "application/sla", "application/octet-stream"]);

const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "avif", "heic", "heif", "gif"]);
const PDF_EXTENSIONS = new Set(["pdf"]);
const STL_EXTENSIONS = new Set(["stl"]);

export const COSPLAY_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const COSPLAY_REFERENCE_SOURCE_MAX_BYTES = 25 * 1024 * 1024;
export const COSPLAY_PDF_STL_MAX_BYTES = 50 * 1024 * 1024;

export type CosplayUploadKind = "image" | "pdf" | "stl";

function fileExtension(name: string) {
  return name.split(".").pop()?.toLowerCase() ?? "";
}

export function detectCosplayUploadKind(file: File): CosplayUploadKind | null {
  const mime = file.type.toLowerCase();
  const ext = fileExtension(file.name);

  if (IMAGE_MIMES.has(mime) || IMAGE_EXTENSIONS.has(ext)) {
    return "image";
  }

  if (PDF_MIMES.has(mime) || PDF_EXTENSIONS.has(ext)) {
    return "pdf";
  }

  if (STL_MIMES.has(mime) || STL_EXTENSIONS.has(ext)) {
    if (STL_EXTENSIONS.has(ext) || mime === "model/stl" || mime === "application/sla") {
      return "stl";
    }
  }

  return null;
}

export function validateCosplayUpload(file: File): { ok: true; kind: CosplayUploadKind } | { ok: false; error: string } {
  const kind = detectCosplayUploadKind(file);

  if (!kind) {
    return {
      ok: false,
      error: "Tipo de arquivo não permitido. Use JPEG, PNG, WebP, PDF ou STL."
    };
  }

  const maxBytes = kind === "image" ? COSPLAY_IMAGE_MAX_BYTES : COSPLAY_PDF_STL_MAX_BYTES;
  const maxLabel = kind === "image" ? "10MB" : "50MB";

  if (file.size > maxBytes) {
    return {
      ok: false,
      error: `Arquivo excede o limite de ${maxLabel}.`
    };
  }

  return { ok: true, kind };
}

export function validateCosplayReferenceUpload(
  file: File
): { ok: true; kind: "image" } | { ok: false; error: string } {
  const kind = detectCosplayUploadKind(file);

  if (kind !== "image") {
    return {
      ok: false,
      error: "Tipo de arquivo não permitido. Use JPEG, PNG, WebP, HEIC, AVIF ou GIF."
    };
  }

  if (file.size > COSPLAY_REFERENCE_SOURCE_MAX_BYTES) {
    return {
      ok: false,
      error: "Arquivo excede o limite de 25MB antes da otimização."
    };
  }

  return { ok: true, kind: "image" };
}
