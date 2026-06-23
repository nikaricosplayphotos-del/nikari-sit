import { normalizeAuthEmail } from "@/lib/auth/emailRegistration";
import { findPublicUserByEmail, type PublicUserEmailRow } from "@/lib/auth/userEmailLookup";
import {
  isSoleAdminEmail,
  roleForAuthEmail,
  shouldDemoteUnauthorizedAdmin,
  statusForAuthEmail
} from "@/lib/auth/soleAdmin";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/serviceRole";
import type { UserAccountStatus } from "@/lib/types";

export type RepairAuthUserResult = {
  repaired: boolean;
  reason:
    | "service_role_missing"
    | "no_auth_user"
    | "removed_phantom_profile"
    | "created_profile"
    | "replaced_stale_profile"
    | "fixed_role"
    | "updated_email"
    | "already_synced"
    | "unresolvable_conflict";
  authUserId?: string;
  profileStatus?: UserAccountStatus;
};

async function getServiceClient() {
  try {
    return createServiceRoleSupabaseClient();
  } catch {
    return null;
  }
}

async function findAuthUserIdByEmail(service: ReturnType<typeof createServiceRoleSupabaseClient>, email: string) {
  const { data: authUserId, error } = await service.rpc("auth_user_id_by_email", {
    check_email: email
  });

  if (!error && typeof authUserId === "string" && authUserId.length > 0) {
    return authUserId;
  }

  const { data, error: listError } = await service.auth.admin.listUsers({ perPage: 1000 });

  if (listError) {
    return null;
  }

  const match = data.users.find((user) => normalizeAuthEmail(user.email ?? "") === email);

  return match?.id ?? null;
}

async function findPublicUserById(service: ReturnType<typeof createServiceRoleSupabaseClient>, userId: string) {
  const { data, error } = await service
    .from("users")
    .select("id,email,status,role,display_name")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data as PublicUserEmailRow;
}

async function authUserExists(
  service: ReturnType<typeof createServiceRoleSupabaseClient>,
  userId: string
) {
  const { data, error } = await service.auth.admin.getUserById(userId);

  return !error && Boolean(data.user);
}

async function readAuthDisplayName(
  service: ReturnType<typeof createServiceRoleSupabaseClient>,
  authUserId: string
) {
  const { data: authUser } = await service.auth.admin.getUserById(authUserId);

  return typeof authUser.user?.user_metadata?.display_name === "string"
    ? authUser.user.user_metadata.display_name
    : null;
}

async function createPublicProfile(
  service: ReturnType<typeof createServiceRoleSupabaseClient>,
  input: { id: string; email: string; displayName?: string | null }
) {
  const normalizedEmail = normalizeAuthEmail(input.email);
  const displayName = input.displayName?.trim() || normalizedEmail.split("@")[0];

  const { error } = await service.from("users").insert({
    id: input.id,
    email: normalizedEmail,
    role: roleForAuthEmail(normalizedEmail),
    display_name: displayName,
    status: statusForAuthEmail(normalizedEmail)
  });

  if (error) {
    throw new Error(error.message);
  }
}

