import Link from "next/link";
import { redirect } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models";
import Orderinfo from "@/components/Orderinfo";
import { getCurrentUserId } from "@/lib/currentMember";
import { formatMoney, orderNumber } from "@/lib/format";
import { PAGE, BOX, BTN, LINK } from "@/components/ui";

export const metadata = { title: "Order details | Trenova" };

const STATUS = {
  paid: { pill: "bg-[#DCF5E4] text-[#166534]", label: "Paid" },
  pending: { pill: "bg-[#FDF0D5] text-[#8A5300]", label: "Pending" },
  processing: { pill: "bg-[#E3ECFD] text-[#1E40AF]", label: "Processing" },
  refunded: { pill: "bg-[#EEECEF] text-[#57505A]", label: "Refunded" },
  delivered: { pill: "bg-[#DCF5E4] text-[#166534]", label: "Delivered" },
  shipped: { pill: "bg-[#E8E6FB] text-[#3730A3]", label: "Shipped" },
  failed: { pill: "bg-[#FDE4E2] text-[#B42318]", label: "Failed" },
  cancelled: { pill: "bg-[#FDE4E2] text-[#B42318]", label: "Cancelled" },
};
const STEPS = ["Order placed", "Processing", "Shipped", "Delivered"];

const status = (key) => STATUS[key?.toLowerCase()] || STATUS.pending;
const stepIndex = (s) => ({ delivered: 3, shipped: 2, processing: 1 })[s?.toLowerCase()] ?? 0;

export default async function OrderPage({ params }) {
  const { orderId } = params;
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

  let order = null;
  try {
    await connectDB();
    // Only the customer who placed the order may see it (address, phone, email)
    if (isValidObjectId(orderId)) {
      order = await Order.findOne({ _id: orderId, receiveId: userId }).lean();
    }
  } catch (e) {
    console.log(e);
  }

  if (!order) {
    return (
      <main className={`${PAGE} min-h-[60vh] py-24 flex flex-col items-center justify-center text-center text-[#17131A]`}>
        <h1 className="text-[36px] font-semibold tracking-[-0.04em]">Order not found</h1>
        <p className="mt-2 mb-7 text-[#57505A]">This order doesn&apos;t exist or may have been removed.</p>
        <Link href="/profile?tab=orders" className={BTN}>Back to my orders</Link>
      </main>
    );
  }

  const cancelled = ["cancelled", "failed", "refunded"].includes(order.orderStatus?.toLowerCase());
  const current = stepIndex(order.orderStatus);
  const shortId = orderNumber(order._id);
  // Payment and delivery are separate statuses, so say which is which
  const pills = [
    { ...status(order.paymentStatus), label: `Payment: ${status(order.paymentStatus).label}` },
    { ...status(order.orderStatus), label: `Order: ${status(order.orderStatus).label}` },
  ];
  const total = order.price ?? order.selectedItem?.reduce((s, i) => s + +i.price * i.quantity, 0) ?? 0;
  const delivery = [
    ["Receiver", order.receiverName],
    ["Email", order.receiverEmail],
    ["Phone", order.phone],
    ["Address", order.address],
  ];

  return (
    <main className={`${PAGE} pt-8 pb-24 text-[#17131A]`}>
      <nav aria-label="Breadcrumb" className="text-[15px] text-[#57505A]">
        <ol className="flex flex-wrap items-center gap-x-2">
          <li><Link href="/" className="underline underline-offset-2 hover:text-[#17131A]">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/profile?tab=orders" className="underline underline-offset-2 hover:text-[#17131A]">My orders</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-[#17131A]">Order #{shortId}</li>
        </ol>
      </nav>

      <div className="mt-4 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[36px] sm:text-[42px] font-semibold leading-tight tracking-[-0.04em]">Order #{shortId}</h1>
          <p className="text-[17px] text-[#57505A]">
            Placed on {new Date(order.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
        <div className="flex gap-2">
          {pills.map((p, i) => (
            <span key={i} className={`px-3 py-1.5 rounded-full text-sm font-bold ${p.pill}`}>{p.label}</span>
          ))}
        </div>
      </div>

      <section className={BOX} aria-labelledby="progress">
        <h2 id="progress" className="mb-5 text-[22px] font-semibold tracking-[-0.04em]">Order progress</h2>
        {cancelled ? (
          <p className="text-[#57505A]">This order was {status(order.orderStatus).label.toLowerCase()}.</p>
        ) : (
          <ol className="grid grid-cols-4 gap-2.5">
            {STEPS.map((label, i) => (
              <li key={label} aria-current={i === current ? "step" : undefined}>
                <span className={`block h-1.5 rounded-full mb-2.5 ${i <= current ? "bg-[#D02E64]" : "bg-[#E4DEE5]"}`} />
                <span className={`text-[14px] sm:text-[16px] ${i === current ? "font-bold" : ""} ${i <= current ? "" : "text-[#57505A]"}`}>
                  {label}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="pt-5 grid lg:grid-cols-[3fr_2fr] gap-5 items-start">
        <section className={BOX} aria-labelledby="items">
          <h2 id="items" className="mb-3 text-[22px] font-semibold tracking-[-0.04em]">
            Items <span className="text-[16px] font-medium text-[#57505A]">({order.selectedItem?.length || 0})</span>
          </h2>
          <Orderinfo orderDetails={order} />
          <div className="pt-4 flex items-baseline justify-between">
            <span>{order.paymentStatus === "paid" ? "Total paid" : "Order total"}</span>
            <span className="text-[24px] font-extrabold">{formatMoney(total)}</span>
          </div>
        </section>

        <div className="flex flex-col gap-5">
          <section className={BOX} aria-labelledby="delivery">
            <h2 id="delivery" className="mb-4 text-[22px] font-semibold tracking-[-0.04em]">Delivery information</h2>
            <dl className="flex flex-col gap-4">
              {delivery.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm font-semibold text-[#57505A]">{label}</dt>
                  <dd className="break-words">{value || "Not given"}</dd>
                </div>
              ))}
            </dl>
          </section>
          <div className={`${BOX} !py-5 flex flex-wrap items-center justify-between gap-3`}>
            <p className="text-[17px] font-semibold">Have a problem?</p>
            <Link href="/contact" className={LINK}>Contact our support team</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
