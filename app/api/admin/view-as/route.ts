import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  VIEW_AS_USER_COOKIE,
  loadProfileById,
  resolveViewAsContext
} from "@/lib/auth/adminViewAs";
import { resolveUserAvatar } from "@/lib/users/avatarPhoto";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/serviceRole";
import { profileToPublicUserProfile } from "@/services/userService";
import { getRealProfile, requireAdmin } from "@/services/authService";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();

  if (!admin) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const viewAs = await resolveViewAsContext(admin);

  return NextResponse.json({
    active: Boolean(viewAs),
    target: viewAs?.target ?? null,
    sessionId: viewAs?.sessionId ?? null
  });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();

  if (!admin) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const body = (await request.json()) as { userId?: string };
  const userId = body.userId?.trim();

  if (!userId) {
    return NextResponse.json({ error: "Informe o usuário alvo." }, { status: 400 });
  }

  const target = await loadProfileById(userId);

  if (!target) {
    return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
  }

  if (target.role === "admin") {
    return NextResponse.json({ error: "Não é possível visualizar como administrador." }, { status: 400 });
  }

  const supabase = createServiceRoleSupabaseClient();

  await supabase
    .from("admin_impersonation_sessions")
    .update({ ended_at: new Date().toISOString() })
    .eq("admin_id", admin.id)
    .is("ended_at", null);

  const { data: session, error } = await supabase
    .from("admin_impersonation_sessions")
    .insert({
      admin_id: admin.id,
      target_user_id: target.id
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const cookieStore = await cookies();
  cookieStore.set(VIEW_AS_USER_COOKIE, target.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 4
  });

  const avatar = await resolveUserAvatar(profileToPublicUserProfile(target));

  return NextResponse.json({
    ok: true,
    sessionId: session.id,
    profile: target,
    realProfile: admin,
    viewAs: {
      target,
      avatar: avatar.image
    }
  });
}

export async function DELETE() {
  const admin = await requireAdmin();

  if (!admin) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const supabase = createServiceRoleSupabaseClient();

  await supabase
    .from("admin_impersonation_sessions")
    .update({ ended_at: new Date().toISOString() })
    .eq("admin_id", admin.id)
    .is("ended_at", null);

  const cookieStore = await cookies();
  cookieStore.delete(VIEW_AS_USER_COOKIE);

  return NextResponse.json({
    ok: true,
    profile: admin,
    realProfile: null,
    viewAs: null
  });
}
