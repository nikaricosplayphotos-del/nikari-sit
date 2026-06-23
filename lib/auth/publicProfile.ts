import { normalizeAuthEmail } from "@/lib/auth/emailRegistration";
import { findPublicUserByEmail } from "@/lib/auth/userEmailLookup";
import { resolveCommunityDisplayName } from "@/lib/auth/communityDisplayName";
import {
  isSoleAdminEmail,
  roleForAuthEmail,
  shouldDemoteUnauthorizedAdmin,
  statusForAuthEmail
} from "@/lib/auth/soleAdmin";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/serviceRole";
import type { UserAccountStatus } from "@/lib/types";

type EnsurePublicUserProfileInput = {
  id: string;
  email: string;
  displayName?: string | null;
  status?: UserAccountStatus;
};

export async function ensurePublicUserProfile(input: EnsurePublicUserProfileInput) {
  const normalizedEmail = normalizeAuthEmail(input.email);

  if (!normalizedEmail) {
    throw new Error("Email inválido.");
  }

  let service: ReturnType<typeof createServiceRoleSupabaseClient>;

  try {
    service = createServiceRoleSupabaseClient();
  } catch {
    return false;
  }

  const displayName = resolveCommunityDisplayName(input.displayName, normalizedEmail.split("@")[0]);
  const role = roleForAuthEmail(normalizedEmail);
  const status = input.status ?? statusForAuthEmail(normalizedEmail);

  const { data: existingById } = await service
    .from("users")
    .select("id,email,display_name,status,role")
    .eq("id", input.id)
    .maybeSingle();

  if (existingById) {
    if (shouldDemoteUnauthorizedAdmin(existingById.email, existingById.role)) {
      const { error } = await service
        .from("users")
        .update({ role: "user", status: "pending", email: normalizedEmail })
        .eq("id", input.id);

      if (error) {
        throw new Error(error.message);
      }

      return true;
    }

    if (isSoleAdminEmail(normalizedEmail)) {
      const { error } = await service
        .from("users")
        .update({
          email: normalizedEmail,
          role: "admin",
          status: "active",
          display_name: existingById.display_name?.trim() || displayName
        })
        .eq("id", input.id);

      if (error) {
        throw new Error(error.message);
      }

      return true;
    }

    const { error } = await service
      .from("users")
      .update({
        email: normalizedEmail,
        display_name: existingById.display_name?.trim() || displayName
      })
      .eq("id", input.id);

    if (error) {
      throw new Error(error.message);
    }

    return true;
  }

  const existingByEmail = await findPublicUserByEmail(normalizedEmail);

  if (existingByEmail && existingByEmail.id !== input.id) {
    throw new Error("email_already_registered");
  }

  const { error } = await service.from("users").insert({
    id: input.id,
    email: normalizedEmail,
    role,
    display_name: displayName,
    status
  });

  if (error) {
    throw new Error(error.message);
  }

  return true;
}
