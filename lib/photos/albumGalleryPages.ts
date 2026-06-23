import { ALBUM_PAGE_SIZE } from "@/lib/photos/albumPagination";
import {
  buildGridUnitsFromPhotos,
  flattenGridUnits,
  GALLERY_GRID_PACK_COLUMNS,
  reorderPhotosForGalleryGrid,
  type GridUnit
} from "@/lib/photos/galleryGridItems";
import type { Photo } from "@/lib/types";

function countPhotosInUnits(units: GridUnit[]) {
  return units.length;
}

/** Paginate after grid packing so pages end on complete rows when avoidable. */
export function buildAlbumGalleryPages(
  photos: Photo[],
  pageSize = ALBUM_PAGE_SIZE,
  columns: number = GALLERY_GRID_PACK_COLUMNS
): Photo[][] {
  if (!photos.length) {
    return [];
  }

  const ordered = reorderPhotosForGalleryGrid(photos, columns);
  const units = buildGridUnitsFromPhotos(ordered, columns);
  const pages: Photo[][] = [];
  let pageUnits: GridUnit[] = [];
  let cursor = 0;
  let deferPageBreak = false;

  const flushPage = () => {
    if (!pageUnits.length) {
      return;
    }

    pages.push(flattenGridUnits(pageUnits));
    pageUnits = [];
    cursor = 0;
    deferPageBreak = false;
  };

  for (const unit of units) {
    const nextPhotoCount = countPhotosInUnits(pageUnits) + 1;

    if (deferPageBreak && cursor === 0) {
      flushPage();
    }

    if (pageUnits.length > 0 && nextPhotoCount > pageSize) {
      if (cursor === 0) {
        flushPage();
      } else {
        deferPageBreak = true;
      }
    }

    pageUnits.push(unit);
    cursor += unit.span;
    if (cursor >= columns) {
      cursor = 0;
    }
  }

  flushPage();
  return pages;
}

export function getAlbumGalleryPageCount(photos: Photo[], pageSize = ALBUM_PAGE_SIZE) {
  return Math.max(1, buildAlbumGalleryPages(photos, pageSize).length);
}

export function getAlbumGalleryPage(photos: Photo[], page: number, pageSize = ALBUM_PAGE_SIZE) {
  const pages = buildAlbumGalleryPages(photos, pageSize);
  return pages[Math.min(Math.max(page, 1), pages.length) - 1] ?? [];
}
