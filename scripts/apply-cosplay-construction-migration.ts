import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  const content = readFileSync(envPath, "utf8");

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;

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
}

async function migrateWithPg(sql: string) {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return false;
  }

  const { Client } = await import("pg");
  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  await client.query(sql);
  await client.end();
  return true;
}

async function main() {
  loadEnvLocal();

  const migrationFiles = [
    "supabase/migrations/20260619_clothing_purchased.sql",
    "supabase/migrations/20260620_construction_refresh.sql"
  ];

  const sql = migrationFiles.map((file) => readFileSync(resolve(process.cwd(), file), "utf8")).join("\n");
  const migrated = await migrateWithPg(sql).catch(() => false);

  if (migrated) {
    console.log("Migrações de construção aplicadas via DATABASE_URL.");
    return;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórios.");
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);
  const { error } = await supabase.from("cosplay_fabrics").select("preview_image_url").limit(1);

  if (!error) {
    console.log("Schema de construção já está atualizado.");
    return;
  }

  console.error("\nCole e execute no SQL Editor do Supabase:\n");
  console.error(sql);
  console.error("\nOu adicione DATABASE_URL no .env.local e rode: npm run migrate-cosplay-construction\n");
  process.exit(1);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
