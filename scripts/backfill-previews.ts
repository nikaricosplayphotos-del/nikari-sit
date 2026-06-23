import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { backfillMissingPhotoPreviews } from "../lib/photos/backfillPreviews";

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

const PREVIEW_URL_SQL = "alter table public.photos add column if not exists preview_url text;";

function printMigrationHelp() {
  console.error("\nA coluna preview_url ainda não existe no Supabase.");
  console.error("Opção 1 — SQL Editor (recomendado): cole e execute (ou use supabase/schema.sql):\n");
  console.error(PREVIEW_URL_SQL);
  console.error("\nOpção 2 — adicione DATABASE_URL no .env.local (Settings → Database → URI)");
  console.error("e rode novamente: npm run backfill-previews\n");
}

async function migratePreviewColumnsWithPg() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    return false;
  }

  const { Client } = await import("pg");
  const client = new Client({ connectionString: databaseUrl });

  await client.connect();
  await client.query(PREVIEW_URL_SQL);
  await client.end();

  console.log("Migração aplicada via DATABASE_URL.");
  return true;
}

async function ensurePreviewColumns() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórios.");
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);
  let { error } = await supabase.from("photos").select("preview_url,thumbnail_key").limit(1);

  if (error && /preview_url/i.test(error.message)) {
    const migrated = await migratePreviewColumnsWithPg().catch(() => false);

    if (!migrated) {
      printMigrationHelp();
      process.exit(1);
    }

    ({ error } = await supabase.from("photos").select("preview_url,thumbnail_key").limit(1));
  }

  if (error) {
    throw new Error(error.message);
  }
}

async function main() {
  loadEnvLocal();
  await ensurePreviewColumns();

  const limitArg = process.argv.find((arg) => arg.startsWith("--limit="));
  const limit = limitArg ? Number(limitArg.split("=")[1]) : undefined;
  const force = process.argv.includes("--force");

  const summary = await backfillMissingPhotoPreviews(limit, force);

  if (!summary.total) {
    console.log("Nenhuma foto precisa de preview.");
    return;
  }

  console.log(`Gerando preview para ${summary.total} foto(s)...`);

  for (const [index, result] of summary.results.entries()) {
    const label = `${index + 1}/${summary.total} ${result.title || result.id}`;

    if (result.ok) {
      console.log(`OK  ${label}`);
      console.log(`    ${result.previewUrl}`);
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
