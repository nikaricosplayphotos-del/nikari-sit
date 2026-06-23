import { NextResponse } from "next/server";
import { touchUserLastSeen } from "@/lib/auth/userPresence";
import { getRealProfile, getViewAsState } from "@/services/authService";

export const dynamic = "force-dynamic";

export async function POST() {
  const viewAs = await getViewAsState();

  if (viewAs) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const profile = await getRealProfile();

  if (!profile) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  if (profile.role !== "admin" && profile.status !== "active") {
    return NextResponse.json({ error: "Conta inativa." }, { status: 403 });
  }

  await touchUserLastSeen(profile.id);

  return NextResponse.json({ ok: true });
}
