import sharp from "sharp";

export type ImageMetadata = {
  width: number | null;
  height: number | null;
  file_size_bytes: number;
};

export async function extractImageMetadata(bytes: Buffer): Promise<ImageMetadata> {
  const metadata = await sharp(bytes).metadata();

  return {
    width: metadata.width ?? null,
    height: metadata.height ?? null,
    file_size_bytes: bytes.byteLength
  };
}
