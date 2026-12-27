"use client";
import Link from "next/link";
import { useCartStore } from "@/hooks/userCartStore";
import CartLines, { SummaryRows, cartTotal } from "@/components/CartLines";
import { PAGE, BTN, BOX, LINK } from "@/components/ui";
import { CartSkeleton } from "@/components/Skeletons";

export default function CartPage() {
  const { cart, isLoading } = useCartStore();
  const items = cart?.lineItems || [];
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  if (isLoading && !items.length) return <CartSkeleton />;

  if (!items.length) {
    return (
      <main className={`${PAGE} min-h-[60vh] py-24 flex flex-col items-center justify-center text-center text-[#17131A]`}>
        <h1 className="text-[36px] sm:text-[44px] font-semibold tracking-[-0.04em]">Your cart is empty</h1>
        <p className="mt-2 mb-7 text-[17px] text-[#57505A]">Looks like you haven&apos;t added anything yet.</p>
        <Link href="/shop" className={BTN}>Browse products</Link>
      </main>
    );
  }

  return (
    <main className={`${PAGE} pt-10 pb-24 text-[#17131A]`}>
      <h1 className="flex flex-wrap items-baseline gap-x-3.5 mb-7 text-[36px] sm:text-[42px] font-semibold tracking-[-0.04em]">
        Shopping cart
        <span className="text-[18px] font-medium tracking-normal text-[#57505A]">
          {count} {count === 1 ? "item" : "items"}
        </span>
      </h1>

      <div className="grid lg:grid-cols-[1fr_450px] gap-12 items-start">
        <CartLines items={items} />

        <aside className={`${BOX} lg:sticky lg:top-28`} aria-label="Order summary">
          <h2 className="mb-4 text-[24px] font-semibold tracking-[-0.04em]">Order summary</h2>
          <SummaryRows total={cartTotal(cart)} />
          <Link href="/checkout" className={`${BTN} w-full mt-6 min-h-[54px]`}>Proceed to checkout</Link>
          <div className="mt-3 text-center">
            <Link href="/shop" className={LINK}>Continue shopping</Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
