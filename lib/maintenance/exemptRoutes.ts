const MAINTENANCE_EXEMPT_PAGE_PREFIXES = ["/maintenance"] as const;
const MAINTENANCE_EXEMPT_API_PREFIXES = ["/api/auth"] as const;

export function isMaintenanceExemptPage(pathname: string) {
  return MAINTENANCE_EXEMPT_PAGE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function isMaintenanceExemptApi(pathname: string) {
  return MAINTENANCE_EXEMPT_API_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function isAdminMaintenanceLogin(pathname: string, redirectTo: string) {
  return pathname === "/login" && redirectTo.startsWith("/admin");
}

export function isMaintenanceExemptRoute(pathname: string) {
  if (pathname.startsWith("/api/")) {
    return isMaintenanceExemptApi(pathname);
  }

  return isMaintenanceExemptPage(pathname);
}
