import Image from "next/image";
import Link from "next/link";
import AddToCart from "@/components/AddToCart";
import Icon from "@/components/Icon";

// Shared pieces of the Trenova look (Studio theme: white tiles on a soft grey page)
// Content is centred and stops growing at 1280px, so big screens stay readable
export const PAGE = "mx-auto w-full max-w-[1312px] px-4 sm:px-6 lg:px-8";
export const INK = "text-[#17131A]";
export const MUTED = "text-[#57505A]";

export const BTN =
  "inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#D02E64] text-white text-[15px] font-semibold hover:bg-[#B8234F] transition-colors disabled:opacity-60";
export const BTN_SEC =
  "inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl border border-[#DCD5DD] bg-white text-[#17131A] text-[15px] font-semibold hover:border-[#17131A] transition-colors disabled:opacity-60";
export const BTN_SMALL =
  "h-[40px] px-3.5 rounded-[10px] border border-[#E4DEE5] bg-white text-[#17131A] text-sm font-semibold whitespace-nowrap hover:border-[#17131A] transition-colors disabled:opacity-60";
export const FIELD =
  "w-full min-h-[48px] px-4 rounded-xl border border-[#DCD5DD] bg-white text-[#17131A] text-[15px] outline-none focus:border-[#17131A] focus:ring-2 focus:ring-[#F5D3DF] transition";
export const LINK =
  "font-semibold text-[#B8234F] hover:text-[#7E1536] underline underline-offset-4 transition-colors";
export const BOX = "rounded-[20px] bg-white p-6 sm:p-7";
export const TILE = "rounded-[20px] bg-white";

export const Price = ({ product, size = "" }) => (
  <p className={`${MUTED} ${size} tabular-nums`}>
    <span className="font-semibold text-[#17131A]">{product.price}</span>
    {product.oldPrice && <s className="ml-1.5">{product.oldPrice}</s>}
  </p>
);

// Soft pink highlight, the Studio "tag" colour in Trenova pink
export const SaleTag = ({ children }) => (
  <span className="inline-block rounded-lg bg-[#FFD9E5] px-2.5 py-1 text-[13px] font-semibold text-[#17131A]">
    {children}
  </span>
);

// Studio section title with a link on the right
export function SectionHead({ title, href, link, as: Tag = "h2" }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 mb-6 sm:mb-8">
      <Tag className="text-[26px] sm:text-[32px] font-semibold leading-tight">{title}</Tag>
      {href && (
        <Link
          href={href}
          className="py-2 text-[15px] font-semibold text-[#17131A] underline underline-offset-[6px] decoration-1 hover:text-[#B8234F] transition-colors"
        >
          {link}
        </Link>
      )}
    </div>
  );
}

// White tile: square photo, then name and price beside a small "Add to cart" button
export function ProductCard({ product, imageClass = "aspect-square", sizes = "(max-width: 768px) 50vw, 25vw" }) {
  return (
    <article className="flex flex-col min-w-0">
      <Link href={`/product/${product.slug}`} prefetch={false} className="group block">
        <div className={`${TILE} p-2.5 sm:p-3.5`}>
          <div className={`relative ${imageClass} rounded-xl overflow-hidden bg-[#E9EAEE]`}>
            <Image
              src={product.images?.[0] || "/product.png"}
              alt={product.name}
              fill
              sizes={sizes}
              className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
            />
            {product.percentOff > 0 && (
              <span className="absolute top-2.5 left-2.5">
                <SaleTag>{product.percentOff}% off</SaleTag>
              </span>
            )}
          </div>
        </div>
        <h3 className={`mt-3.5 text-[15px] font-semibold leading-snug ${INK} group-hover:text-[#B8234F] transition-colors`}>
          {product.name}
        </h3>
      </Link>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <Price product={product} size="text-[15px]" />
        <AddToCart
          stockNumber={product.stock}
          variantId={product.variantId}
          productId={product.id}
          label={`Add ${product.name} to cart`}
          className={BTN_SMALL}
        />
      </div>
    </article>
  );
}

export function ProductGridSkeleton({ count = 6, cols = "grid-cols-2 lg:grid-cols-3" }) {
  return (
    <div className={`grid ${cols} gap-x-3 sm:gap-x-5 gap-y-8 animate-pulse`}>
      {[...Array(count)].map((_, i) => (
        <div key={i}>
          <div className={`${TILE} p-2.5 sm:p-3.5`}>
            <div className="aspect-square rounded-xl bg-[#ECE9EC]" />
          </div>
          <div className="mt-3.5 h-4 w-3/4 rounded bg-[#E6E2E6]" />
          <div className="mt-3 h-[40px] rounded-[10px] bg-[#E6E2E6]" />
        </div>
      ))}
    </div>
  );
}

// Three store promises in one white tile
const PERKS = [
  { icon: "truck", title: "Free shipping", sub: "On orders over $50" },
  { icon: "returns", title: "30-day returns", sub: "Easy and free" },
  { icon: "lock", title: "Secure checkout", sub: "Visa, Mastercard, PayPal" },
];

export function PerksStrip({ className = "" }) {
  return (
    <section aria-label="Store promises" className={`${TILE} grid md:grid-cols-3 ${className}`}>
      {PERKS.map(({ icon, title, sub }, i) => (
        <div
          key={title}
          className={`flex items-center gap-3.5 px-6 py-5 ${i ? "border-t md:border-t-0 md:border-l border-[#ECE8EC]" : ""}`}
        >
          <span className="text-[#D02E64] flex">
            <Icon name={icon} size={22} />
          </span>
          <p className="text-[13px] leading-snug text-[#57505A]">
            <strong className="block text-[14px] font-semibold text-[#17131A]">{title}</strong>
            {sub}
          </p>
        </div>
      ))}
    </section>
  );
}

// Pink tile that ends several pages
export function CtaBand({ title, href = "/shop", label = "Shop now" }) {
  return (
    <section className="mt-20 rounded-[20px] bg-[#D02E64] text-white px-6 sm:px-12 py-10 sm:py-12 flex flex-wrap items-center justify-between gap-6">
      <h2 className="text-[28px] sm:text-[36px] font-semibold leading-tight">{title}</h2>
      <Link
        href={href}
        className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-white text-[#17131A] text-[15px] font-semibold hover:bg-[#FFE9F0] transition-colors"
      >
        {label} <Icon name="arrow" size={16} />
      </Link>
    </section>
  );
}
