const PREVIEW_MAX_SIZE = 112;

export async function createImagePreview(file: File): Promise<string> {
  if (typeof createImageBitmap !== "function") {
    return URL.createObjectURL(file);
  }

  try {
    const bitmap = await createImageBitmap(file, {
      resizeWidth: PREVIEW_MAX_SIZE,
      resizeHeight: PREVIEW_MAX_SIZE,
      resizeQuality: "medium"
    });
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");

    if (!context) {
      bitmap.close();
      return URL.createObjectURL(file);
    }

    context.drawImage(bitmap, 0, 0);
    bitmap.close();

    return canvas.toDataURL("image/jpeg", 0.72);
  } catch {
    return URL.createObjectURL(file);
  }
}

export function revokeImagePreview(url: string) {
  if (url.startsWith("blob:")) {
    URL.revokeObjectURL(url);
  }
}
