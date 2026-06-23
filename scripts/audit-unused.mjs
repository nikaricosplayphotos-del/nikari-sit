import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKIP = new Set(["node_modules", ".next", ".git", ".vercel"]);
const CODE_EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".css"]);

function walk(dir, files = [], dirs = []) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return { files, dirs };
  }

  for (const entry of entries) {
    if (SKIP.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(ROOT, full).split(path.sep).join("/");

    if (entry.isDirectory()) {
      dirs.push(rel);
      walk(full, files, dirs);
    } else if (CODE_EXT.has(path.extname(entry.name)) || entry.name.endsWith(".md")) {
      files.push(rel);
    }
  }

  return { files, dirs };
}

function normalizePath(p) {
  return path.normalize(p).split(path.sep).join("/");
}

const { files, dirs } = walk(ROOT);

const emptyDirs = dirs.filter((d) => {
  try {
    return fs.readdirSync(path.join(ROOT, d)).length === 0;
  } catch {
    return false;
  }
});

const sourceFiles = files.filter(
  (f) => /\.(tsx?|jsx?|mjs)$/.test(f) && !f.startsWith("scripts/audit-unused.mjs")
);
const fileSet = new Set(sourceFiles);

function resolveImport(from, spec) {
  if (!spec.startsWith(".") && !spec.startsWith("@/")) return null;

  let base = spec.startsWith("@/") ? spec.slice(2) : path.join(path.dirname(from), spec);
  base = normalizePath(base);

  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    `${base}.jsx`,
    `${base}/index.ts`,
    `${base}/index.tsx`,
    `${base}/index.js`
  ];

  for (const candidate of candidates) {
    if (fileSet.has(candidate)) return candidate;
  }

  return null;
}

const importedBy = new Map(sourceFiles.map((f) => [f, new Set()]));
const importRe = /(?:import|export)\s+(?:[^'";]*\s+from\s+|import\s*)['"]([^'"]+)['"]|require\(['"]([^'"]+)['"]\)/g;

for (const file of sourceFiles) {
  const content = fs.readFileSync(path.join(ROOT, file), "utf8");
  importRe.lastIndex = 0;
  let match;

  while ((match = importRe.exec(content))) {
    const spec = match[1] || match[2];
    const resolved = resolveImport(file, spec);

    if (resolved && resolved !== file) {
      importedBy.get(resolved)?.add(file);
    }
  }
}

function isEntry(file) {
  if (/^app\//.test(file)) return true;
  if (/^(middleware|next\.config|vitest\.config|eslint\.config|postcss\.config|tailwind\.config)/.test(file)) {
    return true;
  }
  if (/\/(page|layout|route|loading|error|not-found|template|default)\.(tsx?|jsx?)$/.test(file)) {
    return true;
  }
  if (file.startsWith("scripts/")) return true;
  return false;
}

const unused = sourceFiles.filter((file) => {
  if (isEntry(file)) return false;
  const refs = importedBy.get(file);
  return !refs || refs.size === 0;
});

function topFolder(p) {
  return p.split("/")[0];
}

const byFolder = {};
for (const file of unused) {
  const folder = topFolder(file);
  (byFolder[folder] ??= []).push(file);
}

const folderStats = {};
for (const file of files) {
  const folder = topFolder(file);
  (folderStats[folder] ??= { total: 0, unused: 0 });
  folderStats[folder].total += 1;
}

for (const file of unused) {
  folderStats[topFolder(file)].unused += 1;
}

console.log("=== STATS ===");
console.log(`Total tracked files: ${files.length}`);
console.log(`Source files: ${sourceFiles.length}`);
console.log(`Empty dirs (project): ${emptyDirs.filter((d) => !d.startsWith(".next")).length}`);
console.log(`Potentially unused source: ${unused.length}`);
console.log("");

console.log("=== FOLDER FILE COUNTS ===");
for (const [folder, stats] of Object.entries(folderStats).sort()) {
  console.log(`  ${folder}: ${stats.total} files (${stats.unused} possibly unused)`);
}
console.log("");

console.log("=== EMPTY DIRS (excluding .next) ===");
for (const dir of emptyDirs.filter((d) => !d.startsWith(".next") && !d.startsWith("node_modules"))) {
  console.log(`  ${dir}`);
}
console.log("");

console.log("=== POTENTIALLY UNUSED SOURCE FILES ===");
for (const [folder, list] of Object.entries(byFolder).sort()) {
  console.log(`\n[${folder}] ${list.length}`);
  for (const file of list.sort()) {
    console.log(`  ${file}`);
  }
}
