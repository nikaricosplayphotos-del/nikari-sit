import { describe, expect, it } from "vitest";
import { ALBUM_PAGE_SIZE } from "@/lib/photos/albumPagination";
import { buildAlbumGalleryPages } from "@/lib/photos/albumGalleryPages";
import {
  buildGridUnitsFromPhotos,
  GALLERY_GRID_PACK_COLUMNS
} from "@/lib/photos/galleryGridItems";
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

function pageHasLandscapeRowGap(page: Photo[], columns = GALLERY_GRID_PACK_COLUMNS) {
  const units = buildGridUnitsFromPhotos(page, columns);
  let cursor = 0;

  for (const unit of units) {
    if (unit.span >= 2 && columns - cursor < unit.span && cursor !== 0) {
      return true;
    }

    cursor += unit.span;
    if (cursor >= columns) {
      cursor = 0;
    }
  }

  return false;
}

function pageEndsOnCompleteRow(page: Photo[], columns = GALLERY_GRID_PACK_COLUMNS) {
  const units = buildGridUnitsFromPhotos(page, columns);
  let cursor = 0;

  for (const unit of units) {
    cursor += unit.span;
    if (cursor >= columns) {
      cursor = 0;
    }
  }

  return cursor === 0;
}

describe("buildAlbumGalleryPages", () => {
  it("does not leave landscape row gaps on a single page", () => {
    const photos = Array.from({ length: 39 }, (_, index) => mockPhoto(`p-${index}`, 1000, 1500));
    photos.push(mockPhoto("l-1", 2000, 1200));

    const pages = buildAlbumGalleryPages(photos, 40);

    expect(pages).toHaveLength(1);
    expect(pages[0]?.some((photo) => photo.id === "l-1")).toBe(true);
    expect(pageHasLandscapeRowGap(pages[0] ?? [])).toBe(false);
  });

  it("keeps each page free of landscape row gaps", () => {
    const photos = [
      ...Array.from({ length: 38 }, (_, index) => mockPhoto(`p-${index}`, 1000, 1500)),
      mockPhoto("p-38", 1000, 1500),
      mockPhoto("p-39", 1000, 1500),
      mockPhoto("l-40", 2000, 1200),
      mockPhoto("p-41", 1000, 1500)
    ];

    const pages = buildAlbumGalleryPages(photos, 40);

    for (const page of pages) {
      expect(pageHasLandscapeRowGap(page)).toBe(false);
    }
  });

  it("ends non-final pages on complete grid rows", () => {
    const photos = [
      ...Array.from({ length: ALBUM_PAGE_SIZE }, (_, index) => mockPhoto(`p-${index}`, 1000, 1500)),
      mockPhoto("l-tail", 2000, 1200),
      ...Array.from({ length: ALBUM_PAGE_SIZE }, (_, index) => mockPhoto(`p-tail-${index}`, 1000, 1500))
    ];

    const pages = buildAlbumGalleryPages(photos, ALBUM_PAGE_SIZE);

    expect(pages.length).toBeGreaterThan(1);
    for (const page of pages.slice(0, -1)) {
      expect(pageEndsOnCompleteRow(page)).toBe(true);
      expect(pageHasLandscapeRowGap(page)).toBe(false);
    }
  });
});
