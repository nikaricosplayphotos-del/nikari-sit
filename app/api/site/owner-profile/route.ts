import { NextResponse } from "next/server";
import { getSiteOwnerPublicProfile } from "@/services/siteOwnerService";

export async function GET() {
  const owner = await getSiteOwnerPublicProfile();

  if (!owner) {
    return NextResponse.json({ owner: null });
  }

  return NextResponse.json({ owner });
}
