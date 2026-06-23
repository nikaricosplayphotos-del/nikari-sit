import { NextResponse } from "next/server";
import { getPublishedThemeConfig } from "@/lib/themes/publishedConfig";
import type { ThemeId } from "@/lib/themes/types";

type RouteParams = { params: Promise<{ themeId: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { themeId } = await params;

  if (!themeId) {
    return NextResponse.json({ error: "Tema inválido." }, { status: 400 });
  }

  const config = await getPublishedThemeConfig(themeId as ThemeId);
  return NextResponse.json(config);
}
