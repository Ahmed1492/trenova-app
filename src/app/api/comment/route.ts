import { connectDB } from "@/lib/db";
import { Comment, Order } from "@/lib/models";
import { getCurrentMember } from "@/lib/currentMember";
import { NextResponse } from "next/server";

// One review per buyer per product; the author comes from the session.
export async function POST(req: Request) {
  try {
    const member = await getCurrentMember();
    if (!member) return NextResponse.json({ success: false, error: "Please log in." }, { status: 401 });

    const { productId, content, starsNumber } = await req.json();
    const text = typeof content === "string" ? content.trim() : "";
    const stars = Math.round(Number(starsNumber));
    if (!productId || !text) {
      return NextResponse.json({ success: false, error: "Please write a review." }, { status: 400 });
    }
    if (!(stars >= 1 && stars <= 5)) {
      return NextResponse.json({ success: false, error: "Please choose 1 to 5 stars." }, { status: 400 });
    }

    await connectDB();
    const userId = member.contactId;
    if (!(await Order.exists({ receiveId: userId, "selectedItem.id": productId }))) {
      return NextResponse.json({ success: false, error: "Only buyers can review." }, { status: 403 });
    }
    if (await Comment.exists({ userId, productId })) {
      return NextResponse.json({ success: false, error: "You already reviewed this product." }, { status: 409 });
    }

    const comment = await Comment.create({
      productId,
      userId,
      content: text,
      starsNumber: stars,
      title: member.profile?.nickname,
      slug: member.profile?.slug,
    });
    return NextResponse.json({ success: true, id: comment._id });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
