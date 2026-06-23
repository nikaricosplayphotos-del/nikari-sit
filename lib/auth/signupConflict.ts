import { findPublicUserByEmail } from "@/lib/auth/userEmailLookup";
import { repairAuthUserByEmail, type RepairAuthUserResult } from "@/lib/auth/repairAuthUser";

export type SignupConflictState = {
  success?: string;
  error?: string;
};

function wasProfileLinked(repair: RepairAuthUserResult) {
  return (
    repair.repaired &&
    (repair.reason === "created_profile" ||
      repair.reason === "replaced_stale_profile" ||
      repair.reason === "fixed_role" ||
      repair.reason === "updated_email")
  );
}

export async function resolveDuplicateSignupEmail(email: string): Promise<SignupConflictState> {
  const repair = await repairAuthUserByEmail(email);
  const profile = await findPublicUserByEmail(email);

  if (wasProfileLinked(repair)) {
    return {
      success:
        "Conta recuperada no painel! Aguarde a aprovação do admin para acessar favoritos e perfis de usuários."
    };
  }

  if (profile?.status === "pending") {
    return {
      error:
        "Sua conta já foi criada e aguarda aprovação do admin. Assim que for liberada em Usuários, use a tela de login."
    };
  }

  if (profile?.status === "active") {
    return {
      error: "Este email já está cadastrado. Faça login com a senha da conta existente."
    };
  }

  if (profile?.status === "blocked") {
    return {
      error: "Esta conta foi bloqueada. Entre em contato com a equipe NIKARI."
    };
  }

  if (repair.reason === "no_auth_user") {
    return {
      error:
        "Não foi possível concluir o cadastro deste email. Tente outro email ou peça ao admin para criar a conta no Supabase Auth."
    };
  }

  return {
    error:
      "Este email já está cadastrado no login. Tente entrar com sua senha ou peça ao admin para sincronizar a conta em Usuários."
  };
}
