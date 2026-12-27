import React from "react";
import { wixClientServer } from "@/lib/wixClientServer";
import { members } from "@wix/members";
import { redirect } from "next/navigation";
import ProfileClient from "@/components/ProfileClient";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";

export default async function ProfilePage({ searchParams }) {
  const wixClient = await wixClientServer();
  const isLoggedIn = wixClient.auth.loggedIn();

  if (!isLoggedIn) redirect("/login");

  let member = null;
  try {
    const res = await wixClient?.members?.getCurrentMember({
      fieldsets: [members.Set.FULL],
    });
    member = res?.member || null;
  } catch (error) {
    console.log(error);
  }

  // Profile edits are saved in MongoDB, so read them back from there
  let saved = null;
  if (member?.contactId) {
    try {
      await connectDB();
      const doc = await User.findById(member.contactId).lean();
      if (doc) {
        saved = {
          username: doc.username || "",
          firstname: doc.firstname || "",
          surname: doc.surname || "",
          phone: doc.phone || "",
        };
      }
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <ProfileClient
      user={member}
      saved={saved}
      initialTab={searchParams?.tab === "orders" ? "orders" : "profile"}
    />
  );
}
