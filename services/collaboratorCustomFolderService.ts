import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cosplayerToSlug } from "@/lib/photos/cosplayer";
import { folderIdToIdentifiers } from "@/lib/collaborator/folderIdentifiers";
import { listCustomCollaboratorFolderIds } from "@/collaborator/customFolders";
import { collaboratorSlugToFolderId } from "@/collaborator/shared/slugToFolderId";

const COLLABORATOR_COSPLAYERS_ROOT = join(process.cwd(), "collaborator", "cosplayers");
const CUSTOM_FOLDERS_FILE = join(process.cwd(), "collaborator", "customFolders.ts");
const REGISTRY_FILE = join(process.cwd(), "collaborator", "registry.ts");
const DEFAULT_FOLDER = join(COLLABORATOR_COSPLAYERS_ROOT, "_default");

function listCustomFolderIdsFromDisk() {
  if (!existsSync(COLLABORATOR_COSPLAYERS_ROOT)) {
    return [] as string[];
  }

  return readdirSync(COLLABORATOR_COSPLAYERS_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== "_default" && !entry.name.startsWith("."))
    .map((entry) => entry.name)
    .sort();
}

function listValidCustomFolderIdsFromDisk() {
  return listCustomFolderIdsFromDisk().filter((folderId) =>
    existsSync(join(COLLABORATOR_COSPLAYERS_ROOT, folderId, "ProfileHeaderCard.tsx"))
  );
}

function syncCustomFolderRegistry(folderIds: string[]) {
  writeCustomFoldersFile(folderIds);
  writeRegistryFile(folderIds);
}

/** Pastas custom no disco — sincroniza e remove entradas órfãs do registro. */
export function discoverCustomCollaboratorFolderIds() {
  const validOnDisk = listValidCustomFolderIdsFromDisk();
  const fromRegistry = readCustomFolderIdsFromFile();
  const merged = validOnDisk.sort();
  const registryMatchesDisk =
    merged.length === fromRegistry.length && merged.every((folderId, index) => folderId === fromRegistry[index]);

  if (!registryMatchesDisk) {
    syncCustomFolderRegistry(merged);
  }

  return merged;
}

function readCustomFolderIdsFromFile() {
  const source = readFileSync(CUSTOM_FOLDERS_FILE, "utf8");
  const match = source.match(/CUSTOM_COLLABORATOR_FOLDER_IDS\s*=\s*\[([\s\S]*?)\]\s*as const/);

  if (!match) {
    return listCustomCollaboratorFolderIds();
  }

  return [...match[1].matchAll(/"([^"]+)"/g)].map((item) => item[1]);
}

function writeCustomFoldersFile(folderIds: string[]) {
  const serialized = folderIds.map((id) => `"${id}"`).join(", ");
  const content = `/** Pastas customizadas — espelha collaborator/registry.ts sem importar componentes React. */
export const CUSTOM_COLLABORATOR_FOLDER_IDS = [${serialized}] as const;

export function listCustomCollaboratorFolderIds() {
  return [...CUSTOM_COLLABORATOR_FOLDER_IDS];
}

export function isCustomCollaboratorFolder(folderId: string) {
  return (CUSTOM_COLLABORATOR_FOLDER_IDS as readonly string[]).includes(folderId);
}
`;

  writeFileSync(CUSTOM_FOLDERS_FILE, content, "utf8");
}

