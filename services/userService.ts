import { normalizeUserProfile } from "@/lib/auth/profile";
import { isUserOnline } from "@/lib/auth/userPresence";
import { createClient } from "@/lib/supabase/server";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/serviceRole";
import type { AdminUserRow, PublicUserProfile } from "@/lib/types";

const USER_PROFILE_COLUMNS = "id,email,role,display_name,status,created_at,last_seen_at,last_sign_out_at,linked_cosplayer_slug";

const ADMIN_USER_COLUMN_SETS = [
  "id,email,role,display_name,status,created_at,last_seen_at,last_sign_out_at,linked_cosplayer_slug",
  "id,email,role,display_name,status,created_at,linked_cosplayer_slug",
  "id,email,role,display_name,status,created_at",
  "id,email,role,display_name,status"
] as const;

const PUBLIC_USER_COLUMN_SETS = [
  "id,display_name,created_at,linked_cosplayer_slug,profile_theme_id,is_site_owner,avatar_photo_id,avatar_image_url,avatar_crop_x,avatar_crop_y,avatar_crop_zoom",
  "id,display_name,created_at,linked_cosplayer_slug,profile_theme_id,is_site_owner,avatar_photo_id,avatar_crop_x,avatar_crop_y,avatar_crop_zoom",
  "id,display_name,created_at,linked_cosplayer_slug,profile_theme_id,is_site_owner",
  "id,display_name,created_at,linked_cosplayer_slug",
  "id,display_name,created_at"
] as const;

async function getPreferredAdminClient(): Promise<Awaited<ReturnType<typeof createClient>>> {
  try {
    return createServiceRoleSupabaseClient();
  } catch {
    return await createClient();
  }
}

export function profileToPublicUserProfile(profile: {
  id: string;
  display_name?: string | null;
  created_at?: string | null;
  linked_cosplayer_slug?: string | null;
  profile_theme_id?: string | null;
  is_site_owner?: boolean | null;
  avatar_photo_id?: string | null;
  avatar_image_url?: string | null;
  avatar_crop_x?: number | null;
  avatar_crop_y?: number | null;
  avatar_crop_zoom?: number | null;
}): PublicUserProfile {
  return {
    id: profile.id,
    display_name: profile.display_name ?? null,
    created_at: profile.created_at ?? new Date(0).toISOString(),
    linked_cosplayer_slug: profile.linked_cosplayer_slug ?? null,
    profile_theme_id: profile.profile_theme_id ?? null,
    is_site_owner: Boolean(profile.is_site_owner),
    avatar_photo_id: profile.avatar_photo_id ?? null,
    avatar_image_url: profile.avatar_image_url ?? null,
    avatar_crop_x: profile.avatar_crop_x ?? null,
    avatar_crop_y: profile.avatar_crop_y ?? null,
    avatar_crop_zoom: profile.avatar_crop_zoom ?? null
  };
}

async function queryNonAdminUsers(supabase: Awaited<ReturnType<typeof createClient>>) {
  for (const columns of ADMIN_USER_COLUMN_SETS) {
    const { data, error } = await supabase
      .from("users")
      .select(columns)
      .neq("role", "admin")
      .order("email", { ascending: true });

    if (!error) {
      return (data ?? []) as unknown as Parameters<typeof normalizeUserProfile>[0][];
    }
  }

  return [];
}

export async function getUserProfileById(userId: string): Promise<PublicUserProfile | null> {
  const supabase = await createClient();

  for (const columns of PUBLIC_USER_COLUMN_SETS) {
    const { data, error } = await supabase
      .from("users")
      .select(columns)
      .eq("id", userId)
      .eq("status", "active")
      .maybeSingle();

    if (!error && data) {
      return data as unknown as PublicUserProfile;
    }
  }

  return null;
}

export async function getCurrentUserFullProfile() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data, error } = await supabase
    .from("users")
    .select(USER_PROFILE_COLUMNS)
    .eq("id", user.id)
    .single();

  if (error) {
    return null;
  }

  return data;
}

export async function countPendingUsers(): Promise<number> {
  const supabase = await getPreferredAdminClient();

  const { count, error } = await supabase
    .from("users")
    .select("id", { count: "exact", head: true })
    .eq("status", "pending")
    .neq("role", "admin");

  if (error) {
    return 0;
  }

  return count ?? 0;
}