async function demoteUnauthorizedAdmin(
  service: ReturnType<typeof createServiceRoleSupabaseClient>,
  profile: PublicUserEmailRow
) {
  const { error } = await service
    .from("users")
    .update({ role: "user", status: "pending" })
    .eq("id", profile.id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function repairAuthUserByEmail(email: string): Promise<RepairAuthUserResult> {
  const normalized = normalizeAuthEmail(email);

  if (!normalized) {
    return { repaired: false, reason: "no_auth_user" };
  }

  const service = await getServiceClient();

  if (!service) {
    return { repaired: false, reason: "service_role_missing" };
  }

  const authUserId = await findAuthUserIdByEmail(service, normalized);
  const profileByEmail = await findPublicUserByEmail(normalized);

  if (!authUserId) {
    if (profileByEmail && !isSoleAdminEmail(profileByEmail.email)) {
      const { error } = await service.from("users").delete().eq("id", profileByEmail.id);

      if (!error) {
        return { repaired: true, reason: "removed_phantom_profile" };
      }
    }

    return { repaired: false, reason: "no_auth_user" };
  }

  const profileById = await findPublicUserById(service, authUserId);

  if (!profileById) {
    if (profileByEmail && profileByEmail.id !== authUserId) {
      const staleIdStillInAuth = await authUserExists(service, profileByEmail.id);

      if (staleIdStillInAuth) {
        return { repaired: false, reason: "unresolvable_conflict", authUserId };
      }

      const { error: deleteError } = await service.from("users").delete().eq("id", profileByEmail.id);

      if (deleteError) {
        return { repaired: false, reason: "unresolvable_conflict", authUserId };
      }
    }

    const displayName = await readAuthDisplayName(service, authUserId);

    await createPublicProfile(service, {
      id: authUserId,
      email: normalized,
      displayName
    });

    return {
      repaired: true,
      reason: "created_profile",
      authUserId,
      profileStatus: statusForAuthEmail(normalized)
    };
  }

  if (shouldDemoteUnauthorizedAdmin(profileById.email, profileById.role)) {
    await demoteUnauthorizedAdmin(service, profileById);

    return { repaired: true, reason: "fixed_role", authUserId, profileStatus: "pending" };
  }

  if (normalizeAuthEmail(profileById.email) !== normalized) {
    const { error } = await service.from("users").update({ email: normalized }).eq("id", authUserId);

    if (error) {
      throw new Error(error.message);
    }

    return {
      repaired: true,
      reason: "updated_email",
      authUserId,
      profileStatus: profileById.status as UserAccountStatus
    };
  }

  if (profileByEmail && profileByEmail.id !== authUserId) {
    const staleIdStillInAuth = await authUserExists(service, profileByEmail.id);

    if (staleIdStillInAuth) {
      return { repaired: false, reason: "unresolvable_conflict", authUserId };
    }

    const { error: deleteError } = await service.from("users").delete().eq("id", profileByEmail.id);

    if (deleteError) {
      return { repaired: false, reason: "unresolvable_conflict", authUserId };
    }

    return {
      repaired: true,
      reason: "replaced_stale_profile",
      authUserId,
      profileStatus: profileById.status as UserAccountStatus
    };
  }

  return {
    repaired: false,
    reason: "already_synced",
    authUserId,
    profileStatus: profileById.status as UserAccountStatus
  };
}

export async function syncOrphanedAuthUsers() {
  const service = await getServiceClient();

  if (!service) {
    return 0;
  }

  const { data, error } = await service.auth.admin.listUsers({ perPage: 1000 });

  if (error || !data.users.length) {
    return 0;
  }

  let synced = 0;

  for (const authUser of data.users) {
    if (!authUser.email || !authUser.id) {
      continue;
    }

    const normalizedEmail = normalizeAuthEmail(authUser.email);

    if (!normalizedEmail) {
      continue;
    }

    try {
      const profileById = await findPublicUserById(service, authUser.id);

      if (!profileById) {
        const displayName = await readAuthDisplayName(service, authUser.id);

        await createPublicProfile(service, {
          id: authUser.id,
          email: normalizedEmail,
          displayName
        });
        synced += 1;
        continue;
      }

      if (shouldDemoteUnauthorizedAdmin(profileById.email, profileById.role)) {
        await demoteUnauthorizedAdmin(service, profileById);
        synced += 1;
        continue;
      }

      const repair = await repairAuthUserByEmail(normalizedEmail);

      if (repair.repaired) {
        synced += 1;
      }
    } catch (syncError) {
      console.error(`syncOrphanedAuthUsers failed for ${authUser.email}:`, syncError);
    }
  }

  return synced;
}

async function getProfileByEmail(email: string) {
  return findPublicUserByEmail(email);
}

export async function resolveSignupEmailConflict(email: string) {
  await repairAuthUserByEmail(email);
  return getProfileByEmail(email);
}
