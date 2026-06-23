import { createServiceRoleSupabaseClient } from "@/lib/supabase/serviceRole";

/** Confirma o e-mail no Supabase Auth para permitir login com senha. */
export async function confirmAuthUserEmail(userId: string) {
  try {
    const service = createServiceRoleSupabaseClient();
    const { error } = await service.auth.admin.updateUserById(userId, { email_confirm: true });

    if (error) {
      console.error(`confirmAuthUserEmail failed for ${userId}:`, error.message);
      return false;
    }

    return true;
  } catch (error) {
    console.error(`confirmAuthUserEmail unavailable for ${userId}:`, error);
    return false;
  }
}
