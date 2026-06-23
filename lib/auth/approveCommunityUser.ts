import { normalizeAuthEmail } from "@/lib/auth/emailRegistration";
import { resolveCommunityDisplayName } from "@/lib/auth/communityDisplayName";
import { confirmAuthUserEmail } from "@/lib/auth/confirmAuthEmail";
import { createClient } from "@/lib/supabase/server";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/serviceRole";

function getServiceRoleClient() {
  try {
    return createServiceRoleSupabaseClient();
  } catch {
    return null;
  }
}

/** Garante perfil público completo ao aprovar — mesmo modelo da comunidade (avatar, nome, favoritos). */
export async function approveCommunityUser(userId: string) {
  const sessionClient = await createClient();
  const serviceRole = getServiceRoleClient();
  const readClient = serviceRole ?? sessionClient;

  const { data: profile, error: profileError } = await readClient
    .from("users")
    .select("id,email,role,display_name,status")
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    throw new Error(profileError.message);
  }

  if (!profile || profile.role === "admin") {
    return;
  }

  let normalizedEmail = normalizeAuthEmail(profile.email ?? "");
  let metadataName: string | null = null;

  if (serviceRole) {
    const { data: authData } = await serviceRole.auth.admin.getUserById(userId);

    if (authData.user) {
      normalizedEmail = normalizeAuthEmail(profile.email ?? authData.user.email ?? "");
      metadataName =
        typeof authData.user.user_metadata?.display_name === "string"
          ? authData.user.user_metadata.display_name
          : null;
    }
  }

  const displayName = resolveCommunityDisplayName(
    profile.display_name,
    metadataName,
    normalizedEmail.split("@")[0]
  );

  const { error: updateError } = await sessionClient
    .from("users")
    .update({
      status: "active",
      display_name: displayName,
      email: normalizedEmail || profile.email
    })
    .eq("id", userId);

  if (updateError) {
    throw new Error(updateError.message);
  }

  if (serviceRole) {
    await confirmAuthUserEmail(userId);
  }
}
