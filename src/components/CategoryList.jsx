import Image from "next/image";
import Link from "next/link";
import { loadCategories } from "@/lib/categories";
import { categoryLabel } from "@/lib/format";

// Home page: every category as a small white tile with a photo, name and arrow
export default async function CategoryList() {
  const items = await loadCategories();
  if (!items.length) return null;

  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5">
      {items.map((item) => (
        <li key={item._id}>
          <Link
            href={`/list?cat=${item.slug}`}
            className="group flex items-center gap-3.5 p-2.5 rounded-2xl bg-white hover:ring-1 hover:ring-[#17131A] transition"
          >
            <span className="relative w-16 h-16 flex-shrink-0 rounded-[10px] overflow-hidden bg-[#E9EAEE]">
              {item.imageUrl && (
                <Image src={item.imageUrl} alt="" fill sizes="64px" className="object-cover" />
              )}
            </span>
            <span className="flex-1 min-w-0 text-[15px] font-semibold truncate">
              {categoryLabel(item.name)}
            </span>
            <span
              aria-hidden="true"
              className="w-8 h-8 mr-1 flex-shrink-0 rounded-[9px] bg-[#FFE4EC] flex items-center justify-center text-sm group-hover:bg-[#D02E64] group-hover:text-white transition-colors"
            >
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function CategorySkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 animate-pulse" aria-hidden="true">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="flex items-center gap-3.5 p-2.5 rounded-2xl bg-white">
          <div className="w-16 h-16 rounded-[10px] bg-[#ECE9EC]" />
          <div className="h-4 w-1/2 rounded bg-[#ECE9EC]" />
        </div>
      ))}
    </div>
  );
}
