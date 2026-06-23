import { PassThrough } from "node:stream";
import { Readable } from "node:stream";
import { ZipArchive } from "archiver";
import { NextResponse } from "next/server";
import { resolvePhotoDownloadFilename } from "@/lib/photos/download";
import { MAX_PUBLIC_SELECTION } from "@/lib/photos/selection";
import { getPhotoFullUrl } from "@/lib/photos/urls";
import { recordPhotoDownloads } from "@/services/downloadNotificationService";
import { getPhotosByIds } from "@/services/photoService";

export const runtime = "nodejs";

type BulkDownloadBody = {
  photoIds?: string[];
};

function isValidPhotoIds(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((id) => typeof id === "string" && id.length > 0);
}

export async function POST(request: Request) {
  let body: BulkDownloadBody;

  try {
    body = (await request.json()) as BulkDownloadBody;
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  if (!isValidPhotoIds(body.photoIds)) {
    return NextResponse.json({ error: "Informe os IDs das fotos para download." }, { status: 400 });
  }

  const uniqueIds = Array.from(new Set(body.photoIds));

  if (!uniqueIds.length || uniqueIds.length > MAX_PUBLIC_SELECTION) {
    return NextResponse.json(
      { error: `Selecione entre 1 e ${MAX_PUBLIC_SELECTION} fotos para download.` },
      { status: 400 }
    );
  }

  const photos = await getPhotosByIds(uniqueIds);

  if (!photos.length) {
    return NextResponse.json({ error: "Nenhuma foto encontrada para download." }, { status: 404 });
  }

  void recordPhotoDownloads(photos).catch(() => undefined);

  const archive = new ZipArchive({ zlib: { level: 6 } });
  const passThrough = new PassThrough();

  archive.on("error", () => {
    passThrough.destroy();
  });

  archive.pipe(passThrough);

  const usedNames = new Set<string>();

  for (const photo of photos) {
    const fullUrl = getPhotoFullUrl(photo);

    if (!fullUrl) {
      continue;
    }

    const upstream = await fetch(fullUrl, { cache: "no-store" });

    if (!upstream.ok || !upstream.body) {
      continue;
    }

    let filename = resolvePhotoDownloadFilename(photo.title, fullUrl);
    let suffix = 1;

    while (usedNames.has(filename)) {
      const extension = filename.includes(".") ? `.${filename.split(".").pop()}` : "";
      const base = extension ? filename.slice(0, -extension.length) : filename;
      filename = `${base}-${suffix}${extension}`;
      suffix += 1;
    }

    usedNames.add(filename);

    const buffer = Buffer.from(await upstream.arrayBuffer());
    archive.append(buffer, { name: filename });
  }

  void archive.finalize();

  const webStream = Readable.toWeb(passThrough) as ReadableStream;

  return new NextResponse(webStream, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="nikari-selecao.zip"',
      "Cache-Control": "private, no-store"
    }
  });
}
