import { b2FileNameFromPublicUrl } from "@/lib/b2/delete";
import { listB2FilesByPrefix } from "@/lib/b2/storage";
import { createServiceRoleClient } from "@/lib/supabase/server";

export type StorageAuditCategory = "photos" | "cosplay" | "legacy_thumbnails" | "pending";

export type StorageAuditEntry = {
  fileName: string;
  publicUrl: string;
  bytes: number;
  referenced: boolean;
  sourceTable: string;
  category: StorageAuditCategory;
  deletionCandidate: boolean;
};

export type StorageAuditReport = {
  scannedAt: string;
  totalFiles: number;
  referencedFiles: number;
  orphanFiles: number;
  duplicateCandidates: number;
  reclaimableBytes: number;
  totalBytes: number;
  byCategory: Record<StorageAuditCategory, { total: number; orphans: number; bytes: number }>;
  entries: StorageAuditEntry[];
};

type ReferencedFile = {
  fileName: string;
  sourceTable: string;
};

function getPublicB2Base() {
  return (
    process.env.B2_PUBLIC_URL?.replace(/\/$/, "") ??
    process.env.NEXT_PUBLIC_B2_PUBLIC_URL?.replace(/\/$/, "") ??
    ""
  );
}

function toPublicUrl(fileName: string) {
  const base = getPublicB2Base();
  return base ? `${base}/${fileName}` : fileName;
}

function addReference(
  referenced: Map<string, ReferencedFile>,
  candidate: string | null | undefined,
  sourceTable: string
) {
  const trimmed = candidate?.trim();

  if (!trimmed || trimmed.startsWith("pending/")) {
    return;
  }

  referenced.set(trimmed, { fileName: trimmed, sourceTable });
}

function addUrlReference(
  referenced: Map<string, ReferencedFile>,
  url: string | null | undefined,
  sourceTable: string
) {
  const fileName = b2FileNameFromPublicUrl(url);

  if (fileName) {
    addReference(referenced, fileName, sourceTable);
  }
}

function collectVisualComparisonUrls(row: Record<string, unknown>) {
  const urls: string[] = [];

  for (const field of ["original_image_url", "comparison_image_url"] as const) {
    const value = row[field];

    if (typeof value === "string" && value.trim()) {
      urls.push(value);
    }
  }

  if (Array.isArray(row.images)) {
    for (const image of row.images) {
      if (!image || typeof image !== "object") {
        continue;
      }

      for (const key of ["url", "original_url", "comparison_url"] as const) {
        const value = (image as Record<string, string | undefined>)[key];

        if (typeof value === "string" && value.trim()) {
          urls.push(value);
        }
      }
    }
  }

  return urls;
}

async function collectReferencedFiles() {
  const supabase = createServiceRoleClient();
  const referenced = new Map<string, ReferencedFile>();

  const { data: photos, error: photosError } = await supabase
    .from("photos")
    .select("url,preview_url,b2_key,thumbnail_key");

  if (photosError) {
    throw new Error(photosError.message);
  }

  for (const row of photos ?? []) {
    addReference(referenced, row.b2_key, "photos.b2_key");
    addReference(referenced, row.thumbnail_key, "photos.thumbnail_key");
    addUrlReference(referenced, row.url, "photos.url");
    addUrlReference(referenced, row.preview_url, "photos.preview_url");
  }

  const cosplayTables: Array<{ table: string; fields: string[] }> = [
    { table: "cosplay_projects", fields: ["cover_image_url"] },
    { table: "cosplay_references", fields: ["file_url"] },
    { table: "cosplay_clothing_options", fields: ["preview_image_url"] },
    { table: "cosplay_stl_files", fields: ["file_url"] },
    { table: "cosplay_visual_comparisons", fields: ["original_image_url", "comparison_image_url"] }
  ];

  for (const { table, fields } of cosplayTables) {
    const { data, error } = await supabase.from(table).select("*");

    if (error) {
      throw new Error(`${table}: ${error.message}`);
    }

    for (const row of (data ?? []) as Record<string, unknown>[]) {
      for (const field of fields) {
        addUrlReference(referenced, row[field] as string | null | undefined, `${table}.${field}`);
      }

      if (table === "cosplay_visual_comparisons") {
        for (const url of collectVisualComparisonUrls(row)) {
          addUrlReference(referenced, url, `${table}.images`);
        }
      }
    }
  }

  const { data: competitionPlans, error: competitionError } = await supabase
    .from("cosplay_competition_plans")
    .select("attachments");

  if (competitionError) {
    throw new Error(competitionError.message);
  }

  for (const row of competitionPlans ?? []) {
    if (!Array.isArray(row.attachments)) {
      continue;
    }

    for (const attachment of row.attachments) {
      if (!attachment || typeof attachment !== "object") {
        continue;
      }

      addUrlReference(
        referenced,
        (attachment as { url?: string }).url,
        "cosplay_competition_plans.attachments"
      );
    }
  }

  return referenced;
}

