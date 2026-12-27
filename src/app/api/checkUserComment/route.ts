import { connectDB } from "@/lib/db";
import { Comment } from "@/lib/models";
import { getCurrentUserId } from "@/lib/currentMember";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const userId = await getCurrentUserId();
    const { productId } = await req.json();
    if (!userId || !productId) return NextResponse.json({ hasCommented: false });
    await connectDB();
    const existing = await Comment.exists({ userId, productId });
    return NextResponse.json({ hasCommented: !!existing });
  } catch (e: any) {
    return NextResponse.json({ hasCommented: false, error: e.message }, { status: 500 });
  }
}
