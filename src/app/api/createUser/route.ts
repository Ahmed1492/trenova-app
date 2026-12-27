import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { getCurrentMember } from "@/lib/currentMember";
import { NextResponse } from "next/server";

// Creates the member's own record (keyed by contactId) if it does not exist yet.
export async function POST() {
  try {
    const member = await getCurrentMember();
    if (!member) return NextResponse.json({ success: false }, { status: 401 });
    await connectDB();
    await User.updateOne(
      { _id: member.contactId },
      {
        $setOnInsert: {
          _id: member.contactId,
          email: member.loginEmail,
          username: member.profile?.slug,
          firstname: member.contact?.firstName || member.profile?.nickname,
          surname: member.contact?.lastName || "",
        },
      },
      { upsert: true }
    );
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
