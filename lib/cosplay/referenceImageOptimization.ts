import sharp from "sharp";

export const COSPLAY_REFERENCE_MAX_WIDTH = 720;
export const COSPLAY_REFERENCE_MAX_HEIGHT = 1080;
export const COSPLAY_REFERENCE_WEBP_QUALITY = 82;
export const COSPLAY_REFERENCE_AVIF_QUALITY = 62;

export type OptimizedReferenceImage = {
  buffer: Buffer;
  contentType: "image/webp" | "image/avif";
  extension: "webp" | "avif";
  width: number;
  height: number;
};

export async function optimizeReferenceImageBuffer(input: Buffer): Promise<OptimizedReferenceImage> {
  const base = sharp(input, { failOn: "none" }).rotate().resize({
    width: COSPLAY_REFERENCE_MAX_WIDTH,
    height: COSPLAY_REFERENCE_MAX_HEIGHT,
    fit: "inside",
    withoutEnlargement: true
  });

  const [webpResult, avifResult] = await Promise.all([
    base.clone().webp({ quality: COSPLAY_REFERENCE_WEBP_QUALITY, effort: 4 }).toBuffer({ resolveWithObject: true }),
    base.clone().avif({ quality: COSPLAY_REFERENCE_AVIF_QUALITY, effort: 4 }).toBuffer({ resolveWithObject: true })
  ]);

  if (avifResult.data.length <= webpResult.data.length) {
    return {
      buffer: avifResult.data,
      contentType: "image/avif",
      extension: "avif",
      width: avifResult.info.width,
      height: avifResult.info.height
    };
  }

  return {
    buffer: webpResult.data,
    contentType: "image/webp",
    extension: "webp",
    width: webpResult.info.width,
    height: webpResult.info.height
  };
}
