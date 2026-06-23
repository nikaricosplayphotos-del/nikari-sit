import { NextResponse } from "next/server";
import { incrementPhotoViews } from "@/services/photoService";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  if (!id) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }

  await incrementPhotoViews([id]);
  return NextResponse.json({ ok: true });
}
