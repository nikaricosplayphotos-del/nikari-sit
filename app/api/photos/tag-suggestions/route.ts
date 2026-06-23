import { NextResponse } from "next/server";
import { getTagSuggestions } from "@/services/photoService";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const limitParam = searchParams.get("limit");
  const limit = limitParam ? Math.min(Math.max(Number(limitParam) || 8, 1), 20) : 8;

  const suggestions = await getTagSuggestions(query, limit);

  return NextResponse.json({ suggestions });
}
