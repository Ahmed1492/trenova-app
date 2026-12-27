import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { getCurrentMember } from "@/lib/currentMember";
import { NextResponse } from "next/server";

const FIELDS = ["username", "firstname", "surname", "phone"] as const;

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const member = await getCurrentMember();
    if (!member) return NextResponse.json({ success: false }, { status: 401 });
    if (member.contactId !== params.id) return NextResponse.json({ success: false }, { status: 403 });

    const body = await req.json();
    const update: Record<string, string> = {};
    for (const f of FIELDS) if (typeof body[f] === "string") update[f] = body[f].trim();

    await connectDB();
    // upsert: members who have never ordered have no record yet
    await User.updateOne(
      { _id: member.contactId },
      { $set: update, $setOnInsert: { email: member.loginEmail } },
      { upsert: true }
    );
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
