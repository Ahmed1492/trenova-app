import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models";
import { getCurrentUserId } from "@/lib/currentMember";
import { NextResponse } from "next/server";

// Has the logged-in member bought this product? (Reviews are for buyers only.)
export async function GET(req: Request) {
  try {
    const productId = new URL(req.url).searchParams.get("productId");
    const userId = await getCurrentUserId();
    if (!userId || !productId) return NextResponse.json({ hasOrdered: false });
    await connectDB();
    const found = await Order.exists({ receiveId: userId, "selectedItem.id": productId });
    return NextResponse.json({ hasOrdered: !!found });
  } catch (e: any) {
    return NextResponse.json({ hasOrdered: false, error: e.message }, { status: 500 });
  }
}
