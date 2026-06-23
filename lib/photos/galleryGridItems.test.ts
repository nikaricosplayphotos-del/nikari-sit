import { describe, expect, it } from "vitest";
import { isLandscapePhoto } from "@/lib/photos/viewerLayout";
import { buildGalleryGridItems, buildGridUnitsFromPhotos, reorderPhotosForGalleryGrid } from "@/lib/photos/galleryGridItems";
import type { Photo } from "@/lib/types";

function mockPhoto(id: string, width: number, height: number): Photo {
  return {
    id,
    url: `https://example.com/${id}.jpg`,
    preview_url: null,
    title: id,
    event_id: null,
    tags: [],
    cosplayer: "Test",
    width,
    height,
    file_size_bytes: 1000,
    vitrine_included: false,
    vitrine_hidden: false,
    vitrine_pinned: false,
    vitrine_order: null,
    album_order: null,
    created_at: "2026-01-01T00:00:00.000Z",
    downloads: 0,
    views: 0
  };
}

describe("reorderPhotosForGalleryGrid", () => {
  it("keeps trailing portraits together before a full-row mobile landscape", () => {
    const portrait = mockPhoto("p1", 1000, 1500);
    const portrait2 = mockPhoto("p2", 1000, 1500);
    const landscape = mockPhoto("l1", 2000, 1200);

    const ordered = reorderPhotosForGalleryGrid([portrait, portrait2, landscape], 3);

    expect(ordered.map((photo) => photo.id)).toEqual(["p1", "p2", "l1"]);
  });

  it("fills a four-column row before placing a two-column landscape on desktop", () => {
    const portrait = mockPhoto("p1", 1000, 1500);
    const portrait2 = mockPhoto("p2", 1000, 1500);
    const landscape = mockPhoto("l1", 2000, 1200);

    const ordered = reorderPhotosForGalleryGrid([portrait, portrait2, landscape], 4);

    expect(ordered.map((photo) => photo.id)).toEqual(["p1", "p2", "l1"]);
  });

  it("renders consecutive landscape photos as separate wide cards", () => {
    const landscapeA = mockPhoto("l1", 2000, 1200);
    const landscapeB = mockPhoto("l2", 2100, 1300);

    const items = buildGalleryGridItems([landscapeA, landscapeB]);

    expect(items).toHaveLength(2);
    expect(items.every((item) => item.kind === "single")).toBe(true);
    expect(items.map((item) => item.photo.id)).toEqual(["l1", "l2"]);
  });

  it("places a portrait before an upcoming landscape when only one column remains", () => {
    const photos = [
      mockPhoto("p1", 1000, 1500),
      mockPhoto("p2", 1000, 1500),
      mockPhoto("l1", 2000, 1200)
    ];

    const ordered = reorderPhotosForGalleryGrid(photos, 3);
    const landscapeIndex = ordered.findIndex((photo) => isLandscapePhoto(photo));
    const portraitBeforeLandscape = ordered[landscapeIndex - 1];

    expect(isLandscapePhoto(portraitBeforeLandscape)).toBe(false);
  });

  it("fills a five-column row before leaving a single-column gap", () => {
    const photos = [
      mockPhoto("p1", 1000, 1500),
      mockPhoto("p2", 1000, 1500),
      mockPhoto("p3", 1000, 1500),
      mockPhoto("p4", 1000, 1500),
      mockPhoto("l1", 2000, 1200)
    ];

    const ordered = reorderPhotosForGalleryGrid(photos, 5);
    const units = buildGridUnitsFromPhotos(ordered, 5);
    let cursor = 0;

    for (const unit of units) {
      expect(unit.span).toBeLessThanOrEqual(5 - cursor);
      cursor += unit.span;
      if (cursor >= 5) {
        cursor = 0;
      }
    }

    expect(ordered.map((photo) => photo.id)).toEqual(["p1", "p2", "p3", "l1", "p4"]);
  });
});
