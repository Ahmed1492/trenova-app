"use client";
import { useCartStore } from "@/hooks/userCartStore";
import { useWixClient } from "@/hooks/useWixClient";
import { useState } from "react";
import Icon from "@/components/Icon";

export default function AddProduct({ productId, variantId, stockNumber }) {
  const wixClient = useWixClient();
  const isLoggedIn = wixClient.auth.loggedIn();
  const { addItem } = useCartStore();

  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [added, setAdded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (stockNumber < 1) {
    return (
      <p className="min-h-[52px] flex items-center px-4 rounded-xl bg-[#F5F2F5] font-semibold text-[#57505A]">
        Out of stock
      </p>
    );
  }

  const handleAddToCart = async () => {
    setIsLoading(true);
    setFailed(false);
    try {
      await addItem(wixClient, productId, variantId, quantity, isLoggedIn);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      console.error(err);
      setFailed(true);
    } finally {
      setIsLoading(false);
    }
  };

  const stepper =
    "w-11 h-[50px] flex items-center justify-center text-[#17131A] disabled:text-[#C9C2CA] transition-colors";

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-xl border border-[#D8D1D9] bg-white select-none" role="group" aria-label="Quantity">
          <button
            type="button"
            onClick={() => setQuantity((p) => Math.max(1, p - 1))}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
            className={stepper}
          >
            <Icon name="minus" size={16} />
          </button>
          <span className="w-8 text-center font-semibold" aria-live="polite">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((p) => Math.min(stockNumber, p + 1))}
            disabled={quantity >= stockNumber}
            aria-label="Increase quantity"
            className={stepper}
          >
            <Icon name="plus" size={16} />
          </button>
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isLoading}
          className="flex-1 min-w-[200px] min-h-[52px] rounded-xl bg-[#D02E64] hover:bg-[#B8234F] text-white font-semibold transition-colors disabled:opacity-70 flex items-center justify-center gap-2"
        >
          {isLoading ? "Adding…" : added ? <>Added to cart <Icon name="check" size={18} /></> : "Add to cart"}
        </button>
      </div>
      {stockNumber <= 5 && (
        <p className="mt-3 text-[15px] font-semibold text-[#B8234F]">Only {stockNumber} left in stock</p>
      )}
      {failed && (
        <p className="mt-3 text-[15px] text-[#B42318]" role="alert">Could not add to cart. Please try again.</p>
      )}
    </div>
  );
}
