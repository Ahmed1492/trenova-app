import Image from "next/image";
import Link from "next/link";
import { ProductCard, ProductGridSkeleton } from "@/components/ui";
import { getFeaturedProducts, getNewArrivals } from "@/lib/homeProducts";

const load = async (getProducts) => {
  try {
    return await getProducts();
  } catch (error) {
    console.error("Failed to load home products:", error);
    return [];
  }
};

const Empty = () => (
  <p className="py-16 text-center text-[#57505A]">
    Products couldn&apos;t be loaded right now. Please try again in a moment.
  </p>
);

export async function FeaturedProducts() {
  const products = await load(getFeaturedProducts);
  if (!products.length) return <Empty />;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 sm:gap-x-5 gap-y-9">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

// One large photo tile, then the rest as product tiles
export async function NewArrivals() {
  const featured = await load(getFeaturedProducts);
  const products = await load(() => getNewArrivals(featured.map((p) => p.id)));
  if (!products.length) return <Empty />;

  const [lead, ...rest] = products;

  return (
    <div className="grid lg:grid-cols-2 gap-x-5 gap-y-9">
      <Link
        href={`/product/${lead.slug}`}
        prefetch={false}
        className="group relative min-h-[380px] rounded-[20px] overflow-hidden bg-[#E9EAEE]"
      >
        <Image
          src={lead.images[1] || lead.images[0] || "/product.png"}
          alt={lead.name}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
        />
        <span className="absolute left-4 bottom-4 rounded-[10px] bg-white px-3.5 py-2 text-[15px] font-semibold">
          {lead.name} <span className="text-[#B8234F]">{lead.price}</span>
        </span>
      </Link>

      <div className="grid grid-cols-2 gap-x-3 sm:gap-x-5 gap-y-9">
        {rest.map((p) => (
          <ProductCard key={p.id} product={p} imageClass="aspect-[5/4]" />
        ))}
      </div>
    </div>
  );
}

export function HomeProductsSkeleton() {
  return <ProductGridSkeleton count={4} cols="grid-cols-2 lg:grid-cols-4" />;
}