function categorizeFileName(fileName: string): StorageAuditCategory {
  if (fileName.startsWith("pending/")) {
    return "pending";
  }

  if (fileName.startsWith("photos/thumbnails/")) {
    return "legacy_thumbnails";
  }

  if (fileName.startsWith("cosplay/")) {
    return "cosplay";
  }

  return "photos";
}

function isDeletionCandidate(fileName: string, referenced: boolean) {
  return !referenced;
}

export async function getReferencedB2FileNames() {
  const referenced = await collectReferencedFiles();
  return referenced;
}

export async function auditB2Storage(options?: { orphansOnly?: boolean; limit?: number }) {
  const referenced = await collectReferencedFiles();
  const [photoFiles, cosplayFiles] = await Promise.all([
    listB2FilesByPrefix("photos/"),
    listB2FilesByPrefix("cosplay/")
  ]);

  const allFiles = [...photoFiles, ...cosplayFiles];
  const seenNames = new Set<string>();
  let duplicateCandidates = 0;

  const entries: StorageAuditEntry[] = [];

  for (const file of allFiles) {
    if (seenNames.has(file.fileName)) {
      duplicateCandidates += 1;
      continue;
    }

    seenNames.add(file.fileName);

    const ref = referenced.get(file.fileName);
    const category = categorizeFileName(file.fileName);
    const entry: StorageAuditEntry = {
      fileName: file.fileName,
      publicUrl: toPublicUrl(file.fileName),
      bytes: file.contentLength,
      referenced: Boolean(ref),
      sourceTable: ref?.sourceTable ?? "—",
      category,
      deletionCandidate: isDeletionCandidate(file.fileName, Boolean(ref))
    };

    if (!options?.orphansOnly || entry.deletionCandidate) {
      entries.push(entry);
    }
  }

  entries.sort((a, b) => {
    if (a.deletionCandidate !== b.deletionCandidate) {
      return a.deletionCandidate ? -1 : 1;
    }

    return b.bytes - a.bytes;
  });

  const limitedEntries = options?.limit ? entries.slice(0, options.limit) : entries;

  const byCategory: StorageAuditReport["byCategory"] = {
    photos: { total: 0, orphans: 0, bytes: 0 },
    cosplay: { total: 0, orphans: 0, bytes: 0 },
    legacy_thumbnails: { total: 0, orphans: 0, bytes: 0 },
    pending: { total: 0, orphans: 0, bytes: 0 }
  };

  for (const entry of entries) {
    const bucket = byCategory[entry.category];
    bucket.total += 1;
    bucket.bytes += entry.bytes;

    if (entry.deletionCandidate) {
      bucket.orphans += 1;
    }
  }

  const orphanFiles = entries.filter((entry) => entry.deletionCandidate);
  const referencedFiles = entries.length - orphanFiles.length;
  const reclaimableBytes = orphanFiles.reduce((sum, entry) => sum + entry.bytes, 0);
  const totalBytes = entries.reduce((sum, entry) => sum + entry.bytes, 0);

  return {
    scannedAt: new Date().toISOString(),
    totalFiles: entries.length,
    referencedFiles,
    orphanFiles: orphanFiles.length,
    duplicateCandidates,
    reclaimableBytes,
    totalBytes,
    byCategory,
    entries: limitedEntries
  } satisfies StorageAuditReport;
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}
