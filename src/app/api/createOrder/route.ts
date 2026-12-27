import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models";
import { getCurrentMember } from "@/lib/currentMember";
import { wixClientServer } from "@/lib/wixClientServer";
import { NextResponse } from "next/server";

// Items and total come from the member's Wix cart on the server, never from the
// request body, so a customer cannot change prices, payment status or the owner.
export async function POST(req: Request) {
  try {
    const member = await getCurrentMember();
    if (!member) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

    const body = await req.json();
    const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
    const receiverName = text(body.receiverName);
    const phone = text(body.phone);
    const address = text(body.address);
    if (!receiverName || !phone || !address) {
      return NextResponse.json({ error: "Name, phone and address are required." }, { status: 400 });
    }

    const wixClient = await wixClientServer();
    const cart = await wixClient.currentCart.getCurrentCart();
    const lineItems = cart?.lineItems || [];
    if (!lineItems.length) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    const selectedItem = lineItems.map((item) => ({
      id: item.catalogReference?.catalogItemId,
      productName: item.productName?.original,
      price: Number(item.price?.amount) || 0,
      quantity: item.quantity || 1,
      img: item.image,
      itemType: item.itemType?.preset,
      slug: item.url?.split("/").filter(Boolean).pop(),
    }));
    const price =
      Math.round(selectedItem.reduce((s, i) => s + i.price * i.quantity, 0) * 100) / 100;

    await connectDB();
    const order = await Order.create({
      receiveId: member.contactId,
      receiverName,
      receiverEmail: text(body.receiverEmail) || member.loginEmail,
      phone,
      address,
      price,
      paymentStatus: "pending",
      orderStatus: "processing",
      selectedItem,
    });
    return NextResponse.json({ result: { orderId: order._id, selectedItem } });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
