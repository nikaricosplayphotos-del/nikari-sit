"use server";

import { redirect } from "next/navigation";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import type { UserAccountStatus } from "@/lib/types";
import { resolveDuplicateSignupEmail } from "@/lib/auth/signupConflict";
import {
  isEmailAlreadyRegistered,
  isValidAuthEmail,
  normalizeAuthEmail
} from "@/lib/auth/emailRegistration";
import { handleAmbiguousSignUpResponse, provisionCommunitySignup } from "@/lib/auth/signupProvision";
import { syncOrphanedAuthUsers } from "@/lib/auth/repairAuthUser";
import { findPublicUserByEmail } from "@/lib/auth/userEmailLookup";
import { validatePasswordForSignup } from "@/lib/auth/passwordPolicy";
import { approveCommunityUser } from "@/lib/auth/approveCommunityUser";
import {
  updateAuthUserEmail,
  updateAuthUserPassword,
  updateOwnPasswordWithVerification
} from "@/lib/auth/accountCredentials";
import { normalizeCommunityDisplayName } from "@/lib/auth/communityDisplayName";
import { touchUserLastSeen, touchUserLastSignOut } from "@/lib/auth/userPresence";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/serviceRole";
import { requireAdmin, requireActiveUser } from "@/services/authService";
import { getMaintenanceEnabled } from "@/services/siteSettingsService";
import { getPhotosByCosplayerSlug } from "@/services/photoService";
import { revalidatePath } from "next/cache";
import { assertAvatarPhotoMatchesCosplayer } from "@/lib/users/avatarPhoto";
import { clampAvatarCrop, clampAvatarZoom } from "@/lib/users/avatar";

export type SignInState = {
  error?: string;
  notice?: "pending" | "blocked";
};

export type SignUpState = {
  error?: string;
  success?: string;
};

async function resolveAccountAccess(userId: string) {
  const supabase = await createClient();

  const { data: profile, error } = await supabase.from("users").select("*").eq("id", userId).single();

  if (error || !profile) {
    return { ok: false as const, error: "Conta não encontrada." as const };
  }

  const role = profile.role as "admin" | "user";
  const status = (profile.status as UserAccountStatus | null) ?? (role === "admin" ? "active" : "pending");

  if (role === "admin") {
    return { ok: true as const, isAdmin: true, status };
  }

  if (status === "pending") {
    await supabase.auth.signOut();
    return {
      ok: false as const,
      notice: "pending" as const,
      error:
        "Conta aguardando aprovação. Assim que o admin liberar em Usuários, você poderá entrar normalmente."
    };
  }

  if (status === "blocked") {
    await supabase.auth.signOut();
    return {
      ok: false as const,
      notice: "blocked" as const,
      error: "Sua conta foi bloqueada. Entre em contato com a equipe NIKARI."
    };
  }

  return { ok: true as const, isAdmin: false, status };
}

