import { connectDB } from "@/lib/db";
import { Comment, User } from "@/lib/models";
import { getCurrentUserId } from "@/lib/currentMember";
import { isValidObjectId } from "mongoose";
import { NextResponse } from "next/server";

// GET /api/comment/:productId — public, shows only display names (no email/phone)
export async function GET(_req: Request, { params }: { params: { productId: string } }) {
  try {
    await connectDB();
    const comments = await Comment.find({ productId: params.productId })
      .sort({ createdAt: -1 })
      .lean();

    const userIds = [...new Set(comments.map((c: any) => c.userId))];
    const users = await User.find({ _id: { $in: userIds } }, "username firstname surname").lean();
    const userMap: any = {};
    users.forEach((u: any) => { userMap[u._id] = u; });

    const result = comments.map((c: any) => {
      const u = userMap[c.userId];
      return {
        ...c,
        userId: {
          _id: c.userId,
          username: u?.username || c.slug,
          firstname: u?.firstname || c.title || "",
          surname: u?.surname || "",
        },
      };
    });

    return NextResponse.json({ result });
  } catch (e: any) {
    return NextResponse.json({ result: [], error: e.message }, { status: 500 });
  }
}

// PATCH/DELETE /api/comment/:commentId — only the review's author
async function ownComment(commentId: string) {
  const userId = await getCurrentUserId();
  if (!userId) return { status: 401 };
  if (!isValidObjectId(commentId)) return { status: 404 };
  await connectDB();
  const comment = await Comment.findById(commentId);
  if (!comment) return { status: 404 };
  if (comment.userId !== userId) return { status: 403 };
  return { comment };
}

export async function PATCH(req: Request, { params }: { params: { productId: string } }) {
  try {
    const { comment, status } = await ownComment(params.productId);
    if (!comment) return NextResponse.json({ success: false }, { status });
    const body = await req.json();
    const text = typeof body.content === "string" ? body.content.trim() : "";
    const stars = Math.round(Number(body.starsNumber));
    if (!text || !(stars >= 1 && stars <= 5)) {
      return NextResponse.json({ success: false, error: "Review text and 1–5 stars are required." }, { status: 400 });
    }
    comment.content = text;
    comment.starsNumber = stars;
    comment.updatedBrfore = true;
    await comment.save();
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { productId: string } }) {
  try {
    const { comment, status } = await ownComment(params.productId);
    if (!comment) return NextResponse.json({ success: false }, { status });
    await comment.deleteOne();
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
