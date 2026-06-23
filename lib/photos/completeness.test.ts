import { describe, expect, it } from "vitest";
import { getPhotoCompletenessStatus } from "@/lib/photos/completeness";
import type { Photo } from "@/lib/types";

function photo(partial: Partial<Photo>): Photo {
  return {
    id: "1",
    url: "https://example.com/a.jpg",
    preview_url: null,
    title: "Test",
    event_id: null,
    tags: [],
    cosplayer: "",
    width: null,
    height: null,
    file_size_bytes: null,
    views: 0,
    downloads: 0,
    vitrine_pinned: false,
    vitrine_order: null,
    vitrine_hidden: false,
    vitrine_included: false,
    album_order: null,
    created_at: new Date().toISOString(),
    ...partial
  };
}

describe("getPhotoCompletenessStatus", () => {
  it("marks complete when cosplayer and visible tag exist", () => {
    expect(getPhotoCompletenessStatus(photo({ cosplayer: "Sayuri", tags: ["Ahri"] }))).toBe("complete");
  });

  it("marks partial when only one field is set", () => {
    expect(getPhotoCompletenessStatus(photo({ cosplayer: "Sayuri" }))).toBe("partial");
    expect(getPhotoCompletenessStatus(photo({ tags: ["Ahri"] }))).toBe("partial");
  });

  it("marks empty when neither is set", () => {
    expect(getPhotoCompletenessStatus(photo({}))).toBe("empty");
  });
});
