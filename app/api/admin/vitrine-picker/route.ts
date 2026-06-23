import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/services/authService";
import { getVitrinePickerPhotos, type VitrinePickerMode } from "@/services/photos/vitrinePickerOps";

export async function GET(request: Request) {
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? undefined;
  const mode = (searchParams.get("mode") ?? "cosplayer") as VitrinePickerMode;
  const scanOffset = Number(searchParams.get("scanOffset") ?? "0");
  const limit = Number(searchParams.get("limit") ?? "50");

  if (mode !== "cosplayer" && mode !== "tags") {
    return NextResponse.json({ error: "Modo inválido." }, { status: 400 });
  }

  const result = await getVitrinePickerPhotos({
    query,
    mode,
    scanOffset: Number.isFinite(scanOffset) ? scanOffset : 0,
    limit: Number.isFinite(limit) ? Math.min(limit, 50) : 50
  });

  return NextResponse.json(result);
}
