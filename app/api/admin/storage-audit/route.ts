import { NextResponse } from "next/server";
import { deleteB2Files } from "@/lib/b2/delete";
import { auditB2Storage, getReferencedB2FileNames } from "@/lib/b2/storageAudit";
import { requireAdmin } from "@/services/authService";

export async function GET(request: Request) {
  const admin = await requireAdmin();

  if (!admin) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const orphansOnly = searchParams.get("orphansOnly") === "1";
  const limitParam = Number(searchParams.get("limit") ?? "500");
  const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 2000) : 500;

  try {
    const report = await auditB2Storage({ orphansOnly, limit });
    return NextResponse.json(report);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Falha ao auditar armazenamento." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const admin = await requireAdmin();

  if (!admin) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const body = (await request.json()) as {
    fileNames?: string[];
    dryRun?: boolean;
    confirmation?: string;
  };

  const fileNames = (body.fileNames ?? []).map((name) => name.trim()).filter(Boolean);

  if (!fileNames.length) {
    return NextResponse.json({ error: "Selecione ao menos um arquivo." }, { status: 400 });
  }

  if (fileNames.length > 200) {
    return NextResponse.json({ error: "Máximo de 200 arquivos por operação." }, { status: 400 });
  }

  const dryRun = body.dryRun !== false;

  if (!dryRun && body.confirmation !== "DELETE") {
    return NextResponse.json(
      { error: "Confirmação inválida. Digite DELETE para remover arquivos." },
      { status: 400 }
    );
  }

  try {
    const referenced = await getReferencedB2FileNames();
    const blocked = fileNames.filter((name) => referenced.has(name));

    if (blocked.length) {
      return NextResponse.json(
        {
          error: "Alguns arquivos ainda estão referenciados no banco e não podem ser removidos.",
          blocked
        },
        { status: 400 }
      );
    }

    const report = await auditB2Storage({ limit: 10000 });
    const knownFiles = new Set(report.entries.map((entry) => entry.fileName));
    const unknown = fileNames.filter((name) => !knownFiles.has(name));

    if (unknown.length) {
      return NextResponse.json(
        {
          error: "Alguns arquivos não foram encontrados na última varredura. Execute o scan novamente.",
          unknown
        },
        { status: 400 }
      );
    }

    const bytesEstimate = report.entries
      .filter((entry) => fileNames.includes(entry.fileName))
      .reduce((sum, entry) => sum + entry.bytes, 0);

    if (dryRun) {
      return NextResponse.json({
        dryRun: true,
        selected: fileNames.length,
        bytesEstimate,
        fileNames
      });
    }

    const result = await deleteB2Files(fileNames);

    return NextResponse.json({
      dryRun: false,
      deleted: result.deleted,
      failed: result.failed,
      bytesEstimate
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Falha ao processar limpeza." },
      { status: 500 }
    );
  }
}
