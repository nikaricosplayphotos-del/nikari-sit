import { describe, expect, it } from "vitest";
import {
  COMPARISON_IMAGES_META_ID,
  annotationsForImage,
  getComparisonImages,
  filterVisibleStrokes,
  getDrawableAnnotations,
  mergeImageAnnotations,
  normalizeComparisonAnnotations,
  packComparisonStorage,
  strokeBelongsToImage
} from "./visualComparison";
import type { CosplayAnnotationStroke, CosplayComparisonImage, CosplayVisualComparison } from "./types";

const images: CosplayComparisonImage[] = [
  { id: "ref-a", url: "https://example.com/a.jpg", label: "Referência A" },
  { id: "ref-b", url: "https://example.com/b.jpg", label: "Referência B" }
];

function stroke(id: string, patch: Partial<CosplayAnnotationStroke> = {}): CosplayAnnotationStroke {
  return {
    id,
    tool: "freehand",
    color: "#ff0000",
    points: [0, 0, 10, 10],
    ...patch
  };
}

describe("visualComparison", () => {
  it("reads images from legacy url fields", () => {
    const item = {
      original_image_url: "https://example.com/orig.jpg",
      comparison_image_url: "https://example.com/comp.jpg"
    } as CosplayVisualComparison;

    const result = getComparisonImages(item);
    expect(result).toHaveLength(2);
    expect(result[0]?.id).toBe("original");
    expect(result[1]?.id).toBe("comparison");
  });

  it("reads images packed in annotations meta", () => {
    const packed = packComparisonStorage(images, []);
    const item = {
      annotations: packed,
      original_image_url: null,
      comparison_image_url: null
    } as CosplayVisualComparison;

    expect(getComparisonImages(item)).toEqual(images);
  });

  it("filters drawable annotations and packs meta on save", () => {
    const drawable = [stroke("s1", { imageId: "ref-a" })];
    const packed = packComparisonStorage(images, drawable);

    expect(getDrawableAnnotations(packed)).toEqual(drawable);
    expect(packed.find((item) => item.id === COMPARISON_IMAGES_META_ID)?.note).toBe(JSON.stringify(images));
  });

  it("maps legacy side to imageId", () => {
    const legacy = [
      stroke("old-original", { side: "original" }),
      stroke("old-comparison", { side: "comparison" })
    ];

    const normalized = normalizeComparisonAnnotations(legacy, images);
    expect(normalized[0]?.imageId).toBe("ref-a");
    expect(normalized[1]?.imageId).toBe("ref-b");
  });

  it("merges annotations per image without losing other images", () => {
    const all = [
      stroke("a1", { imageId: "ref-a" }),
      stroke("b1", { imageId: "ref-b" }),
      {
        id: COMPARISON_IMAGES_META_ID,
        tool: "text" as const,
        color: "#000",
        points: [0, 0],
        note: JSON.stringify(images)
      }
    ];

    const merged = mergeImageAnnotations(all, "ref-a", images, [stroke("a2", { imageId: "ref-a" })]);

    expect(annotationsForImage(merged, "ref-a", images)).toHaveLength(1);
    expect(annotationsForImage(merged, "ref-b", images)).toHaveLength(1);
    expect(merged.some((item) => item.id === COMPARISON_IMAGES_META_ID)).toBe(true);
    expect(annotationsForImage(merged, "ref-a", images)[0]?.id).toBe("a2");
  });

  it("resolves strokeBelongsToImage for legacy side", () => {
    const legacyStroke = stroke("legacy", { side: "original" });
    expect(strokeBelongsToImage(legacyStroke, "ref-a", images)).toBe(true);
    expect(strokeBelongsToImage(legacyStroke, "ref-b", images)).toBe(false);
  });

  it("filterVisibleStrokes separates drawings from text and pins", () => {
    const strokes = [
      stroke("draw", { tool: "freehand" }),
      stroke("pin", { tool: "pin", points: [1, 1] }),
      stroke("text", { tool: "text", points: [2, 2], text: "Nota" })
    ];

    expect(filterVisibleStrokes(strokes, { drawingsVisible: false, annotationsVisible: true })).toHaveLength(2);
    expect(filterVisibleStrokes(strokes, { drawingsVisible: true, annotationsVisible: false })).toHaveLength(1);
  });
});
