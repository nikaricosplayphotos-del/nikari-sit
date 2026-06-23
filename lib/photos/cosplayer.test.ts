import { describe, expect, it } from "vitest";
import { cosplayerToSlug, cosplayersMatch, hasAssignedCosplayer, isAdminOnlyCosplayerSlug, PLACEHOLDER_COSPLAYER_NAME, PLACEHOLDER_COSPLAYER_SLUG } from "@/lib/photos/cosplayer";

describe("cosplayerToSlug", () => {
  it("normalizes handles and names", () => {
    expect(cosplayerToSlug("@Sayuri.Cos")).toBe("sayuri-cos");
    expect(cosplayerToSlug("  Grupo  ")).toBe("grupo");
    expect(cosplayerToSlug(PLACEHOLDER_COSPLAYER_NAME)).toBe(PLACEHOLDER_COSPLAYER_SLUG);
    expect(cosplayerToSlug(PLACEHOLDER_COSPLAYER_SLUG)).toBe(PLACEHOLDER_COSPLAYER_SLUG);
  });
});

describe("hasAssignedCosplayer", () => {
  it("treats placeholder as empty", () => {
    expect(hasAssignedCosplayer("")).toBe(false);
    expect(hasAssignedCosplayer(PLACEHOLDER_COSPLAYER_NAME)).toBe(false);
    expect(hasAssignedCosplayer("Suzuya")).toBe(true);
  });
});

describe("isAdminOnlyCosplayerSlug", () => {
  it("marks the placeholder album as admin-only", () => {
    expect(isAdminOnlyCosplayerSlug(PLACEHOLDER_COSPLAYER_SLUG)).toBe(true);
    expect(isAdminOnlyCosplayerSlug(PLACEHOLDER_COSPLAYER_NAME)).toBe(true);
    expect(isAdminOnlyCosplayerSlug("sayuri-cos")).toBe(false);
  });
});

describe("cosplayersMatch", () => {
  it("compares case-insensitively", () => {
    expect(cosplayersMatch("Sayuri", "sayuri")).toBe(true);
    expect(cosplayersMatch("Sayuri", "Maria")).toBe(false);
  });
});