export async function listAdminUsers(): Promise<AdminUserRow[]> {
  try {
    const supabase = await getPreferredAdminClient();

    const users = await queryNonAdminUsers(supabase);

    if (!users.length) {
      return [];
    }

    const userIds = users.map((user) => user.id);
    const { data: favoriteCounts } = await supabase.from("favorites").select("user_id").in("user_id", userIds);

    const countByUser = new Map<string, number>();

    for (const row of favoriteCounts ?? []) {
      countByUser.set(row.user_id, (countByUser.get(row.user_id) ?? 0) + 1);
    }

    const authSignInById = new Map<string, string | null>();

    try {
      const authService = createServiceRoleSupabaseClient();
      const { data: authData } = await authService.auth.admin.listUsers({ perPage: 1000 });

      for (const authUser of authData?.users ?? []) {
        authSignInById.set(authUser.id, authUser.last_sign_in_at ?? null);
      }
    } catch {
      // Auth metadata opcional quando service role não está configurada.
    }

    return users.map((user) => {
      const profile = normalizeUserProfile(user);
      const lastSeenAt = profile.last_seen_at ?? null;

      return {
        ...profile,
        favorite_count: countByUser.get(user.id) ?? 0,
        last_sign_in_at: authSignInById.get(user.id) ?? null,
        is_online: isUserOnline(lastSeenAt)
      };
    });
  } catch (error) {
    console.error("listAdminUsers failed:", error);
    return [];
  }
}

export type AdminFavoriteRow = {
  id: string;
  user_id: string;
  photo_id: string;
  created_at: string;
  user_label: string;
  photo_title: string;
  photo_cosplayer: string;
};

export async function listAdminFavorites(limit = 100): Promise<AdminFavoriteRow[]> {
  const supabase = await createClient();

  const { data: favorites, error } = await supabase
    .from("favorites")
    .select("id,user_id,photo_id,created_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !favorites?.length) {
    return [];
  }

  const userIds = [...new Set(favorites.map((row) => row.user_id))];
  const photoIds = [...new Set(favorites.map((row) => row.photo_id))];

  const [{ data: users }, { data: photos }] = await Promise.all([
    supabase.from("users").select("id,display_name,email").in("id", userIds),
    supabase.from("photos").select("id,title,cosplayer").in("id", photoIds)
  ]);

  const userById = new Map((users ?? []).map((user) => [user.id, user]));
  const photoById = new Map((photos ?? []).map((photo) => [photo.id, photo]));

  return favorites.map((favorite) => {
    const user = userById.get(favorite.user_id);
    const photo = photoById.get(favorite.photo_id);

    return {
      id: favorite.id,
      user_id: favorite.user_id,
      photo_id: favorite.photo_id,
      created_at: favorite.created_at,
      user_label: user?.display_name?.trim() || user?.email || "Usuário",
      photo_title: photo?.title ?? "Foto",
      photo_cosplayer: photo?.cosplayer ?? "—"
    };
  });
}

export type AdminUserDetail = AdminUserRow & {
  avatar: Awaited<ReturnType<typeof import("@/lib/users/avatarPhoto").resolveUserAvatar>>;
  cosplay_project_count: number;
  recent_favorites: AdminFavoriteRow[];
};

export async function getAdminUserDetail(userId: string): Promise<AdminUserDetail | null> {
  const users = await listAdminUsers();
  const user = users.find((row) => row.id === userId);

  if (!user) {
    return null;
  }

  const supabase = await getPreferredAdminClient();

  let cosplayProjectCount = 0;

  if (user.linked_cosplayer_slug) {
    const { count } = await supabase
      .from("cosplay_projects")
      .select("id", { count: "exact", head: true })
      .eq("cosplayer_slug", user.linked_cosplayer_slug.trim().toLowerCase());

    cosplayProjectCount = count ?? 0;
  }

  const { data: favorites } = await supabase
    .from("favorites")
    .select("id,user_id,photo_id,created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(5);

  const recentFavorites: AdminFavoriteRow[] = [];

  if (favorites?.length) {
    const photoIds = favorites.map((row) => row.photo_id);
    const { data: photos } = await supabase.from("photos").select("id,title,cosplayer").in("id", photoIds);
    const photoById = new Map((photos ?? []).map((photo) => [photo.id, photo]));

    for (const favorite of favorites) {
      const photo = photoById.get(favorite.photo_id);
      recentFavorites.push({
        id: favorite.id,
        user_id: favorite.user_id,
        photo_id: favorite.photo_id,
        created_at: favorite.created_at,
        user_label: user.display_name?.trim() || user.email,
        photo_title: photo?.title ?? "Foto",
        photo_cosplayer: photo?.cosplayer ?? "—"
      });
    }
  }

  const { resolveUserAvatar } = await import("@/lib/users/avatarPhoto");
  const avatar = await resolveUserAvatar(profileToPublicUserProfile(user));

  return {
    ...user,
    avatar,
    cosplay_project_count: cosplayProjectCount,
    recent_favorites: recentFavorites
  };
}
