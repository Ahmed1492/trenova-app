import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models";
import { getCurrentUserId } from "@/lib/currentMember";
import { NextResponse } from "next/server";

export async function GET(_req: Request, { params }: { params: { userId: string } }) {
  try {
    const userId = await getCurrentUserId();
    if (!userId || userId !== params.userId) {
      return NextResponse.json({ result: [] }, { status: userId ? 403 : 401 });
    }
    await connectDB();
    const result = await Order.find({ receiveId: userId }).sort({ createdAt: -1 });
    return NextResponse.json({ result });
  } catch (e: any) {
    return NextResponse.json({ result: [], error: e.message }, { status: 500 });
  }
}
