import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { getCurrentUserId } from "@/lib/currentMember";
import { NextResponse } from "next/server";

// Members can read only their own record.
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const userId = await getCurrentUserId();
    if (!userId || userId !== params.id) {
      return NextResponse.json({ success: false }, { status: userId ? 403 : 401 });
    }
    await connectDB();
    const user = await User.findById(userId);
    if (!user) return NextResponse.json({ success: false });
    return NextResponse.json({ success: true, user });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
