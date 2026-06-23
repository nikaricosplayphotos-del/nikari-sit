import { ensurePublicUserProfile } from "@/lib/auth/publicProfile";
import { authEmailExistsForEmail, normalizeAuthEmail } from "@/lib/auth/emailRegistration";
import { resolveDuplicateSignupEmail, type SignupConflictState } from "@/lib/auth/signupConflict";
import { confirmAuthUserEmail } from "@/lib/auth/confirmAuthEmail";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/serviceRole";

export type SignupProvisionState = SignupConflictState;

const SIGNUP_SUCCESS_MESSAGE =
  "Conta criada! Aguarde a aprovação do admin para acessar favoritos e perfis de usuários.";

function isDuplicateAuthError(message: string) {
  const normalized = message.toLowerCase();

  return (
    normalized.includes("already") ||
    normalized.includes("registered") ||
    normalized.includes("exists") ||
    normalized.includes("duplicate")
  );
}

export async function provisionCommunitySignup(input: {
  email: string;
  password: string;
  displayName: string;
}): Promise<SignupProvisionState> {
  const email = normalizeAuthEmail(input.email);
  const displayName = input.displayName.trim();

  let service: ReturnType<typeof createServiceRoleSupabaseClient>;

  try {
    service = createServiceRoleSupabaseClient();
  } catch {
    return {
      error:
        "Não foi possível criar a conta agora. Verifique SUPABASE_SERVICE_ROLE_KEY no servidor ou peça ao admin para criar o usuário no Supabase Auth."
    };
  }

  const { data, error } = await service.auth.admin.createUser({
    email,
    password: input.password,
    email_confirm: true,
    user_metadata: { display_name: displayName }
  });

  if (error) {
    if (isDuplicateAuthError(error.message)) {
      return resolveDuplicateSignupEmail(email);
    }

    return { error: "Não foi possível criar a conta. Tente novamente em instantes." };
  }

  if (!data.user?.id) {
    return { error: "Não foi possível criar a conta. Tente novamente." };
  }

  try {
    await ensurePublicUserProfile({
      id: data.user.id,
      email,
      displayName,
      status: "pending"
    });
  } catch (profileError) {
    if (profileError instanceof Error && profileError.message === "email_already_registered") {
      return resolveDuplicateSignupEmail(email);
    }

    return {
      error: "Conta criada no login, mas o perfil não foi salvo. Peça ao admin para sincronizar em Usuários."
    };
  }

  return { success: SIGNUP_SUCCESS_MESSAGE };
}

export async function finalizeNewSignupUser(input: {
  userId: string;
  email: string;
  displayName: string;
}): Promise<SignupProvisionState> {
  const email = normalizeAuthEmail(input.email);

  await confirmAuthUserEmail(input.userId);

  try {
    await ensurePublicUserProfile({
      id: input.userId,
      email,
      displayName: input.displayName.trim(),
      status: "pending"
    });
  } catch (profileError) {
    if (profileError instanceof Error && profileError.message === "email_already_registered") {
      return resolveDuplicateSignupEmail(email);
    }

    return {
      error: "Conta criada no login, mas o perfil não foi salvo. Peça ao admin para sincronizar em Usuários."
    };
  }

  return { success: SIGNUP_SUCCESS_MESSAGE };
}

export async function handleAmbiguousSignUpResponse(input: {
  email: string;
  password: string;
  displayName: string;
  userId?: string | null;
  hasIdentities: boolean;
}): Promise<SignupProvisionState> {
  const email = normalizeAuthEmail(input.email);

  if (input.hasIdentities && input.userId) {
    return finalizeNewSignupUser({
      userId: input.userId,
      email,
      displayName: input.displayName
    });
  }

  if (await authEmailExistsForEmail(email)) {
    return resolveDuplicateSignupEmail(email);
  }

  if (input.userId) {
    const finalized = await finalizeNewSignupUser({
      userId: input.userId,
      email,
      displayName: input.displayName
    });

    if (finalized.success || finalized.error?.includes("perfil não foi salvo")) {
      return finalized;
    }
  }

  return provisionCommunitySignup({
    email,
    password: input.password,
    displayName: input.displayName
  });
}