export async function signInAction(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const email = normalizeAuthEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");
  const redirectTo = String(formData.get("redirectTo") ?? "/");

  if (!email || !password) {
    return { error: "Informe email e senha." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    const code = error.code?.toLowerCase() ?? "";
    const message = error.message.toLowerCase();

    if (code === "email_not_confirmed" || message.includes("email not confirmed")) {
      return {
        error:
          "Seu email ainda não foi confirmado. Se a conta já foi aprovada, tente novamente em instantes ou peça ao admin para reaprovar."
      };
    }

    try {
      const profile = await findPublicUserByEmail(email);

      if (profile?.status === "pending") {
        return { error: "Conta aguardando aprovação do admin.", notice: "pending" };
      }

      if (profile?.status === "blocked") {
        return { error: "Sua conta foi bloqueada. Entre em contato com a equipe NIKARI.", notice: "blocked" };
      }

      if (profile?.status === "active") {
        return {
          error:
            "Senha incorreta ou login ainda bloqueado no Auth. Verifique a senha usada no cadastro ou peça redefinição."
        };
      }
    } catch {
      // Service role indisponível — mantém mensagem genérica.
    }

    return { error: "Email ou senha inválidos." };
  }

  await touchUserLastSeen(data.user.id);

  const access = await resolveAccountAccess(data.user.id);

  if (!access.ok) {
    return { error: access.error, notice: access.notice };
  }

  const maintenanceEnabled = await getMaintenanceEnabled();

  if (maintenanceEnabled && !access.isAdmin) {
    await supabase.auth.signOut();
    return {
      error: "Plataforma em manutenção. Apenas administradores podem acessar no momento."
    };
  }

  if (access.isAdmin && !redirectTo.startsWith("/admin")) {
    await supabase.auth.signOut();
    return { error: "Contas administrativas devem entrar pelo endereço /admin." };
  }

  if (redirectTo.startsWith("/admin")) {
    if (!access.isAdmin) {
      await supabase.auth.signOut();
      return { error: "Esta conta não possui acesso de admin." };
    }

    redirect(redirectTo);
  }

  if (!access.isAdmin && redirectTo === "/") {
    redirect(`/user/${data.user.id}`);
  }

  redirect(redirectTo.startsWith("/") ? redirectTo : "/");
}

/** @deprecated Use signInAction */
export async function signInAdminAction(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const nextFormData = new FormData();
  nextFormData.set("email", String(formData.get("email") ?? ""));
  nextFormData.set("password", String(formData.get("password") ?? ""));
  nextFormData.set("redirectTo", String(formData.get("redirectTo") ?? "/admin"));
  return signInAction(_prev, nextFormData);
}

export async function signUpAction(_prev: SignUpState, formData: FormData): Promise<SignUpState> {
  const email = normalizeAuthEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");
  const displayName = normalizeCommunityDisplayName(String(formData.get("displayName") ?? ""));

  if (!email || !password || !displayName) {
    return { error: "Preencha nome, email e senha." };
  }

  if (!isValidAuthEmail(email)) {
    return { error: "Use um email real (ex: seu@email.com). Apelidos ou nomes não são aceitos no campo de email." };
  }

  const passwordError = validatePasswordForSignup(password);

  if (passwordError) {
    return { error: passwordError };
  }

  if (await isEmailAlreadyRegistered(email)) {
    return resolveDuplicateSignupEmail(email);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName }
    }
  });

  if (error) {
    const message = error.message.toLowerCase();

    if (message.includes("registered") || message.includes("exists") || error.code === "email_exists") {
      return resolveDuplicateSignupEmail(email);
    }

    return provisionCommunitySignup({ email, password, displayName });
  }

  await supabase.auth.signOut();

  return handleAmbiguousSignUpResponse({
    email,
    password,
    displayName,
    userId: data.user?.id ?? null,
    hasIdentities: Boolean(data.user?.identities?.length)
  });
}

export async function updateUserStatusAction(userId: string, status: UserAccountStatus) {
  const admin = await requireAdmin();

  if (!admin) {
    throw new Error("Acesso negado.");
  }

  if (status === "active") {
    await approveCommunityUser(userId);
  } else {
    const supabase = await createClient();
    const { error: updateOnlyError } = await supabase.from("users").update({ status }).eq("id", userId).neq("role", "admin");

    if (updateOnlyError) {
      throw new Error("Não foi possível atualizar o status.");
    }
  }
}

export async function deleteUserAction(userId: string) {
  const admin = await requireAdmin();

  if (!admin) {
    throw new Error("Acesso negado.");
  }

  const supabase = await createClient();

  const { error } = await supabase.from("users").delete().eq("id", userId).neq("role", "admin");

  if (error) {
    throw new Error("Não foi possível excluir o usuário.");
  }

  try {
    const service = createServiceRoleSupabaseClient();
    await service.auth.admin.deleteUser(userId);
  } catch {
    try {
      const service = createServiceRoleClient();
      await service.auth.admin.deleteUser(userId);
    } catch {
      // Perfil público removido; auth pode exigir service role configurada.
    }
  }

  revalidatePath("/admin/usuarios");
  revalidatePath("/admin", "layout");
}

export async function syncAuthUsersAction() {
  const admin = await requireAdmin();

  if (!admin) {
    throw new Error("Acesso negado.");
  }

  const synced = await syncOrphanedAuthUsers();

  revalidatePath("/admin/usuarios");

  return { synced };
}

export type AccountFormState = {
  error?: string;
  success?: string;
};

