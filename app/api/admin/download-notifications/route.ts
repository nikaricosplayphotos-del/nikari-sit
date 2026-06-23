import { NextResponse } from "next/server";
import {
  clearAdminNotifications,
  getAdminNotifications,
  markAdminNotificationsRead
} from "@/services/adminNotificationService";
import { getCurrentProfile } from "@/services/authService";

export async function GET(request: Request) {
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? 20), 1), 50);

  try {
    const payload = await getAdminNotifications(limit);
    return NextResponse.json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível carregar notificações.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

type PatchBody = {
  ids?: string[];
  all?: boolean;
};

export async function PATCH(request: Request) {
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  let body: PatchBody;

  try {
    body = (await request.json()) as PatchBody;
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  if (!body.all && !body.ids?.length) {
    return NextResponse.json({ error: "Informe ids ou all=true." }, { status: 400 });
  }

  try {
    await markAdminNotificationsRead(body);
    const payload = await getAdminNotifications();
    return NextResponse.json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível atualizar notificações.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE() {
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    await clearAdminNotifications();
    const payload = await getAdminNotifications();
    return NextResponse.json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível limpar notificações.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
