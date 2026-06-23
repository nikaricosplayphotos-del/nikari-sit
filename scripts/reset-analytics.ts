import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");

  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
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
}

async function main() {
  loadEnvLocal();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Missing Supabase environment variables.");
  }

  const supabase = createClient(url, key);

  const { error: photosError } = await supabase.from("photos").update({ downloads: 0, views: 0 }).not("id", "is", null);

  if (photosError) {
    throw new Error(photosError.message);
  }

  const { error: siteError } = await supabase.from("site_daily_views").delete().not("day", "is", null);

  if (siteError) {
    throw new Error(siteError.message);
  }

  const { error: visitNotificationsError } = await supabase
    .from("site_visit_notifications")
    .delete()
    .not("id", "is", null);

  if (visitNotificationsError && !/site_visit_notifications/i.test(visitNotificationsError.message)) {
    throw new Error(visitNotificationsError.message);
  }

  const { data, error: sumError } = await supabase.from("photos").select("views, downloads");

  if (sumError) {
    throw new Error(sumError.message);
  }

  const totals = (data ?? []).reduce(
    (acc, row) => ({
      views: acc.views + (row.views ?? 0),
      downloads: acc.downloads + (row.downloads ?? 0)
    }),
    { views: 0, downloads: 0 }
  );

  console.log(`Views de fotos: ${totals.views}`);
  console.log(`Downloads: ${totals.downloads}`);
  console.log("Visitas diárias: tabela site_daily_views limpa.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
