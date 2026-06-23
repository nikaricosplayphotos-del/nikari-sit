import { describe, expect, it } from "vitest";
import { moveSelectedIdsBlock } from "@/components/admin/SortablePhotoGrid";
import { reorderPhotosByIds, sortPhotosByAlbumOrder } from "@/lib/photos/albumOrder";
import type { Photo } from "@/lib/types";

function photo(id: string, albumOrder: number | null, createdAt: string): Photo {
  return {
    id,
    url: `https://example.com/${id}.jpg`,
    preview_url: null,
    title: id,
    event_id: "event-1",
    tags: [],
    cosplayer: "Test",
    width: null,
    height: null,
    file_size_bytes: null,
    views: 0,
    downloads: 0,
    vitrine_pinned: false,
    vitrine_order: null,
    vitrine_hidden: false,
    vitrine_included: false,
    album_order: albumOrder,
    created_at: createdAt,
    events: null
  };
}

describe("moveSelectedIdsBlock", () => {
  const orderedIds = ["a", "b", "c", "d", "e"];

  it("moves selected block to the end", () => {
    const selected = new Set(["b", "c"]);
    expect(moveSelectedIdsBlock(orderedIds, selected, "end")).toEqual(["a", "d", "e", "b", "c"]);
  });

  it("moves selected block to the start", () => {
    const selected = new Set(["b", "c"]);
    expect(moveSelectedIdsBlock(orderedIds, selected, "start")).toEqual(["b", "c", "a", "d", "e"]);
  });
});

describe("reorderPhotosByIds", () => {
  it("updates album_order so sortPhotosByAlbumOrder matches the new order", () => {
    const photos = [
      photo("a", 10, "2024-01-01T00:00:00.000Z"),
      photo("b", 20, "2024-01-02T00:00:00.000Z"),
      photo("c", 30, "2024-01-03T00:00:00.000Z"),
      photo("d", 40, "2024-01-04T00:00:00.000Z")
    ];

    const nextIds = moveSelectedIdsBlock(
      photos.map((item) => item.id),
      new Set(["b", "c"]),
      "end"
    );
    const reordered = reorderPhotosByIds(photos, nextIds);
    const sorted = sortPhotosByAlbumOrder(reordered.filter((item) => nextIds.includes(item.id)));

    expect(sorted.map((item) => item.id)).toEqual(["a", "d", "b", "c"]);
    expect(sorted.map((item) => item.album_order)).toEqual([10, 20, 30, 40]);
  });
});
