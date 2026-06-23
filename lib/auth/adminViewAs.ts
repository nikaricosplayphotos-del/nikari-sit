import { cache } from "react";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { normalizeUserProfile } from "@/lib/auth/profile";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/serviceRole";
import type { Profile } from "@/lib/types";

export const VIEW_AS_USER_COOKIE = "nikari_view_as_user_id";

export type ViewAsContext = {
  admin: Profile;
  target: Profile;
  sessionId: string | null;
};

export function getViewAsUserIdFromRequest(request: NextRequest) {
  return request.cookies.get(VIEW_AS_USER_COOKIE)?.value?.trim() || null;
}

export async function getViewAsUserIdFromCookies() {
  const cookieStore = await cookies();
  return cookieStore.get(VIEW_AS_USER_COOKIE)?.value?.trim() || null;
}

export async function loadProfileById(userId: string): Promise<Profile | null> {
  const supabase = createServiceRoleSupabaseClient();
  const { data, error } = await supabase.from("users").select("*").eq("id", userId).maybeSingle();

  if (error || !data) {
    return null;
  }

  return normalizeUserProfile(data as Parameters<typeof normalizeUserProfile>[0]);
}

export const resolveViewAsContext = cache(async (realProfile: Profile | null): Promise<ViewAsContext | null> => {
  if (!realProfile || realProfile.role !== "admin") {
    return null;
  }

  const targetUserId = await getViewAsUserIdFromCookies();

  if (!targetUserId || targetUserId === realProfile.id) {
    return null;
  }

  const target = await loadProfileById(targetUserId);

  if (!target || target.role === "admin") {
    return null;
  }

  const supabase = createServiceRoleSupabaseClient();
  const { data: session } = await supabase
    .from("admin_impersonation_sessions")
    .select("id")
    .eq("admin_id", realProfile.id)
    .eq("target_user_id", target.id)
    .is("ended_at", null)
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return {
    admin: realProfile,
    target,
    sessionId: (session?.id as string | undefined) ?? null
  };
});
