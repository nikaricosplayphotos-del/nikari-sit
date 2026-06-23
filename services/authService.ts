import { cache } from "react";
import { resolveViewAsContext } from "@/lib/auth/adminViewAs";
import { normalizeUserProfile } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

async function fetchProfileForAuthUser(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("users").select("*").eq("id", userId).single();

  if (error || !data) {
    return null;
  }

  return normalizeUserProfile(data as Parameters<typeof normalizeUserProfile>[0]);
}

export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
});

/** Always returns the authenticated account, ignoring View As mode. */
export const getRealProfile = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  return fetchProfileForAuthUser(user.id);
});

/** Returns the target user profile while View As is active; otherwise the real profile. */
export const getEffectiveProfile = cache(async () => {
  const realProfile = await getRealProfile();

  if (!realProfile) {
    return null;
  }

  const viewAs = await resolveViewAsContext(realProfile);
  return viewAs?.target ?? realProfile;
});

/** @deprecated Alias for getEffectiveProfile — used across the app for UI/session context. */
export const getCurrentProfile = getEffectiveProfile;

export async function getViewAsState() {
  const realProfile = await getRealProfile();

  if (!realProfile) {
    return null;
  }

  const viewAs = await resolveViewAsContext(realProfile);

  if (!viewAs) {
    return null;
  }

  return {
    adminId: viewAs.admin.id,
    target: viewAs.target,
    sessionId: viewAs.sessionId
  };
}

export async function requireAdmin() {
  const profile = await getRealProfile();

  if (!profile || profile.role !== "admin") {
    return null;
  }

  return profile;
}

export async function requireActiveUser() {
  const profile = await getEffectiveProfile();

  if (!profile) {
    return null;
  }

  if (profile.role === "admin" || profile.status === "active") {
    return profile;
  }

  return null;
}
