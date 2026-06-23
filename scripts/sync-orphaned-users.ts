import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { syncOrphanedAuthUsers } from "../lib/auth/repairAuthUser";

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
    // .env.local is optional for CI.
  }
}

async function main() {
  loadEnvLocal();

  const synced = await syncOrphanedAuthUsers();
  console.log(`Sincronizados ${synced} usuário(s) órfão(s).`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