function writeRegistryFile(folderIds: string[]) {
  const imports = folderIds
    .map((folderId) => {
      const { componentExport } = folderIdToIdentifiers(folderId);
      return `import { ${componentExport} } from "@/collaborator/cosplayers/${folderId}";`;
    })
    .join("\n");

  const entries = folderIds
    .map((folderId) => {
      const { componentExport } = folderIdToIdentifiers(folderId);
      return `  ${folderId}: ${componentExport}`;
    })
    .join(",\n");

  const headersType =
    folderIds.length > 0
      ? "Record<(typeof CUSTOM_COLLABORATOR_FOLDER_IDS)[number], ComponentType<CollaboratorProfileHeaderProps>>"
      : "Partial<Record<string, ComponentType<CollaboratorProfileHeaderProps>>>";

  const content = `import type { ComponentType } from "react";
import { cosplayerToSlug } from "@/lib/photos/cosplayer";
import { CUSTOM_COLLABORATOR_FOLDER_IDS } from "@/collaborator/customFolders";
import { DefaultProfileHeaderCard } from "@/collaborator/cosplayers/_default";
${imports ? `${imports}\n` : ""}import { collaboratorSlugToFolderId } from "@/collaborator/shared/slugToFolderId";
import type { CollaboratorProfileHeaderProps } from "@/collaborator/shared/types";

/** Pastas customizadas em collaborator/cosplayers/ — sobrescrevem o template _default. */
const CUSTOM_COLLABORATOR_HEADERS: ${headersType} = {
${entries}${entries ? "\n" : ""}};

export function resolveCollaboratorProfileHeaderCard(slug: string) {
  const folderId = collaboratorSlugToFolderId(cosplayerToSlug(slug));
  return CUSTOM_COLLABORATOR_HEADERS[folderId as keyof typeof CUSTOM_COLLABORATOR_HEADERS] ?? DefaultProfileHeaderCard;
}

export { listCustomCollaboratorFolderIds, isCustomCollaboratorFolder } from "@/collaborator/customFolders";
`;

  writeFileSync(REGISTRY_FILE, content, "utf8");
}

function buildConfigFile(folderId: string, slug: string) {
  const { configExport } = folderIdToIdentifiers(folderId);

  return `/** Config customizada — pasta ${folderId} (edite livremente). */
export const ${configExport} = {
  id: "${folderId}",
  slug: "${slug}",
  eyebrow: "Colaborador",
  description:
    "Parceiro criativo da plataforma. Presença recorrente em ensaios e eventos, co-criando histórias visuais com o estúdio.",
  verifiedBadgeLabel: "✦ Verified",
  memberSealLabel: "✦ COLABORADOR ✦",
  memberSealSubLabel: "Part of the creative team",
  features: [
    { icon: "★", label: "Parceria Criativa" },
    { icon: "◆", label: "Perfil Verificado" },
    { icon: "◉", label: "Parte da Comunidade" }
  ]
} as const;
`;
}

function buildProfileHeaderCardFile(folderId: string) {
  const { configExport, componentExport } = folderIdToIdentifiers(folderId);

  return `import { cosplayerDisplayLabel } from "@/lib/photos/cosplayer";
import { toCollaboratorDisplayTitle } from "@/collaborator/shared/utils";
import type { CollaboratorProfileHeaderProps } from "@/collaborator/shared/types";
import { ${configExport} } from "./config";
import "./profile-card.css";

export function ${componentExport}({ cosplayer, profile }: CollaboratorProfileHeaderProps) {
  const config = ${configExport};
  const fallbackLabel = cosplayerDisplayLabel(cosplayer);
  const rawLabel = profile?.display_name?.trim() || fallbackLabel;
  const title = toCollaboratorDisplayTitle(rawLabel);
  const hasAdminProfile = Boolean(profile?.display_name?.trim() || profile?.external_url);

  return (
    <div className="collaborator-profile-card glass-panel relative overflow-hidden rounded-[1.35rem] px-5 py-5 sm:rounded-[2rem] sm:px-7 sm:py-6 md:px-8 md:py-7">
      <div className="collaborator-profile-card__top-highlight" aria-hidden />
      <div className="collaborator-profile-card__glow" aria-hidden />

      <span className="collaborator-profile-card__sweep" aria-hidden />
      <span className="collaborator-profile-card__corner collaborator-profile-card__corner--tl" aria-hidden />
      <span className="collaborator-profile-card__corner collaborator-profile-card__corner--tr" aria-hidden />
      <span className="collaborator-profile-card__corner collaborator-profile-card__corner--bl" aria-hidden />
      <span className="collaborator-profile-card__corner collaborator-profile-card__corner--br" aria-hidden />
      <span className="collaborator-profile-card__film" aria-hidden />

      <span className="collaborator-profile-card__particles" aria-hidden>
        <span className="collaborator-profile-card__particle" />
        <span className="collaborator-profile-card__particle" />
        <span className="collaborator-profile-card__particle" />
        <span className="collaborator-profile-card__particle" />
        <span className="collaborator-profile-card__particle" />
      </span>

      <svg className="collaborator-profile-card__aperture" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3l4.5 7.8M21 12h-9M16.5 19.8L12 12M3 12l4.5-7.8M7.5 19.8L12 12" />
      </svg>

      <span className="collaborator-profile-card__seal" aria-label="Colaborador">
        <span className="collaborator-profile-card__seal-shimmer" aria-hidden />
        <span className="collaborator-profile-card__seal-text">{config.memberSealLabel}</span>
        {config.memberSealSubLabel ? (
          <span className="collaborator-profile-card__seal-sub">{config.memberSealSubLabel}</span>
        ) : null}
      </span>

      <div className="collaborator-profile-card__content relative z-[1]">
        <p className="collaborator-profile-card__eyebrow">{config.eyebrow}</p>

        <div className="collaborator-profile-card__title-row">
          <h1 className="collaborator-profile-card__title">{title}</h1>
          <span className="collaborator-profile-card__verified-badge">
            <span className="collaborator-profile-card__verified-text">{config.verifiedBadgeLabel}</span>
          </span>
        </div>

        {hasAdminProfile && rawLabel !== fallbackLabel ? (
          <p className="collaborator-profile-card__alias">Registrado nas fotos como {fallbackLabel}</p>
        ) : null}

        <p className="collaborator-profile-card__description">{config.description}</p>

        <div className="collaborator-profile-card__divider" aria-hidden />

        <ul className="collaborator-profile-card__features">
          {config.features.map(({ icon, label }) => (
            <li key={label} className="collaborator-profile-card__feature">
              <span className="collaborator-profile-card__feature-icon" aria-hidden>
                {icon}
              </span>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
`;
}

