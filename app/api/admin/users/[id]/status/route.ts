import { NextResponse } from "next/server";
import { approveCommunityUser } from "@/lib/auth/approveCommunityUser";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/services/authService";
import type { UserAccountStatus } from "@/lib/types";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const admin = await requireAdmin();

  if (!admin) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const { id } = await context.params;

  let status: UserAccountStatus;

  try {
    const body = (await request.json()) as { status?: UserAccountStatus };
    status = body.status ?? "pending";
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  if (!["pending", "active", "blocked"].includes(status)) {
    return NextResponse.json({ error: "Status inválido." }, { status: 400 });
  }

  try {
    if (status === "active") {
      await approveCommunityUser(id);
    } else {
      const supabase = await createClient();
      const { error } = await supabase.from("users").update({ status }).eq("id", id).neq("role", "admin");

      if (error) {
        throw new Error(error.message);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Não foi possível atualizar o status." },
      { status: 500 }
    );
  }
}
