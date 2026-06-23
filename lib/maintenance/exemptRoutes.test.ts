import { describe, expect, it } from "vitest";
import {
  isAdminMaintenanceLogin,
  isMaintenanceExemptApi,
  isMaintenanceExemptPage,
  isMaintenanceExemptRoute
} from "@/lib/maintenance/exemptRoutes";

describe("maintenance exempt routes", () => {
  it("allows maintenance page only", () => {
    expect(isMaintenanceExemptPage("/maintenance")).toBe(true);
    expect(isMaintenanceExemptPage("/login")).toBe(false);
    expect(isMaintenanceExemptPage("/login/forgot")).toBe(false);
    expect(isMaintenanceExemptPage("/")).toBe(false);
    expect(isMaintenanceExemptPage("/admin")).toBe(false);
  });

  it("allows admin login only during maintenance", () => {
    expect(isAdminMaintenanceLogin("/login", "/admin")).toBe(true);
    expect(isAdminMaintenanceLogin("/login", "/admin/usuarios")).toBe(true);
    expect(isAdminMaintenanceLogin("/login", "/")).toBe(false);
    expect(isAdminMaintenanceLogin("/login", "")).toBe(false);
    expect(isAdminMaintenanceLogin("/maintenance", "/admin")).toBe(false);
  });

  it("allows all auth api routes", () => {
    expect(isMaintenanceExemptApi("/api/auth/me")).toBe(true);
    expect(isMaintenanceExemptApi("/api/auth/presence")).toBe(true);
    expect(isMaintenanceExemptApi("/api/auth/session")).toBe(true);
    expect(isMaintenanceExemptApi("/api/favorites")).toBe(false);
  });

  it("routes api vs page correctly", () => {
    expect(isMaintenanceExemptRoute("/maintenance")).toBe(true);
    expect(isMaintenanceExemptRoute("/login")).toBe(false);
    expect(isMaintenanceExemptRoute("/api/auth/me")).toBe(true);
    expect(isMaintenanceExemptRoute("/api/admin/users")).toBe(false);
  });
});
