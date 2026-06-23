import { NextResponse } from "next/server";
import { repairAuthUserByEmail, syncOrphanedAuthUsers } from "@/lib/auth/repairAuthUser";
import { requireAdmin } from "@/services/authService";
import { listAdminUsers } from "@/services/userService";

export async function GET() {
  const admin = await requireAdmin();

  if (!admin) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const users = await listAdminUsers();

  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();

  if (!admin) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  let email: string | null = null;

  try {
    const body = (await request.json()) as { email?: string };
    email = body.email?.trim() ?? null;
  } catch {
    email = null;
  }

  if (email) {
    const result = await repairAuthUserByEmail(email);
    const users = await listAdminUsers();

    return NextResponse.json({ result, users });
  }

  const synced = await syncOrphanedAuthUsers();
  const users = await listAdminUsers();

  return NextResponse.json({ synced, users });
}
