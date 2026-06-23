import { NextResponse } from "next/server";
import { isAdminOnlyCosplayerSlug } from "@/lib/photos/cosplayer";
import { getCosplayerProfile } from "@/services/cosplayerProfileService";
import { getLinkedCommunityUserByCosplayerSlug } from "@/services/linkedAccountService";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug")?.trim();

  if (!slug) {
    return NextResponse.json({ error: "Slug obrigatório." }, { status: 400 });
  }

  if (isAdminOnlyCosplayerSlug(slug)) {
    return NextResponse.json({ profile: null });
  }

  try {
    const [profile, communityUser] = await Promise.all([
      getCosplayerProfile(slug),
      getLinkedCommunityUserByCosplayerSlug(slug)
    ]);
    return NextResponse.json({ profile, communityUser });
  } catch {
    return NextResponse.json({ profile: null, communityUser: null });
  }
}
