import { GALLERY_GRID_COLUMN_COUNTS } from "@/lib/theme/layoutClasses";
import { isLandscapePhoto } from "@/lib/photos/viewerLayout";
import type { Photo } from "@/lib/types";

export type GalleryGridItem = { kind: "single"; photo: Photo; lightboxIndex: number };

export type GridUnit =
  | { kind: "single"; photo: Photo; span: 1 }
  | { kind: "landscape"; photo: Photo; span: 2 | 3 };

/** Mobile column count — strictest grid for conservative packing. */
export const GALLERY_GRID_PACK_COLUMNS = GALLERY_GRID_COLUMN_COUNTS[0];

export const GALLERY_GRID_DESKTOP_COLUMNS = GALLERY_GRID_COLUMN_COUNTS[1];

export function getLandscapeGridSpan(columns: number): 2 | 3 {
  return columns <= 3 ? 3 : 2;
}

export function buildGridUnitsFromPhotos(photos: Photo[], columns: number = GALLERY_GRID_PACK_COLUMNS): GridUnit[] {
  const units: GridUnit[] = [];
  let index = 0;
  const landscapeSpan = getLandscapeGridSpan(columns);

  while (index < photos.length) {
    const photo = photos[index];

    if (isLandscapePhoto(photo)) {
      units.push({ kind: "landscape", photo, span: landscapeSpan });
      index += 1;
      continue;
    }

    units.push({ kind: "single", photo, span: 1 });
    index += 1;
  }

  return units;
}

export function flattenGridUnits(units: GridUnit[]): Photo[] {
  return units.map((unit) => unit.photo);
}

function findNextUnitIndex(
  units: GridUnit[],
  cursor: number,
  columns: number,
  options?: { preferPortrait?: boolean }
): number {
  const landscapeSpan = getLandscapeGridSpan(columns);
  const space = columns - cursor;

  if (options?.preferPortrait) {
    const portraitIndex = units.findIndex((unit) => unit.span === 1);
    if (portraitIndex >= 0) {
      return portraitIndex;
    }
  }

  if (space <= 0) {
    return -1;
  }

  if (space === 1) {
    return units.findIndex((unit) => unit.span === 1);
  }

  if (space === landscapeSpan) {
    const landscapeIndex = units.findIndex((unit) => unit.span === landscapeSpan);
    if (landscapeIndex >= 0) {
      if (cursor === 0) {
        const portraitIndex = units.findIndex((unit) => unit.span === 1);
        if (portraitIndex >= 0) {
          return portraitIndex;
        }
      }

      return landscapeIndex;
    }
  }

  if (cursor === 0 && space > landscapeSpan) {
    const portraitIndex = units.findIndex((unit) => unit.span === 1);
    const landscapeIndex = units.findIndex((unit) => unit.span === landscapeSpan);
    if (portraitIndex >= 0 && landscapeIndex >= 0) {
      return portraitIndex;
    }
  }

  return units.findIndex((unit) => unit.span <= space);
}

/** Reorder photos so landscape cards (2 cols) don't leave orphan gaps in the grid. */
export function reorderPhotosForGalleryGrid(
  photos: Photo[],
  columns: number = GALLERY_GRID_PACK_COLUMNS
): Photo[] {
  if (photos.length <= 1) {
    return photos;
  }

  const pool = buildGridUnitsFromPhotos(photos, columns);
  const orderedUnits: GridUnit[] = [];
  let cursor = 0;
  let preferPortrait = false;

  while (pool.length > 0) {
    if (cursor >= columns) {
      cursor = 0;
    }

    let nextIndex = findNextUnitIndex(pool, cursor, columns, { preferPortrait });

    if (nextIndex < 0) {
      cursor = 0;
      preferPortrait = false;
      nextIndex = findNextUnitIndex(pool, cursor, columns);
      if (nextIndex < 0) {
        break;
      }
    }

    const [unit] = pool.splice(nextIndex, 1);
    orderedUnits.push(unit);
    cursor += unit.span;
    preferPortrait = unit.kind === "landscape" && cursor < columns;
  }

  return flattenGridUnits(orderedUnits);
}

export function buildGalleryGridItems(
  photos: Photo[],
  resolveLightboxIndex: (photo: Photo) => number = (photo) => photos.indexOf(photo),
  options?: { skipReorder?: boolean; columns?: number }
): GalleryGridItem[] {
  const columns = options?.columns ?? GALLERY_GRID_PACK_COLUMNS;
  const orderedPhotos = options?.skipReorder ? photos : reorderPhotosForGalleryGrid(photos, columns);
  const items: GalleryGridItem[] = [];
  let index = 0;

  while (index < orderedPhotos.length) {
    const photo = orderedPhotos[index];

    items.push({
      kind: "single",
      photo,
      lightboxIndex: resolveLightboxIndex(photo)
    });
    index += 1;
  }

  return items;
}
