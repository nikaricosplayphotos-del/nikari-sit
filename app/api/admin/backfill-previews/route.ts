import { NextResponse } from "next/server";
import { revalidatePublicSiteViews } from "@/lib/cache/siteRevalidation";
import { backfillMissingPhotoPreviews, getMissingPhotoPreviewStats, BACKFILL_PREVIEW_BATCH_SIZE } from "@/lib/photos/backfillPreviews";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: NextResponse.json({ error: "Não autenticado." }, { status: 401 }) };
  }

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();

  if (profile?.role !== "admin") {
    return { error: NextResponse.json({ error: "Acesso negado." }, { status: 403 }) };
  }

  return { error: null };
}

export async function GET() {
  const auth = await requireAdmin();

  if (auth.error) {
    return auth.error;
  }

  try {
    const stats = await getMissingPhotoPreviewStats();
    return NextResponse.json(stats);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha ao consultar previews pendentes.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();

  if (auth.error) {
    return auth.error;
  }

  const { searchParams } = new URL(request.url);
  const limitParam = searchParams.get("limit");
  const parsedLimit = limitParam ? Number(limitParam) : BACKFILL_PREVIEW_BATCH_SIZE;
  const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : BACKFILL_PREVIEW_BATCH_SIZE;
  const force = searchParams.get("force") === "1";

  try {
    const summary = await backfillMissingPhotoPreviews(limit, force);

    if ((summary.success ?? 0) > 0) {
      revalidatePublicSiteViews();
    }

    return NextResponse.json(summary);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha ao gerar previews.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
