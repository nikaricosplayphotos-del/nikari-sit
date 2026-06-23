import { normalizeAuthEmail } from "@/lib/auth/emailRegistration";
import { validatePasswordForSignup } from "@/lib/auth/passwordPolicy";
import { createClient } from "@/lib/supabase/server";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/serviceRole";

export async function isEmailTakenByOtherUser(email: string, excludeUserId: string) {
  const normalized = normalizeAuthEmail(email);

  if (!normalized) {
    return false;
  }

  let service: ReturnType<typeof createServiceRoleSupabaseClient>;

  try {
    service = createServiceRoleSupabaseClient();
  } catch {
    return false;
  }

  const { data: profileMatch } = await service
    .from("users")
    .select("id")
    .eq("email", normalized)
    .neq("id", excludeUserId)
    .maybeSingle();

  if (profileMatch) {
    return true;
  }

  const { data: authData, error } = await service.auth.admin.listUsers({ perPage: 1000 });

  if (error) {
    return false;
  }

  return authData.users.some(
    (user) => user.id !== excludeUserId && normalizeAuthEmail(user.email ?? "") === normalized
  );
}

export async function updateAuthUserEmail(userId: string, newEmail: string) {
  const normalized = normalizeAuthEmail(newEmail);

  if (!normalized) {
    throw new Error("Informe um email válido.");
  }

  if (await isEmailTakenByOtherUser(normalized, userId)) {
    throw new Error("Este email já está em uso.");
  }

  const service = createServiceRoleSupabaseClient();
  const { error: authError } = await service.auth.admin.updateUserById(userId, {
    email: normalized,
    email_confirm: true
  });

  if (authError) {
    throw new Error("Não foi possível atualizar o email no login.");
  }

  const { error: profileError } = await service.from("users").update({ email: normalized }).eq("id", userId);

  if (profileError) {
    throw new Error("Email atualizado no login, mas falhou ao sincronizar o perfil.");
  }
}

export async function updateAuthUserPassword(userId: string, newPassword: string) {
  const passwordError = validatePasswordForSignup(newPassword);

  if (passwordError) {
    throw new Error(passwordError);
  }

  const service = createServiceRoleSupabaseClient();
  const { error } = await service.auth.admin.updateUserById(userId, { password: newPassword });

  if (error) {
    throw new Error("Não foi possível atualizar a senha.");
  }
}

export async function verifyCurrentPassword(email: string, currentPassword: string) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: normalizeAuthEmail(email),
    password: currentPassword
  });

  if (error) {
    throw new Error("Senha atual incorreta.");
  }
}

export async function updateOwnPasswordWithVerification(
  email: string,
  currentPassword: string,
  newPassword: string
) {
  await verifyCurrentPassword(email, currentPassword);

  const passwordError = validatePasswordForSignup(newPassword);

  if (passwordError) {
    throw new Error(passwordError);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: newPassword });

  if (error) {
    throw new Error("Não foi possível atualizar a senha.");
  }
}
