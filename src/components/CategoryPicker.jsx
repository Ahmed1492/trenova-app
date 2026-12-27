import Image from "next/image";
import Link from "next/link";
import { categoryLabel } from "@/lib/format";

// One scrolling row of round category pictures; the current one has a pink ring
export default function CategoryPicker({ categories = [], basePath = "/shop", activeSlug = "" }) {
  if (!categories.length) return null;

  return (
    <nav aria-label="Categories" className="border-b border-[#E4DEE5]">
      <ul className="flex gap-2 sm:gap-3 overflow-x-auto scrollbar-hidden pb-3">
        {categories.map((c) => {
          const on = c.slug === activeSlug;
          return (
            <li key={c._id} className="flex-shrink-0">
              <Link
                href={`${basePath}?cat=${c.slug}`}
                scroll={false}
                aria-current={on ? "page" : undefined}
                className={`group block w-[104px] sm:w-[124px] text-center text-[14px] sm:text-[15px] ${on ? "font-semibold" : "font-medium"}`}
              >
                <span
                  className={`block w-[92px] h-[92px] sm:w-[108px] sm:h-[108px] mx-auto mb-2 p-[3px] rounded-full border-[3px] transition-colors ${
                    on ? "border-[#D02E64]" : "border-transparent group-hover:border-[#E4DEE5]"
                  }`}
                >
                  <span className="relative block w-full h-full rounded-full overflow-hidden bg-[#E9EAEE]">
                    {c.imageUrl && <Image src={c.imageUrl} alt="" fill sizes="108px" className="object-cover" />}
                  </span>
                </span>
                {categoryLabel(c.name)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
