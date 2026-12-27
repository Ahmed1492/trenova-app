"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/deals", label: "Deals" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="flex items-center gap-0.5 lg:gap-1">
      {LINKS.map(({ href, label }) => {
        // Category lists and product pages sit under Shop
        const isActive =
          pathname === href ||
          (href === "/shop" && /^\/(list|product)(\/|$)/.test(pathname));
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`px-2.5 lg:px-3.5 py-2 rounded-[10px] text-[14px] font-medium transition-colors ${
              isActive
                ? "bg-[#D02E64] text-white"
                : "text-[#17131A] hover:bg-white"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
