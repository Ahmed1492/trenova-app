"use client";
import Image from "next/image";
import Link from "next/link";
import { media as wixMedia } from "@wix/sdk";
import { formatMoney } from "@/lib/format";

export default function Orderinfo({ orderDetails }) {
  const items = orderDetails?.selectedItem || [];
  if (!items.length) return <p className="text-[#57505A]">No items found.</p>;

  return (
    <ul className="border-t border-[#E4DEE5]">
      {items.map((item) => {
        // The product page accepts a slug or a product id. A slug built from
        // the name was wrong for products sharing a name (e.g. "lunara-1").
        const itemUrl = item?.slug || item?.id;
        let imgSrc = null;
        try {
          if (item.img) imgSrc = wixMedia.getScaledToFillImageUrl(item.img, 160, 160, {});
        } catch {}

        return (
          <li key={item?.id} className="border-b border-[#E4DEE5]">
            <Link href={`/product/${itemUrl}`} className="group flex items-center gap-4 py-3.5">
              <div className="relative w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden bg-[#E9EAEE]">
                {imgSrc && <Image src={imgSrc} alt="" fill className="object-cover" sizes="64px" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold group-hover:text-[#B8234F] transition-colors">{item.productName}</p>
                <p className="text-[15px] text-[#57505A]">Qty {item.quantity}</p>
              </div>
              <span className="font-bold flex-shrink-0">{formatMoney(+item.price * item.quantity)}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
