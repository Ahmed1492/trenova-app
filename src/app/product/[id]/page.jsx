import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import DOMPurify from "isomorphic-dompurify";
import { members } from "@wix/members";
import ProductImage from "@/components/ProductImage";
import CustomizeProduct from "@/components/CustomizeProduct";
import AddProduct from "@/components/AddProduct";
import Reviwes from "@/components/Reviwes";
import RelatedProducts from "@/components/RelatedProducts";
import ProductTabs from "@/components/ProductTabs";
import Icon from "@/components/Icon";
import { PAGE, SaleTag, ProductGridSkeleton } from "@/components/ui";
import { wixClientServer } from "@/lib/wixClientServer";
import { loadCategories, categoryLabel } from "@/lib/categories";
import { formatPrice } from "@/lib/homeProducts";

const PERKS = [
  { icon: "truck", title: "Free shipping", sub: "On orders over $50" },
  { icon: "returns", title: "Free returns", sub: "Within 30 days" },
  { icon: "lock", title: "Secure payment", sub: "100% protected" },
];
const PAYMENTS = ["Visa", "Mastercard", "PayPal"];

export default async function SingleProduct({ params }) {
  const wixClient = await wixClientServer();
  let product;

  // Slugs with accents ("piqué") arrive URL-encoded
  let id = params.id;
  try {
    id = decodeURIComponent(id);
  } catch {}

  try {
    let products = await wixClient.products.queryProducts().eq("slug", id).find();
    // Old links with accents: "classic-piqué-polo" -> "classic-pique-polo"
    const plain = id.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (!products?.items[0] && plain !== id) {
      products = await wixClient.products.queryProducts().eq("slug", plain).find();
    }
    // Order history and notifications link by product id
    if (!products?.items[0]) {
      products = await wixClient.products.queryProducts().eq("_id", id).find();
    }
    if (!products?.items[0]) return notFound();
    product = products.items[0];
  } catch {
    return notFound();
  }

  let member;
  if (wixClient.auth.loggedIn()) {
    try {
      member = await wixClient.members.getCurrentMember({ fieldsets: [members.Set.FULL] });
    } catch (e) {
      console.log(e);
    }
  }

  // The product's own category, skipping the built-in "All products" collection
  const categories = await loadCategories();
  const category = categories.find(
    (c) => c.slug !== "all-products" && product.collectionIds?.includes(c._id)
  );

  const full = product.price?.price ?? 0;
  const sale = product.price?.discountedPrice ?? full;
  const onSale = sale < full;
  const percentOff = onSale ? Math.round(((full - sale) / full) * 100) : 0;
  const description = DOMPurify.sanitize(product.description || "");
  const inStock = product.stock?.inStock !== false && (product.stock?.quantity ?? 1) > 0;

  return (
    <main className={`${PAGE} pt-8 pb-24 text-[#17131A]`}>
      <nav aria-label="Breadcrumb" className="text-[15px] text-[#57505A]">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li><Link href="/" className="underline underline-offset-2 hover:text-[#17131A]">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/shop" className="underline underline-offset-2 hover:text-[#17131A]">Shop</Link></li>
          {category && (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={`/list?cat=${category.slug}`} className="underline underline-offset-2 hover:text-[#17131A]">
                  {categoryLabel(category.name)}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-[#17131A]">{product.name}</li>
        </ol>
      </nav>

      <div className="pt-6 grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-6 lg:gap-10 xl:gap-14 items-start">
        <ProductImage items={product.media?.items} name={product.name} />

        <div className="w-full max-w-[540px] rounded-[20px] bg-white p-6 sm:p-8">
          {category && <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#B8234F]">{categoryLabel(category.name)}</p>}
          <h1 className="mt-1.5 mb-3 text-[30px] sm:text-[38px] font-semibold leading-[1.05] tracking-[-0.04em]">
            {product.name}
          </h1>
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-[24px] font-semibold tracking-[-0.02em]">{formatPrice(sale)}</span>
            {onSale && <s className="text-[17px] text-[#57505A]">{formatPrice(full)}</s>}
            {onSale && <SaleTag>{percentOff}% off</SaleTag>}
          </div>
          <p className={`mt-3.5 mb-5 font-semibold ${inStock ? "text-[#166534]" : "text-[#57505A]"}`}>
            {inStock ? "In stock, ready to ship" : "Out of stock"}
          </p>

          {product.variants && product.productOptions ? (
            <CustomizeProduct
              productId={product._id}
              variants={product.variants}
              productOptions={product.productOptions}
              stockNumber={product.stock?.quantity || 0}
            />
          ) : (
            <AddProduct
              productId={product._id}
              variantId={product.variants?.[0]?._id || "00000000-0000-0000-0000-000000000000"}
              stockNumber={product.stock?.quantity || 0}
            />
          )}

          <ul className="my-6 py-6 border-y border-[#ECE8EC] flex flex-col gap-3.5">
            {PERKS.map((p) => (
              <li key={p.title} className="flex items-center gap-4">
                <span className="text-[#D02E64]"><Icon name={p.icon} size={20} /></span>
                <p className="text-[14px] text-[#57505A] leading-snug">
                  <strong className="block text-[#17131A]">{p.title}</strong>
                  {p.sub}
                </p>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-2.5 text-[15px] text-[#57505A]">
            We accept:
            {PAYMENTS.map((p) => (
              <span key={p} className="px-3 py-1.5 rounded-lg border border-[#E4DEE5] text-sm font-semibold text-[#17131A]">
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>

      <section className="pt-16" aria-label="Product information">
        <ProductTabs
          tabs={[
            {
              label: "Description",
              content: description ? (
                <div
                  className="max-w-[760px] text-[15px] leading-relaxed text-[#57505A] [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5"
                  dangerouslySetInnerHTML={{ __html: description }}
                />
              ) : (
                <p className="text-[#57505A]">No description yet.</p>
              ),
            },
            {
              label: "Reviews",
              content: <Reviwes user={member?.member} product={product} productId={product._id} />,
            },
            {
              label: "Shipping and returns",
              content: (
                <div className="max-w-[760px] text-[15px] leading-relaxed text-[#57505A]">
                  <p>Shipping is free on orders over $50.</p>
                  <p className="mt-3">
                    Changed your mind? Return any item within 30 days for free.{" "}
                    <Link href="/contact" className="font-semibold text-[#B8234F] underline underline-offset-4">
                      Contact us
                    </Link>{" "}
                    to start a return.
                  </p>
                </div>
              ),
            },
          ]}
        />
      </section>

      <Suspense fallback={<div className="pt-20"><ProductGridSkeleton count={4} cols="grid-cols-2 lg:grid-cols-4" /></div>}>
        <RelatedProducts
          categoryId={category?._id || product.collectionIds?.[0]}
          categorySlug={category?.slug}
          currentProductId={product._id}
        />
      </Suspense>
    </main>
  );
}
