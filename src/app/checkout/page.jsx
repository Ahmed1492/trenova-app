import CheckoutDetails from "@/components/CheckoutDetails";
import { members } from "@wix/members";
import { wixClientServer } from "@/lib/wixClientServer";
import { redirect } from "next/navigation";
import { PAGE } from "@/components/ui";
import { connectDB } from "@/lib/db";
import { User, Order } from "@/lib/models";

export const metadata = { title: "Checkout | Trenova" };

export default async function CheckoutPage() {
  const wixClient = await wixClientServer();
  if (!wixClient.auth.loggedIn()) redirect("/login");

  let member = null;
  try {
    member = await wixClient.members.getCurrentMember({ fieldsets: [members.Set.FULL] });
  } catch (e) {
    console.log(e);
  }
  if (!member?.member) redirect("/login");

  // Start the form with what the customer saved in their profile, falling back
  // to their Wix account and their last order
  const m = member.member;
  const prefill = {
    firstname: m.contact?.firstName || "",
    lastname: m.contact?.lastName || "",
    phone: m.contact?.phones?.[0] || "",
    email: m.loginEmail || "",
  };
  try {
    await connectDB();
    const [saved, lastOrder] = await Promise.all([
      User.findById(m.contactId).lean(),
      Order.findOne({ receiveId: m.contactId }).sort({ createdAt: -1 }).lean(),
    ]);
    prefill.firstname = saved?.firstname || prefill.firstname;
    prefill.lastname = saved?.surname || prefill.lastname;
    prefill.phone = saved?.phone || prefill.phone || lastOrder?.phone || "";
  } catch (e) {
    console.log(e);
  }

  return (
    <main className={`${PAGE} pt-10 pb-24 text-[#17131A]`}>
      <CheckoutDetails user={member.member} prefill={prefill} />
    </main>
  );
}
