import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { purgeUnusedB2Variants } from "../lib/b2/purgeUnusedVariants";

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

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

async function main() {
  loadEnvLocal();

  const dryRun = process.argv.includes("--dry-run");

  if (dryRun) {
    console.log("Modo simulação — nenhum arquivo será apagado.\n");
  }

  const result = await purgeUnusedB2Variants(dryRun);

  console.log(`Thumbnails a remover: ${result.thumbnailsDeleted}`);
  console.log(`Órfãos a remover: ${result.orphansDeleted}`);
  console.log(`thumbnail_key a limpar no DB: ${result.thumbnailKeysCleared}`);
  console.log(`Espaço estimado: ${formatBytes(result.bytesFreedEstimate)}`);

  if (result.failed.length) {
    console.error(`\nFalhas (${result.failed.length}):`);
    for (const fileName of result.failed) {
      console.error(`  - ${fileName}`);
    }
    process.exit(1);
  }

  if (dryRun) {
    console.log("\nRode sem --dry-run para aplicar a limpeza.");
    return;
  }

  console.log("\nLimpeza concluída.");
}

void main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
