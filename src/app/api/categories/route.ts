import { getCategories } from "@/lib/categories";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const items = await getCategories();
    return NextResponse.json({ items }, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
    });
  } catch {
    return NextResponse.json({ items: [] }, { status: 500 });
  }
}
