import sharp from "sharp";
import { describe, expect, it } from "vitest";
import {
  COSPLAY_REFERENCE_MAX_HEIGHT,
  COSPLAY_REFERENCE_MAX_WIDTH,
  optimizeReferenceImageBuffer
} from "./referenceImageOptimization";

describe("optimizeReferenceImageBuffer", () => {
  it("redimensiona mantendo proporção dentro dos limites", async () => {
    const source = await sharp({
      create: {
        width: 4000,
        height: 3000,
        channels: 3,
        background: { r: 120, g: 80, b: 200 }
      }
    })
      .jpeg()
      .toBuffer();

    const optimized = await optimizeReferenceImageBuffer(source);

    expect(optimized.width).toBeLessThanOrEqual(COSPLAY_REFERENCE_MAX_WIDTH);
    expect(optimized.height).toBeLessThanOrEqual(COSPLAY_REFERENCE_MAX_HEIGHT);
    expect(optimized.width / optimized.height).toBeCloseTo(4000 / 3000, 2);
    expect(["image/webp", "image/avif"]).toContain(optimized.contentType);
    expect(optimized.buffer.byteLength).toBeLessThan(source.byteLength);
  });

  it("não amplia imagens menores que o limite", async () => {
    const source = await sharp({
      create: {
        width: 640,
        height: 480,
        channels: 3,
        background: { r: 20, g: 180, b: 90 }
      }
    })
      .png()
      .toBuffer();

    const optimized = await optimizeReferenceImageBuffer(source);

    expect(optimized.width).toBe(640);
    expect(optimized.height).toBe(480);
  });
});
