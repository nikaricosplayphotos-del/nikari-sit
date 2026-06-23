import { createServiceRoleSupabaseClient } from "@/lib/supabase/serviceRole";

export const ONLINE_THRESHOLD_MS = 5 * 60 * 1000;

export function isUserOnline(lastSeenAt: string | null | undefined, now = Date.now()) {
  if (!lastSeenAt) {
    return false;
  }

  const seen = new Date(lastSeenAt).getTime();

  if (Number.isNaN(seen)) {
    return false;
  }

  return now - seen <= ONLINE_THRESHOLD_MS;
}

export function formatPresenceLabel(input: {
  last_seen_at?: string | null;
  last_sign_out_at?: string | null;
  last_sign_in_at?: string | null;
}) {
  if (isUserOnline(input.last_seen_at)) {
    return { label: "Online", tone: "online" as const };
  }

  const logoutAt = input.last_sign_out_at ? new Date(input.last_sign_out_at) : null;
  const signInAt = input.last_sign_in_at ? new Date(input.last_sign_in_at) : null;

  const reference =
    logoutAt && !Number.isNaN(logoutAt.getTime())
      ? logoutAt
      : signInAt && !Number.isNaN(signInAt.getTime())
        ? signInAt
        : input.last_seen_at
          ? new Date(input.last_seen_at)
          : null;

  if (!reference || Number.isNaN(reference.getTime())) {
    return { label: "Nunca conectou", tone: "offline" as const };
  }

  return {
    label: `Último acesso ${reference.toLocaleString("pt-BR")}`,
    tone: "offline" as const
  };
}

async function touchPresence(userId: string, patch: Record<string, string>) {
  try {
    const service = createServiceRoleSupabaseClient();
    const { error } = await service.from("users").update(patch).eq("id", userId);

    if (error) {
      console.error(`touchPresence failed for ${userId}:`, error.message);
    }
  } catch (error) {
    console.error(`touchPresence unavailable for ${userId}:`, error);
  }
}

export async function touchUserLastSeen(userId: string) {
  await touchPresence(userId, { last_seen_at: new Date().toISOString() });
}

export async function touchUserLastSignOut(userId: string) {
  const now = new Date().toISOString();
  await touchPresence(userId, { last_sign_out_at: now, last_seen_at: now });
}
