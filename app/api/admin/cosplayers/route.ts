import { NextResponse } from "next/server";
import { getCosplayerGroups, getCosplayerSuggestions } from "@/services/photoService";
import { getCurrentProfile } from "@/services/authService";

export async function GET(request: Request) {
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);

  if (searchParams.has("suggest")) {
    const query = searchParams.get("suggest")?.trim() ?? "";
    const suggestions = query ? await getCosplayerSuggestions(query) : [];
    return NextResponse.json({ suggestions });
  }

  const groups = await getCosplayerGroups({ includeUnpublished: true });
  return NextResponse.json({ cosplayers: groups });
}
