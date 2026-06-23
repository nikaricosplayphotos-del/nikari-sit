import { NextResponse } from "next/server";
import { requireActiveUser } from "@/services/authService";
import { getCurrentUserFavoritePhotoIds, toggleFavorite } from "@/services/favoriteService";

export async function GET() {
  const profile = await requireActiveUser();

  if (!profile) {
    return NextResponse.json({ error: "Faça login com uma conta ativa." }, { status: 401 });
  }

  const photoIds = [...(await getCurrentUserFavoritePhotoIds())];

  return NextResponse.json({ photoIds });
}

export async function POST(request: Request) {
  const profile = await requireActiveUser();

  if (!profile) {
    return NextResponse.json({ error: "Faça login com uma conta ativa." }, { status: 401 });
  }

  const body = (await request.json()) as { photoId?: string };

  if (!body.photoId) {
    return NextResponse.json({ error: "photoId obrigatório." }, { status: 400 });
  }

  try {
    const result = await toggleFavorite(body.photoId, profile.id);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erro ao favoritar." },
      { status: 500 }
    );
  }
}
