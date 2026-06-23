import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/services/authService";
import { getCosplayerProfile, upsertCosplayerProfile } from "@/services/cosplayerProfileService";

export async function GET(request: Request) {
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug")?.trim();

  if (!slug) {
    return NextResponse.json({ error: "Slug obrigatório." }, { status: 400 });
  }

  const cosplayerProfile = await getCosplayerProfile(slug);
  return NextResponse.json({ profile: cosplayerProfile });
}

export async function PUT(request: Request) {
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const body = (await request.json()) as {
    slug?: string;
    displayName?: string;
    externalUrl?: string | null;
  };

  const slug = body.slug?.trim();
  const displayName = body.displayName?.trim();

  if (!slug || slug === "__sem_cosplayer__") {
    return NextResponse.json({ error: "Cosplayer inválido." }, { status: 400 });
  }

  if (!displayName) {
    return NextResponse.json({ error: "Informe o nome do cosplayer." }, { status: 400 });
  }

  const cosplayerProfile = await upsertCosplayerProfile({
    slug,
    displayName,
    externalUrl: body.externalUrl ?? null
  });

  return NextResponse.json({ profile: cosplayerProfile });
}
