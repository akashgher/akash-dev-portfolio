import { NextResponse } from "next/server";
import { getGlobalSearchItems } from "@/lib/content";

export async function GET() {
  try {
    const items = await getGlobalSearchItems();
    return NextResponse.json(items);
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json({ error: "Failed to fetch search items" }, { status: 500 });
  }
}
