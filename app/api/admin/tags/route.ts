import { NextResponse } from "next/server";
import { getTagStats, getTagSuggestions } from "@/services/photoService";
import { getCurrentProfile } from "@/services/authService";

export async function GET(request: Request) {
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const stats = searchParams.get("stats");

  if (searchParams.has("suggest")) {
    const query = searchParams.get("suggest")?.trim() ?? "";

    if (!query) {
      return NextResponse.json({ suggestions: [] });
    }

    const suggestions = await getTagSuggestions(query);
    return NextResponse.json({ suggestions });
  }

  if (stats === "true") {
    const tagStats = await getTagStats();
    return NextResponse.json({ tags: tagStats });
  }

  return NextResponse.json({ error: "Parâmetro inválido." }, { status: 400 });
}
