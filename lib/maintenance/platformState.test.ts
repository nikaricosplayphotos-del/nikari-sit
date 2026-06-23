import { describe, expect, it } from "vitest";
import {
  PlatformAvailabilityState,
  getNextMaintenanceEnabled,
  isMaintenanceState,
  resolvePlatformState,
} from "@/lib/maintenance/platformState";

describe("resolvePlatformState", () => {
  it("returns ACTIVE when maintenance is disabled", () => {
    expect(resolvePlatformState(false)).toBe(PlatformAvailabilityState.ACTIVE);
  });

  it("returns MAINTENANCE when maintenance is enabled", () => {
    expect(resolvePlatformState(true)).toBe(PlatformAvailabilityState.MAINTENANCE);
  });
});

describe("isMaintenanceState", () => {
  it("identifies maintenance state", () => {
    expect(isMaintenanceState(PlatformAvailabilityState.MAINTENANCE)).toBe(true);
    expect(isMaintenanceState(PlatformAvailabilityState.ACTIVE)).toBe(false);
  });
});

describe("getNextMaintenanceEnabled", () => {
  it("enables maintenance from ACTIVE", () => {
    expect(getNextMaintenanceEnabled(PlatformAvailabilityState.ACTIVE)).toBe(true);
  });

  it("disables maintenance from MAINTENANCE", () => {
    expect(getNextMaintenanceEnabled(PlatformAvailabilityState.MAINTENANCE)).toBe(false);
  });
});
