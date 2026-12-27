import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models";
import { getCurrentUserId } from "@/lib/currentMember";
import { NextResponse } from "next/server";

// The logged-in member's own orders (this used to return every customer's orders).
export async function GET() {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return NextResponse.json({ order: [] }, { status: 401 });
    await connectDB();
    const order = await Order.find({ receiveId: userId }).sort({ createdAt: -1 });
    return NextResponse.json({ order });
  } catch (e: any) {
    return NextResponse.json({ order: [], error: e.message }, { status: 500 });
  }
}
