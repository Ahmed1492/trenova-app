import Image from "next/image";
import Link from "next/link";
import { getSaleProducts } from "@/lib/storeData";
import { resize } from "@/lib/homeProducts";
import { PAGE, BTN, LINK, BOX, ProductCard, CtaBand } from "@/components/ui";

export const revalidate = 300;
export const metadata = { title: "Deals | Trenova" };

const HERO =
  "https://images.pexels.com/photos/5531551/pexels-photo-5531551.jpeg?auto=compress&cs=tinysrgb&w=1920";

// storeData cards carry one image; ProductCard expects an images list
const asCard = (p) => ({ ...p, images: p.image ? [resize(p.image)] : [] });

function Offer({ eyebrow, title, name, text, href, link }) {
  return (
    <div className={`${BOX} flex flex-col gap-2.5`}>
      <span className="text-[15px] font-semibold text-[#B8234F]">{eyebrow}</span>
      <h2 className="text-[26px] sm:text-[28px] font-semibold leading-tight tracking-[-0.04em]">{title}</h2>
      <h3 className="text-[17px] font-semibold">{name}</h3>
      <p className="text-[#57505A]">{text}</p>
      <div className="mt-auto pt-3">
        <Link href={href} className={LINK}>{link}</Link>
      </div>
    </div>
  );
}

// Every number on this page comes from the store's real prices
export default async function DealsPage() {
  const deals = await getSaleProducts();
  const lead = deals[0];
  const best = lead?.percentOff || 0;

  return (
    <main className={`${PAGE} pt-6 sm:pt-10 pb-24 text-[#17131A]`}>
      <section className="relative min-h-[420px] sm:min-h-[480px] rounded-3xl overflow-hidden bg-[#E9EAEE] flex items-end p-4 sm:p-6">
        <Image src={HERO} alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="relative w-full max-w-[440px] rounded-2xl bg-white p-7 sm:p-9">
          <h1 className="text-[38px] sm:text-[44px] font-semibold leading-[1.02] tracking-[-0.04em]">
            {best ? `Up to ${best}% off` : deals.length ? "On sale now" : "No deals right now"}
          </h1>
          <p className="mt-3 mb-5 text-[17px] text-[#57505A]">
            {deals.length
              ? `${deals.length} ${deals.length === 1 ? "product is" : "products are"} on sale right now.`
              : "Nothing is on sale at the moment. Check back soon."}
          </p>
          <Link href={deals.length ? "#on-sale" : "/shop"} className={BTN}>
            {deals.length ? "Shop the sale" : "Browse the shop"}
          </Link>
        </div>
      </section>

      {lead && (
        <div className="pt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <Offer
            eyebrow="Biggest discount"
            title={best ? `${best}% off` : lead.price}
            name={lead.name}
            text={lead.oldPrice ? `Now ${lead.price}, was ${lead.oldPrice}.` : `Now ${lead.price}.`}
            href={`/product/${lead.slug}`}
            link="View product"
          />
          <Offer
            eyebrow="On sale"
            title={`${deals.length} ${deals.length === 1 ? "product" : "products"}`}
            name="Discounted right now"
            text="Prices drop as new deals are added."
            href="#on-sale"
            link="See them all"
          />
          <Offer
            eyebrow="Just in"
            title="New arrivals"
            name="Fresh in the store"
            text="The newest products, first."
            href="/shop"
            link="Shop new arrivals"
          />
        </div>
      )}

      {deals.length > 0 && (
        <section id="on-sale" className="pt-20 scroll-mt-24">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 mb-7">
            <h2 className="text-[28px] sm:text-[34px] font-semibold leading-tight tracking-[-0.04em]">On sale now</h2>
            <Link href="/list?cat=category1" className={`${LINK} py-2.5`}>View the sales collection</Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 sm:gap-x-5 gap-y-8">
            {deals.map((p) => (
              <ProductCard key={p.id} product={asCard(p)} imageClass="aspect-[1/0.92]" />
            ))}
          </div>
        </section>
      )}

      <CtaBand title="Looking for something else?" label="Shop all products" />
    </main>
  );
}
