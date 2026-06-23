import sharp from "sharp";

type CreateImageVariantBufferOptions = {
  maxSide: number;
  quality: number;
};

export async function createImageVariantBuffer(input: Buffer, options: CreateImageVariantBufferOptions) {
  return sharp(input)
    .rotate()
    .resize({
      width: options.maxSide,
      height: options.maxSide,
      fit: "inside",
      withoutEnlargement: true
    })
    .jpeg({
      quality: options.quality,
      mozjpeg: true
    })
    .toBuffer();
}
