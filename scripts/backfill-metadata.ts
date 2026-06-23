import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { backfillMissingPhotoMetadata } from "../lib/photos/backfillMetadata";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");

  try {
    const content = readFileSync(envPath, "utf8");

    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();

      if (!trimmed || trimmed.startsWith("#")) {
        continue;
      }

      const separator = trimmed.indexOf("=");

      if (separator === -1) {
        continue;
      }

      const key = trimmed.slice(0, separator).trim();
      let value = trimmed.slice(separator + 1).trim();

      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  } catch {
    throw new Error("Não foi possível ler .env.local. Rode o script na raiz do projeto.");
  }
}

const METADATA_COLUMNS_SQL = `alter table public.photos
  add column if not exists width integer,
  add column if not exists height integer,
  add column if not exists file_size_bytes bigint;`;

function printMigrationHelp() {
  console.error("\nAs colunas width, height ou file_size_bytes ainda não existem no Supabase.");
  console.error("Cole e execute no SQL Editor (ou use supabase/schema.sql):\n");
  console.error(METADATA_COLUMNS_SQL);
  console.error("\nOu adicione DATABASE_URL no .env.local e rode novamente: npm run backfill-metadata\n");
}

async function migrateMetadataColumnsWithPg() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    return false;
  }

  const { Client } = await import("pg");
  const client = new Client({ connectionString: databaseUrl });

  await client.connect();
  await client.query(METADATA_COLUMNS_SQL);
  await client.end();

  console.log("Migração aplicada via DATABASE_URL.");
  return true;
}

async function ensureMetadataColumns() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórios.");
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);
  let { error } = await supabase.from("photos").select("width,height,file_size_bytes").limit(1);

  if (error && /(width|height|file_size_bytes)/i.test(error.message)) {
    const migrated = await migrateMetadataColumnsWithPg().catch(() => false);

    if (!migrated) {
      printMigrationHelp();
      process.exit(1);
    }

    ({ error } = await supabase.from("photos").select("width,height,file_size_bytes").limit(1));
  }

  if (error) {
    throw new Error(error.message);
  }
}

async function main() {
  loadEnvLocal();
  await ensureMetadataColumns();

  const limitArg = process.argv.find((arg) => arg.startsWith("--limit="));
  const limit = limitArg ? Number(limitArg.split("=")[1]) : undefined;
  const force = process.argv.includes("--force");

  const summary = await backfillMissingPhotoMetadata(limit, force);

  if (!summary.total) {
    console.log("Nenhuma foto precisa de metadados de imagem.");
    return;
  }

  console.log(`Preenchendo resolução e tamanho para ${summary.total} foto(s)...`);

  for (const [index, result] of summary.results.entries()) {
    const label = `${index + 1}/${summary.total} ${result.title || result.id}`;

    if (result.ok) {
      console.log(`OK  ${label}`);
      console.log(`    ${result.width}×${result.height} · ${result.file_size_bytes} bytes`);
      continue;
    }

    console.error(`ERR ${label}`);
    console.error(`    ${result.error}`);
  }

  console.log(`\nConcluído: ${summary.success} ok, ${summary.failed} erro(s).`);
}

void main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
