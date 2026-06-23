import { describe, expect, it } from "vitest";
import { formatMaintenanceDuration, formatMaintenanceStartedAt } from "@/lib/maintenance/format";

describe("maintenance format", () => {
  it("formats started at in pt-BR", () => {
    const value = formatMaintenanceStartedAt("2026-06-17T15:30:00.000Z", "pt-BR");
    expect(value).toBeTruthy();
  });

  it("formats short durations", () => {
    const now = new Date("2026-06-17T16:00:00.000Z").getTime();
    expect(formatMaintenanceDuration("2026-06-17T15:59:30.000Z", now)).toBe("menos de 1 minuto");
    expect(formatMaintenanceDuration("2026-06-17T15:45:00.000Z", now)).toBe("15 minutos");
  });

  it("formats hours and days", () => {
    const now = new Date("2026-06-17T18:30:00.000Z").getTime();
    expect(formatMaintenanceDuration("2026-06-17T16:00:00.000Z", now)).toBe("2h 30min");
    expect(formatMaintenanceDuration("2026-06-15T16:00:00.000Z", now)).toBe("2d 2h");
  });
});
