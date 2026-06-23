import type { UserAccountStatus } from "@/lib/types";
import { normalizeAuthEmail } from "./emailRegistration";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/serviceRole";

export type PublicUserEmailRow = {
  id: string;
  email: string;
  status: UserAccountStatus;
  role: string;
  display_name: string | null;
};

export async function findPublicUserByEmail(email: string) {
  const normalized = normalizeAuthEmail(email);

  if (!normalized) {
    return null;
  }

  let service: ReturnType<typeof createServiceRoleSupabaseClient>;

  try {
    service = createServiceRoleSupabaseClient();
  } catch {
    return null;
  }

  const { data: exactMatch } = await service
    .from("users")
    .select("id,email,status,role,display_name")
    .eq("email", normalized)
    .maybeSingle();

  if (exactMatch) {
    return exactMatch as PublicUserEmailRow;
  }

  const { data: insensitiveMatches, error } = await service
    .from("users")
    .select("id,email,status,role,display_name")
    .ilike("email", normalized)
    .limit(1);

  if (error || !insensitiveMatches?.length) {
    return null;
  }

  return insensitiveMatches[0] as PublicUserEmailRow;
}
