import type { Profile, UserAccountStatus, UserRole } from "@/lib/types";

type UserRow = {
  id: string;
  email: string;
  role: UserRole;
  display_name?: string | null;
  status?: UserAccountStatus | null;
  created_at?: string | null;
  last_seen_at?: string | null;
  last_sign_out_at?: string | null;
  linked_cosplayer_slug?: string | null;
  profile_theme_id?: string | null;
  avatar_photo_id?: string | null;
  avatar_image_url?: string | null;
  avatar_crop_x?: number | null;
  avatar_crop_y?: number | null;
  avatar_crop_zoom?: number | null;
  is_site_owner?: boolean | null;
};

export function normalizeUserProfile(row: UserRow): Profile {
  const role = row.role ?? "user";
  const status: UserAccountStatus =
    row.status ?? (role === "admin" ? "active" : "pending");

  return {
    id: row.id,
    email: row.email,
    role,
    display_name: row.display_name ?? null,
    status,
    created_at: row.created_at ?? new Date(0).toISOString(),
    last_seen_at: row.last_seen_at ?? null,
    last_sign_out_at: row.last_sign_out_at ?? null,
    linked_cosplayer_slug: row.linked_cosplayer_slug ?? null,
    profile_theme_id: row.profile_theme_id ?? null,
    avatar_photo_id: row.avatar_photo_id ?? null,
    avatar_image_url: row.avatar_image_url ?? null,
    avatar_crop_x: row.avatar_crop_x ?? null,
    avatar_crop_y: row.avatar_crop_y ?? null,
    avatar_crop_zoom: row.avatar_crop_zoom ?? null,
    is_site_owner: Boolean(row.is_site_owner)
  };
}
