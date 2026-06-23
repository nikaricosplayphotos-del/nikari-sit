import { createServiceRoleClient } from "@/lib/supabase/server";
import { findPublicUserByEmail } from "@/lib/auth/userEmailLookup";

export function normalizeAuthEmail(email: string) {
  return email.trim().toLowerCase();
}

const AUTH_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidAuthEmail(email: string) {
  return AUTH_EMAIL_PATTERN.test(normalizeAuthEmail(email));
}

async function authEmailExistsInAuthTable(service: ReturnType<typeof createServiceRoleClient>, normalized: string) {
  const { data: authLookup, error: authLookupError } = await service.rpc("auth_email_exists", {
    check_email: normalized
  });

  if (!authLookupError && authLookup === true) {
    return true;
  }

  const { data, error } = await service.auth.admin.listUsers({ perPage: 1000 });

  if (error) {
    return false;
  }

  return data.users.some((user) => normalizeAuthEmail(user.email ?? "") === normalized);
}

/** Verifica auth.users + public.users (service role — signup é server-side). */
export async function isEmailAlreadyRegistered(email: string): Promise<boolean> {
  const normalized = normalizeAuthEmail(email);

  if (!normalized) {
    return false;
  }

  let service: ReturnType<typeof createServiceRoleClient>;

  try {
    service = createServiceRoleClient();
  } catch {
    return false;
  }

  const profile = await findPublicUserByEmail(normalized);

  if (profile) {
    return true;
  }

  return authEmailExistsInAuthTable(service, normalized);
}

export async function authEmailExistsForEmail(email: string) {
  const normalized = normalizeAuthEmail(email);

  if (!normalized) {
    return false;
  }

  let service: ReturnType<typeof createServiceRoleClient>;

  try {
    service = createServiceRoleClient();
  } catch {
    return false;
  }

  return authEmailExistsInAuthTable(service, normalized);
}
