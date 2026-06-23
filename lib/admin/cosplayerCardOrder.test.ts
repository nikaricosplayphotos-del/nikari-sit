import { describe, expect, it } from "vitest";
import {
  getDefaultCosplayerCardOrder,
  sortCosplayerCardEntries,
  type CosplayerCardEntry
} from "@/lib/admin/cosplayerCardOrder";
import { UNASSIGNED_COSPLAYER_SLUG } from "@/lib/photos/groupPhoto";

const sampleEntries: CosplayerCardEntry[] = [
  {
    id: "alice",
    slug: "alice",
    cosplayer: "Alice",
    photo_count: 3,
    cover_url: null,
    highlight: "default"
  },
  {
    id: UNASSIGNED_COSPLAYER_SLUG,
    slug: UNASSIGNED_COSPLAYER_SLUG,
    cosplayer: "Sem registro",
    photo_count: 10,
    cover_url: null,
    highlight: "unassigned"
  },
  {
    id: "__dash__",
    slug: "__dash__",
    cosplayer: "--",
    photo_count: 2,
    cover_url: null,
    highlight: "placeholder"
  }
];

describe("cosplayerCardOrder", () => {
  it("defaults special albums before regular ones", () => {
    expect(getDefaultCosplayerCardOrder(sampleEntries)).toEqual([
      UNASSIGNED_COSPLAYER_SLUG,
      "__dash__",
      "alice"
    ]);
  });

  it("applies saved order and appends new albums", () => {
    const ordered = sortCosplayerCardEntries(sampleEntries, ["alice", UNASSIGNED_COSPLAYER_SLUG]);

    expect(ordered.map((entry) => entry.id)).toEqual(["alice", UNASSIGNED_COSPLAYER_SLUG, "__dash__"]);
  });
});