function buildIndexFile(folderId: string) {
  const { configExport, componentExport } = folderIdToIdentifiers(folderId);

  return `export { ${configExport} } from "./config";
export { ${componentExport} } from "./ProfileHeaderCard";
`;
}

export function getCollaboratorCustomFolderId(slug: string) {
  return collaboratorSlugToFolderId(cosplayerToSlug(slug));
}

export function hasCollaboratorCustomFolder(slug: string) {
  const folderId = getCollaboratorCustomFolderId(slug);
  return existsSync(join(COLLABORATOR_COSPLAYERS_ROOT, folderId));
}

function registerExistingCustomFolder(folderId: string) {
  const currentIds = readCustomFolderIdsFromFile();
  const nextIds = [...new Set([...currentIds, folderId])].sort();
  syncCustomFolderRegistry(nextIds);
  return nextIds;
}

export async function createCollaboratorCustomFolder(slug: string) {
  const normalizedSlug = cosplayerToSlug(slug);
  const folderId = collaboratorSlugToFolderId(normalizedSlug);
  const targetDir = join(COLLABORATOR_COSPLAYERS_ROOT, folderId);

  if (!folderId || folderId === "_default") {
    throw new Error("Slug inválido para pasta Colaborador.");
  }

  if (existsSync(targetDir)) {
    const currentIds = readCustomFolderIdsFromFile();

    if (currentIds.includes(folderId)) {
      throw new Error("Esta pasta custom já existe.");
    }

    const customFolderIds = registerExistingCustomFolder(folderId);
    return { folderId, customFolderIds, synced: true as const };
  }

  mkdirSync(targetDir, { recursive: true });

  writeFileSync(join(targetDir, "config.ts"), buildConfigFile(folderId, normalizedSlug), "utf8");
  writeFileSync(join(targetDir, "ProfileHeaderCard.tsx"), buildProfileHeaderCardFile(folderId), "utf8");
  writeFileSync(join(targetDir, "index.ts"), buildIndexFile(folderId), "utf8");
  copyFileSync(join(DEFAULT_FOLDER, "profile-card.css"), join(targetDir, "profile-card.css"));

  const customFolderIds = registerExistingCustomFolder(folderId);

  return { folderId, customFolderIds, synced: false as const };
}

export async function deleteCollaboratorCustomFolder(slug: string) {
  const folderId = getCollaboratorCustomFolderId(slug);
  const targetDir = join(COLLABORATOR_COSPLAYERS_ROOT, folderId);

  if (!folderId || folderId === "_default") {
    throw new Error("Slug inválido para pasta Colaborador.");
  }

  if (!existsSync(targetDir)) {
    const currentIds = readCustomFolderIdsFromFile().filter((id) => id !== folderId);
    syncCustomFolderRegistry(currentIds);
    return { folderId, customFolderIds: currentIds };
  }

  rmSync(targetDir, { recursive: true, force: true });

  const nextIds = readCustomFolderIdsFromFile().filter((id) => id !== folderId);
  syncCustomFolderRegistry(nextIds);

  return { folderId, customFolderIds: nextIds };
}
