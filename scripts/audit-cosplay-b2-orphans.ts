import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { auditB2Storage, formatBytes } from "../lib/b2/storageAudit";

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

async function main() {
  loadEnvLocal();

  const report = await auditB2Storage();

  console.log("B2 STORAGE AUDIT");
  console.log(`Total files: ${report.totalFiles}`);
  console.log(`Referenced: ${report.referencedFiles}`);
  console.log(`Orphan candidates: ${report.orphanFiles}`);
  console.log(`Reclaimable: ${formatBytes(report.reclaimableBytes)}`);
  console.log("");

  for (const entry of report.entries) {
    console.log(
      [
        entry.publicUrl,
        formatBytes(entry.bytes),
        entry.referenced ? "referenced" : "ORPHAN",
        entry.sourceTable,
        entry.deletionCandidate ? "deletion-candidate" : "keep"
      ].join(" | ")
    );
  }
}

void main();
