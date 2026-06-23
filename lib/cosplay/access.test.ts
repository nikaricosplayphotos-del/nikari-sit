import { describe, expect, it } from "vitest";
import { canAccessCosplayManager, isCosplayOwnerSlug } from "./access";

describe("cosplay access", () => {
  it("identifies sayuri-lly slug", () => {
    expect(isCosplayOwnerSlug("sayuri-lly")).toBe(true);
    expect(isCosplayOwnerSlug("Sayuri-Lly")).toBe(true);
    expect(isCosplayOwnerSlug("other")).toBe(false);
  });

  it("allows admin", () => {
    expect(canAccessCosplayManager({ role: "admin", status: "active", linked_cosplayer_slug: null })).toBe(true);
  });

  it("allows linked sayuri-lly user", () => {
    expect(canAccessCosplayManager({ role: "user", status: "active", linked_cosplayer_slug: "sayuri-lly" })).toBe(true);
  });

  it("denies other authenticated users", () => {
    expect(canAccessCosplayManager({ role: "user", status: "active", linked_cosplayer_slug: "other-cos" })).toBe(false);
    expect(canAccessCosplayManager(null)).toBe(false);
  });
});
