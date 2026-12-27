import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models";
import { getCurrentUserId } from "@/lib/currentMember";
import { isValidObjectId } from "mongoose";
import { NextResponse } from "next/server";

export async function GET(_req: Request, { params }: { params: { orderId: string } }) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return NextResponse.json({ order: null }, { status: 401 });
    if (!isValidObjectId(params.orderId)) return NextResponse.json({ order: null }, { status: 404 });
    await connectDB();
    const order = await Order.findOne({ _id: params.orderId, receiveId: userId });
    if (!order) return NextResponse.json({ order: null }, { status: 404 });
    return NextResponse.json({ order });
  } catch (e: any) {
    return NextResponse.json({ order: null, error: e.message }, { status: 500 });
  }
}