export async function updateOwnPasswordAction(
  _prev: AccountFormState,
  formData: FormData
): Promise<AccountFormState> {
  const profile = await requireActiveUser();

  if (!profile) {
    return { error: "Faça login com uma conta aprovada." };
  }

  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");

  if (!currentPassword || !newPassword) {
    return { error: "Preencha a senha atual e a nova senha." };
  }

  try {
    await updateOwnPasswordWithVerification(profile.email, currentPassword, newPassword);
    return { success: "Senha atualizada com sucesso." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Não foi possível atualizar a senha." };
  }
}

export async function updateOwnEmailAction(
  _prev: AccountFormState,
  formData: FormData
): Promise<AccountFormState> {
  const profile = await requireActiveUser();

  if (!profile) {
    return { error: "Faça login com uma conta aprovada." };
  }

  const newEmail = normalizeAuthEmail(String(formData.get("newEmail") ?? ""));

  if (!newEmail) {
    return { error: "Informe um email válido." };
  }

  if (newEmail === normalizeAuthEmail(profile.email)) {
    return { error: "Este já é o seu email atual." };
  }

  try {
    await updateAuthUserEmail(profile.id, newEmail);
    return { success: "Email atualizado. Use o novo email no próximo login." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Não foi possível atualizar o email." };
  }
}

export async function updateUserCustomAvatarAction(
  _prev: AccountFormState,
  formData: FormData
): Promise<AccountFormState> {
  const profile = await requireActiveUser();

  if (!profile) {
    return { error: "Faça login com uma conta aprovada." };
  }

  const avatarImageUrl = String(formData.get("avatarImageUrl") ?? "").trim();
  const cropX = Number(formData.get("cropX"));
  const cropY = Number(formData.get("cropY"));
  const zoom = Number(formData.get("zoom"));

  if (!avatarImageUrl) {
    return { error: "Envie uma imagem para o perfil." };
  }

  if (!Number.isFinite(cropX) || !Number.isFinite(cropY) || !Number.isFinite(zoom)) {
    return { error: "Recorte inválido." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("users")
    .update({
      avatar_image_url: avatarImageUrl,
      avatar_photo_id: null,
      avatar_crop_x: clampAvatarCrop(cropX),
      avatar_crop_y: clampAvatarCrop(cropY),
      avatar_crop_zoom: clampAvatarZoom(zoom)
    })
    .eq("id", profile.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/user/${profile.id}`);
  return { success: "Foto de perfil atualizada." };
}

export async function updateUserAvatarAction(
  _prev: AccountFormState,
  formData: FormData
): Promise<AccountFormState> {
  const profile = await requireActiveUser();

  if (!profile) {
    return { error: "Faça login com uma conta aprovada." };
  }

  const linkedSlug = profile.linked_cosplayer_slug?.trim().toLowerCase();

  if (!linkedSlug) {
    return { error: "Vincule um cosplayer à sua conta para usar foto do álbum." };
  }

  const photoId = String(formData.get("photoId") ?? "").trim();
  const cropX = Number(formData.get("cropX"));
  const cropY = Number(formData.get("cropY"));
  const zoom = Number(formData.get("zoom"));

  if (!photoId) {
    return { error: "Selecione uma foto do álbum." };
  }

  if (!Number.isFinite(cropX) || !Number.isFinite(cropY) || !Number.isFinite(zoom)) {
    return { error: "Recorte inválido." };
  }

  try {
    await assertAvatarPhotoMatchesCosplayer(photoId, linkedSlug);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Foto inválida." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("users")
    .update({
      avatar_photo_id: photoId,
      avatar_image_url: null,
      avatar_crop_x: clampAvatarCrop(cropX),
      avatar_crop_y: clampAvatarCrop(cropY),
      avatar_crop_zoom: clampAvatarZoom(zoom)
    })
    .eq("id", profile.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/user/${profile.id}`);
  return { success: "Foto de perfil atualizada." };
}

export async function clearUserAvatarAction(): Promise<AccountFormState> {
  const profile = await requireActiveUser();

  if (!profile) {
    return { error: "Faça login com uma conta aprovada." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("users")
    .update({
      avatar_photo_id: null,
      avatar_image_url: null,
      avatar_crop_x: 0.5,
      avatar_crop_y: 0.5,
      avatar_crop_zoom: 1
    })
    .eq("id", profile.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/user/${profile.id}`);
  return { success: "Foto de perfil removida." };
}

export async function adminUpdateUserPasswordAction(userId: string, newPassword: string) {
  const admin = await requireAdmin();

  if (!admin || !userId) {
    throw new Error("Acesso negado.");
  }

  await updateAuthUserPassword(userId, newPassword);
  revalidatePath("/admin/usuarios");
  revalidatePath("/admin", "layout");
}

export async function adminUpdateUserEmailAction(userId: string, newEmail: string) {
  const admin = await requireAdmin();

  if (!admin || !userId) {
    throw new Error("Acesso negado.");
  }

  await updateAuthUserEmail(userId, newEmail);
  revalidatePath("/admin/usuarios");
  revalidatePath(`/user/${userId}`);
}

export async function adminLinkUserCosplayerAction(userId: string, slug: string | null) {
  const admin = await requireAdmin();

  if (!admin || !userId) {
    throw new Error("Acesso negado.");
  }

  const normalizedSlug = slug?.trim().toLowerCase() || null;
  let service: ReturnType<typeof createServiceRoleClient>;

  try {
    service = createServiceRoleClient();
  } catch {
    service = await createClient();
  }

  if (normalizedSlug) {
    const photos = await getPhotosByCosplayerSlug(normalizedSlug);

    if (!photos.length) {
      throw new Error("Cosplayer não encontrado no acervo.");
    }

    const { data: conflict } = await service
      .from("users")
      .select("id,display_name")
      .eq("linked_cosplayer_slug", normalizedSlug)
      .neq("id", userId)
      .maybeSingle();

    if (conflict) {
      throw new Error("Este cosplayer já está vinculado a outro usuário.");
    }
  }

  const { data: existing } = await service.from("users").select("linked_cosplayer_slug").eq("id", userId).maybeSingle();
  const slugChanged = (existing?.linked_cosplayer_slug ?? null) !== normalizedSlug;

  const updatePayload: Record<string, string | number | null> = {
    linked_cosplayer_slug: normalizedSlug
  };

  if (slugChanged) {
    updatePayload.avatar_photo_id = null;
    updatePayload.avatar_crop_x = 0.5;
    updatePayload.avatar_crop_y = 0.5;
    updatePayload.avatar_crop_zoom = 1;
  }

  const { error } = await service.from("users").update(updatePayload).eq("id", userId).neq("role", "admin");

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/usuarios");
  revalidatePath(`/user/${userId}`);
}

export async function adminSetUserProfileThemeAction(userId: string, themeId: string | null) {
  const admin = await requireAdmin();

  if (!admin || !userId) {
    throw new Error("Acesso negado.");
  }

  const normalizedTheme = themeId?.trim() || null;

  if (normalizedTheme) {
    const { isAssignableThemeId } = await import("@/lib/themes/catalog");

    if (!isAssignableThemeId(normalizedTheme)) {
      throw new Error("Tema inválido.");
    }
  }

  let service: ReturnType<typeof createServiceRoleClient>;

  try {
    service = createServiceRoleClient();
  } catch {
    service = await createClient();
  }

  const { error } = await service
    .from("users")
    .update({ profile_theme_id: normalizedTheme })
    .eq("id", userId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/usuarios");
  revalidatePath(`/user/${userId}`);
}

export async function adminSetSiteOwnerAction(userId: string, enabled: boolean) {
  const admin = await requireAdmin();

  if (!admin || !userId) {
    throw new Error("Acesso negado.");
  }

  let service: ReturnType<typeof createServiceRoleClient>;

  try {
    service = createServiceRoleClient();
  } catch {
    service = await createClient();
  }

  if (enabled) {
    await service.from("users").update({ is_site_owner: false }).eq("is_site_owner", true);
  }

  const { error } = await service.from("users").update({ is_site_owner: enabled }).eq("id", userId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/usuarios");
  revalidatePath(`/user/${userId}`);
}

export async function signOutUser() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (user) {
    await touchUserLastSignOut(user.id);
  }

  await supabase.auth.signOut();
  redirect("/");
}

/** @deprecated Use signOutUser — mantido para o topbar do admin. */
export async function signOutAdmin() {
  return signOutUser();
}
