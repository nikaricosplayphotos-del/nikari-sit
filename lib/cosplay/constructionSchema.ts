import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const PREVIEW_NOTE_PREFIX = "__preview__:";
const PURCHASED_NOTE_PREFIX = "__purchased__:true";

let migrationAttempted = false;

export function encodePreviewInNotes(notes: string | null | undefined, previewUrl: string | null | undefined) {
  const cleaned = (notes ?? "")
    .split("\n")
    .filter((line) => !line.startsWith(PREVIEW_NOTE_PREFIX) && line !== PURCHASED_NOTE_PREFIX)
    .join("\n")
    .trim();

  const lines = [...(cleaned ? [cleaned] : [])];
  if (previewUrl?.trim()) {
    lines.push(`${PREVIEW_NOTE_PREFIX}${previewUrl.trim()}`);
  }

  return lines.length ? lines.join("\n") : null;
}

export function decodePreviewFromNotes(notes: string | null | undefined) {
  const line = (notes ?? "")
    .split("\n")
    .find((entry) => entry.startsWith(PREVIEW_NOTE_PREFIX));

  return line ? line.slice(PREVIEW_NOTE_PREFIX.length).trim() : null;
}

export function encodePurchasedInNotes(notes: string | null | undefined, purchased: boolean) {
  const withoutFlag = (notes ?? "")
    .split("\n")
    .filter((line) => line !== PURCHASED_NOTE_PREFIX)
    .join("\n")
    .trim();

  if (!purchased) {
    return withoutFlag || null;
  }

  return withoutFlag ? `${withoutFlag}\n${PURCHASED_NOTE_PREFIX}` : PURCHASED_NOTE_PREFIX;
}

export function decodePurchasedFromNotes(notes: string | null | undefined) {
  return (notes ?? "").split("\n").includes(PURCHASED_NOTE_PREFIX);
}

const FILE_VALUE_PREFIX = "__file_value__:";

export function encodeStlFileValueField(printerUsed: string | null | undefined, fileValue: number | null | undefined) {
  if (fileValue == null || Number.isNaN(fileValue)) {
    return printerUsed?.trim() || null;
  }

  return `${FILE_VALUE_PREFIX}${fileValue}`;
}

export function decodeStlFileValue(printerUsed: string | null | undefined, fileValue: number | null | undefined) {
  if (fileValue != null && !Number.isNaN(fileValue)) {
    return fileValue;
  }

  const raw = printerUsed?.trim();
  if (!raw?.startsWith(FILE_VALUE_PREFIX)) {
    return null;
  }

  const parsed = Number(raw.slice(FILE_VALUE_PREFIX.length));
  return Number.isNaN(parsed) ? null : parsed;
}

export function encodeStlPreviewField(scaleUsed: string | null | undefined, previewUrl: string | null | undefined) {
  if (previewUrl?.trim()) {
    return `${PREVIEW_NOTE_PREFIX}${previewUrl.trim()}`;
  }

  return scaleUsed?.trim() || null;
}

export function decodeStlPreview(scaleUsed: string | null | undefined, previewUrl: string | null | undefined) {
  if (previewUrl?.trim()) {
    return previewUrl.trim();
  }

  return decodePreviewFromNotes(scaleUsed);
}

export function encodeStlPurchasedField(estimatedTime: string | null | undefined, purchased: boolean) {
  if (!purchased) {
    return estimatedTime?.trim() || null;
  }

  return PURCHASED_NOTE_PREFIX;
}

export function decodeStlPurchased(estimatedTime: string | null | undefined, purchased: boolean | undefined) {
  if (purchased != null) {
    return purchased;
  }

  return estimatedTime?.trim() === PURCHASED_NOTE_PREFIX;
}

export function isMissingSchemaColumnError(message: string, column: string) {
  return new RegExp(`Could not find the '${column}' column`, "i").test(message);
}

export function isMissingSchemaTableError(message: string, table: string) {
  return new RegExp(`Could not find the table.+${table}`, "i").test(message);
}

export async function ensureCosplayConstructionSchema() {
  if (migrationAttempted) {
    return;
  }

  migrationAttempted = true;
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    return;
  }

  try {
    const migrationPath = resolve(process.cwd(), "supabase/migrations/20260620_construction_refresh.sql");
    const clothingMigrationPath = resolve(process.cwd(), "supabase/migrations/20260619_clothing_purchased.sql");
    const sql = [readFileSync(migrationPath, "utf8"), readFileSync(clothingMigrationPath, "utf8")].join("\n");
    const { Client } = await import("pg");
    const client = new Client({ connectionString: databaseUrl });

    await client.connect();
    await client.query(sql);
    await client.end();
  } catch {
    // Fallbacks in actions handle older schemas.
  }
}
