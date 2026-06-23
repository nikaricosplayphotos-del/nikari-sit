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

  const sql = readFileSync(
    resolve(process.cwd(), "supabase/migrations/20260621_cosplay_project_status_simplify.sql"),
    "utf8"
  );

  const migrated = await migrateWithPg(sql).catch(() => false);

  if (migrated) {
    console.log("Migração de status do projeto aplicada via DATABASE_URL.");
    return;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórios.");
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);
  const { error } = await supabase.from("cosplay_projects").select("status").limit(1);

  if (!error) {
    console.log("Conexão OK. Cole a migração no SQL Editor se o enum ainda não tiver 'iniciado':\n");
    console.error(sql);
    return;
  }

  console.error("\nCole e execute no SQL Editor do Supabase:\n");
  console.error(sql);
  console.error("\nOu adicione DATABASE_URL no .env.local e rode: npm run migrate-cosplay-status\n");
  process.exit(1);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
