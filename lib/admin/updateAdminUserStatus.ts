import type { UserAccountStatus } from "@/lib/types";

export const ADMIN_USERS_CHANGED_EVENT = "nikari-admin-users-changed";

export function notifyAdminUsersChanged() {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(new CustomEvent(ADMIN_USERS_CHANGED_EVENT));
}

export async function updateAdminUserStatus(userId: string, status: UserAccountStatus) {
  const response = await fetch(`/api/admin/users/${userId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status })
  });

  const payload = (await response.json()) as { ok?: boolean; error?: string };

  if (!response.ok) {
    throw new Error(payload.error ?? "Não foi possível atualizar o status.");
  }

  notifyAdminUsersChanged();
}
