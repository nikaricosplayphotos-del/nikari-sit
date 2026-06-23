import { normalizeAuthEmail } from "@/lib/auth/emailRegistration";
import type { UserAccountStatus, UserRole } from "@/lib/types";

export const SOLE_ADMIN_EMAIL = "matteuseloipessoal@gmail.com";

export function isSoleAdminEmail(email: string) {
  return normalizeAuthEmail(email) === SOLE_ADMIN_EMAIL;
}

export function roleForAuthEmail(email: string): UserRole {
  return isSoleAdminEmail(email) ? "admin" : "user";
}

export function statusForAuthEmail(email: string): UserAccountStatus {
  return isSoleAdminEmail(email) ? "active" : "pending";
}

export function shouldDemoteUnauthorizedAdmin(email: string, role: string) {
  return role === "admin" && !isSoleAdminEmail(email);
}
