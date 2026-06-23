import { NextResponse } from "next/server";
import { requireAdmin } from "@/services/authService";
import { countPendingUsers } from "@/services/userService";

export async function GET() {
  const admin = await requireAdmin();

  if (!admin) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const count = await countPendingUsers();

  return NextResponse.json({ count });
}
