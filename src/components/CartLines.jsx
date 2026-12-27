"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { media as wixMedia } from "@wix/sdk";
import { useCartStore } from "@/hooks/userCartStore";
import { useWixClient } from "@/hooks/useWixClient";
import Icon from "@/components/Icon";
import { formatMoney } from "@/lib/format";

export const lineTotal = (item) => item.quantity * +item.price.amount;
export const cartTotal = (cart) => (cart?.lineItems || []).reduce((sum, item) => sum + lineTotal(item), 0);

const options = (item) =>
  (item.descriptionLines || [])
    .map((d) => d.colorInfo?.original || d.plainText?.original)
    .filter(Boolean)
    .join(", ");

function Line({ item, editable, size }) {
  const wixClient = useWixClient();
  const { removeItem, updateQuantity } = useCartStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const name = item.productName?.original || "";
  // The product page also accepts a product id
  const href = item.catalogReference?.catalogItemId ? `/product/${item.catalogReference.catalogItemId}` : null;

  const change = async (quantity) => {
    setBusy(true);
    setError("");
    try {
      await updateQuantity(wixClient, item._id, quantity);
    } catch (e) {
      console.error(e);
      setError("Couldn't update the quantity. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const step = "w-10 h-[44px] flex items-center justify-center disabled:text-[#C9C2CA]";

  return (
    <li className="flex gap-5 py-5 border-t border-[#E4DEE5] first:border-t-0">
      <div className={`relative ${size} flex-shrink-0 rounded-2xl overflow-hidden bg-[#E9EAEE]`}>
        {item.image && (
          <Image src={wixMedia.getScaledToFillImageUrl(item.image, 240, 240, {})} alt="" fill sizes="110px" className="object-cover" />
        )}
      </div>
      <div className="flex-1 min-w-0 flex flex-wrap justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h3 className="text-[17px] font-semibold">
            {href ? <Link href={href} className="hover:text-[#B8234F]">{name}</Link> : name}
          </h3>
          {options(item) && <p className="text-[15px] text-[#57505A]">{options(item)}</p>}
          {editable ? (
            <div className="mt-2.5 inline-flex items-center rounded-xl border border-[#D8D1D9]" role="group" aria-label={`Quantity of ${name}`}>
              <button type="button" className={step} disabled={busy || item.quantity <= 1} onClick={() => change(item.quantity - 1)} aria-label={`Decrease quantity of ${name}`}>
                <Icon name="minus" size={16} />
              </button>
              <span className="w-7 text-center font-semibold" aria-live="polite">{item.quantity}</span>
              <button type="button" className={step} disabled={busy} onClick={() => change(item.quantity + 1)} aria-label={`Increase quantity of ${name}`}>
                <Icon name="plus" size={16} />
              </button>
            </div>
          ) : (
            <p className="mt-2 text-[15px] text-[#57505A]">Qty: {item.quantity}</p>
          )}
          {error && <p className="mt-2 text-sm text-[#B42318]" role="alert">{error}</p>}
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="text-[18px] font-bold">{formatMoney(lineTotal(item))}</span>
          {editable && (
            <button
              type="button"
              onClick={() => removeItem(wixClient, item._id)}
              className="min-h-[36px] font-semibold text-[15px] text-[#B8234F] underline underline-offset-4 hover:text-[#7E1536]"
            >
              Remove<span className="sr-only"> {name}</span>
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

export default function CartLines({ items, editable = true, size = "w-[90px] h-[90px] sm:w-[110px] sm:h-[110px]" }) {
  return (
    <ul className="border-y border-[#E4DEE5]">
      {items.map((item) => (
        <Line key={item._id} item={item} editable={editable} size={size} />
      ))}
    </ul>
  );
}

export function SummaryRows({ total }) {
  return (
    <>
      <dl className="flex flex-col gap-2.5 text-[16px]">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(total)}</dd></div>
        <div className="flex justify-between"><dt>Shipping</dt><dd className="font-semibold">Free</dd></div>
        <div className="flex justify-between"><dt>Tax</dt><dd>{formatMoney(0)}</dd></div>
      </dl>
      <div className="mt-4 pt-4 border-t border-[#E4DEE5] flex items-baseline justify-between">
        <span className="font-bold">Total</span>
        <span className="text-[24px] font-extrabold">{formatMoney(total)}</span>
      </div>
    </>
  );
}
