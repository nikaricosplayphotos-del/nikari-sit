import { NextResponse } from "next/server";
import {
  getPhotos,
  getPhotosByCosplayerSlug,
  countPhotosByCosplayerSlug,
  getPhotosWithoutCosplayer,
  searchPhotos,
  searchPhotosByCosplayer,
  searchPhotosByTag
} from "@/services/photoService";
import { getCurrentProfile } from "@/services/authService";
import type { EventType, PhotoSearchMode } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? undefined;
  const titleQuery = searchParams.get("query") ?? undefined;
  const mode = (searchParams.get("mode") ?? "event") as PhotoSearchMode;
  const eventId = searchParams.get("eventId") ?? undefined;
  const type = (searchParams.get("type") ?? undefined) as EventType | undefined;
  const tags = searchParams.get("tags")?.split(",").filter(Boolean);
  const cosplayer = searchParams.get("cosplayer") ?? undefined;
  const cosplayerSlug = searchParams.get("cosplayerSlug") ?? undefined;
  const countOnly = searchParams.get("countOnly") === "true";
  const limitParam = searchParams.get("limit");
  const offsetParam = searchParams.get("offset");
  const limit = limitParam ? Number(limitParam) : undefined;
  const offset = offsetParam ? Number(offsetParam) : undefined;
  const vitrineOnly = searchParams.get("vitrineOnly") === "true";
  const wantsUnpublished = searchParams.get("includeUnpublished") === "true";
  const profile = wantsUnpublished ? await getCurrentProfile() : null;
  const includeUnpublished = wantsUnpublished && profile?.role === "admin";

  let photos;

  if (titleQuery) {
    photos = await getPhotos({ query: titleQuery, includeUnpublished, limit, offset });
  } else if (cosplayerSlug === "__sem_cosplayer__") {
    photos = await getPhotosWithoutCosplayer({ includeUnpublished });
  } else if (cosplayerSlug) {
    if (countOnly) {
      const count = await countPhotosByCosplayerSlug(cosplayerSlug, { includeUnpublished });
      return NextResponse.json({ count });
    }

    photos = await getPhotosByCosplayerSlug(cosplayerSlug, { includeUnpublished });
  } else if (query && mode === "tags") {
    photos = await searchPhotosByTag(query, { includeUnpublished });
  } else if (query && mode === "cosplayer") {
    photos = await searchPhotosByCosplayer(query, { includeUnpublished });
  } else if (query) {
    photos = await searchPhotos(query, { includeUnpublished });
  } else {
    photos = await getPhotos({ eventId, tags, type, cosplayer, includeUnpublished, vitrineOnly, limit, offset });
  }

  return NextResponse.json({ photos, count: photos.length, limit, offset });
}
