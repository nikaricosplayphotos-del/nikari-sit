import { describe, expect, it } from "vitest";
import {
  getPhotoFullUrl,
  getPhotoPreviewUrl,
  getPhotoThumbnailUrl,
  hasDedicatedThumbnail
} from "@/lib/photos/urls";

const basePhoto = {
  url: "https://f005.backblazeb2.com/file/nikari/photos/2025-06-12/original.jpg",
  preview_url: "https://f005.backblazeb2.com/file/nikari/photos/previews/2025-06-12/preview.jpg",
  thumbnail_key: "photos/thumbnails/2025-06-12/thumb.jpg"
} as const;

describe("photo image urls", () => {
  it("returns preview url for thumbnail tier (legacy alias)", () => {
    expect(getPhotoThumbnailUrl(basePhoto)).toBe(basePhoto.preview_url);
  });

  it("returns preview url for preview tier", () => {
    expect(getPhotoPreviewUrl(basePhoto)).toBe(basePhoto.preview_url);
  });

  it("returns full original url for lightbox", () => {
    expect(getPhotoFullUrl(basePhoto)).toBe(basePhoto.url);
  });

  it("falls back to preview when thumbnail key is missing", () => {
    expect(
      getPhotoThumbnailUrl({
        url: basePhoto.url,
        preview_url: basePhoto.preview_url,
        thumbnail_key: null
      })
    ).toBe(basePhoto.preview_url);
  });

  it("detects dedicated thumbnail keys", () => {
    expect(hasDedicatedThumbnail(basePhoto)).toBe(true);
    expect(
      hasDedicatedThumbnail({
        ...basePhoto,
        thumbnail_key: "photos/previews/legacy.jpg"
      })
    ).toBe(false);
  });
});
