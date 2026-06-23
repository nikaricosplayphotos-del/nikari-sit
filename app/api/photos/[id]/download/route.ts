import { NextResponse } from "next/server";
import { resolvePhotoDownloadFilename } from "@/lib/photos/download";
import { getPhotoFullUrl } from "@/lib/photos/urls";
import { recordPhotoDownload } from "@/services/downloadNotificationService";
import { getPhotoById } from "@/services/photoService";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const photo = await getPhotoById(id);

  if (!photo) {
    return NextResponse.json({ error: "Foto não encontrada." }, { status: 404 });
  }

  const fullUrl = getPhotoFullUrl(photo);

  if (!fullUrl) {
    return NextResponse.json({ error: "Arquivo original indisponível." }, { status: 404 });
  }

  const upstream = await fetch(fullUrl, { cache: "no-store" });

  if (!upstream.ok) {
    return NextResponse.json({ error: "Não foi possível baixar o arquivo original." }, { status: 502 });
  }

  const filename = resolvePhotoDownloadFilename(photo.title, fullUrl);
  const contentType = upstream.headers.get("content-type") ?? "application/octet-stream";

  void recordPhotoDownload(photo).catch(() => undefined);

  return new NextResponse(upstream.body, {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store"
    }
  });
}
