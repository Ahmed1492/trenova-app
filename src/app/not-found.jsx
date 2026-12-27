import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/Icon";
import { PAGE, BTN, BTN_SEC, FIELD } from "@/components/ui";
import { loadCategories, categoryLabel } from "@/lib/categories";

export const metadata = { title: "Page not found | Trenova" };

// Shown for any unknown address and whenever a page calls notFound()
// (a missing product, for example). Uses the site's header, footer and styles.
export default async function NotFound() {
  const categories = (await loadCategories())
    .filter((c) => !["all-products", "featured"].includes(c.slug))
    .slice(0, 8);

  return (
    <main className={`${PAGE} pt-12 sm:pt-16 pb-24 text-[#17131A]`}>
      <section className="rounded-[24px] bg-white px-6 py-12 sm:px-12 sm:py-16 text-center">
        <p className="text-[88px] sm:text-[120px] font-extrabold leading-none tracking-[-0.06em] text-[#D02E64]">
          404
        </p>
        <h1 className="mt-4 text-[30px] sm:text-[40px] font-semibold leading-tight tracking-[-0.04em]">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-3 mx-auto max-w-[520px] text-[17px] text-[#57505A]">
          The link may be old, or the product may no longer be available. Try a search, or pick up
          where you left off below.
        </p>

        {/* Plain form: works without JavaScript and lands on the shop's search results */}
        <form action="/shop" method="get" role="search" className="mt-8 mx-auto flex max-w-[520px] gap-2">
          <label htmlFor="nf-search" className="sr-only">Search products</label>
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#57505A]">
              <Icon name="search" size={20} />
            </span>
            <input
              id="nf-search"
              name="name"
              type="search"
              placeholder="Search products"
              className={`${FIELD} pl-11`}
            />
          </div>
          <button type="submit" className={BTN}>Search</button>
        </form>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className={BTN_SEC}>
            Browse the shop <Icon name="arrow" size={18} />
          </Link>
          <Link href="/deals" className={BTN_SEC}>See today&apos;s deals</Link>
          <Link href="/" className={BTN_SEC}>Back to home</Link>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="mt-12" aria-labelledby="nf-categories">
          <h2 id="nf-categories" className="mb-6 text-[26px] sm:text-[32px] font-semibold leading-tight">
            Or shop by category
          </h2>
          <ul className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {categories.map((c) => (
              <li key={c._id}>
                <Link
                  href={`/shop?cat=${c.slug}`}
                  className="group flex items-center gap-3 rounded-[18px] bg-white p-3 pr-4 hover:shadow-[0_6px_24px_rgba(23,19,26,0.08)] transition-shadow"
                >
                  <span className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-[#EEECEF]">
                    {c.imageUrl && (
                      <Image src={c.imageUrl} alt="" fill sizes="56px" className="object-cover" />
                    )}
                  </span>
                  <span className="flex-1 font-semibold group-hover:text-[#B8234F] transition-colors">
                    {categoryLabel(c.name)}
                  </span>
                  <span className="text-[#B8234F]"><Icon name="arrow" size={18} /></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
