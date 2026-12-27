"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/deals", label: "Deals" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

// Phone menu: a drawer from the right with the main links
export default function Menu() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Close on route change
  useEffect(() => { setIsOpen(false); }, [pathname]);

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Open menu"
        aria-expanded={isOpen}
        className="w-10 h-10 rounded-[10px] flex items-center justify-center text-[#17131A] hover:bg-white transition"
      >
        <Icon name="menu" size={22} />
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-[#17131A]/40 z-40" onClick={() => setIsOpen(false)} aria-hidden="true" />
      )}

      <div
        className={`fixed top-0 right-0 h-full w-72 bg-[#F5F3F4] z-50 shadow-2xl transform transition-transform duration-300 flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full invisible"
        }`}
      >
        <div className="flex items-center justify-between px-5 h-[72px] border-b border-[#E6E1E6]">
          <Logo />
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close menu"
            className="w-9 h-9 rounded-[10px] bg-white flex items-center justify-center text-[#17131A] hover:bg-[#ECE8EC] transition"
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        <nav aria-label="Main" className="p-4 flex flex-col gap-1">
          {LINKS.map(({ href, label }) => {
            const isActive = pathname === href || (href === "/shop" && /^\/(list|product)(\/|$)/.test(pathname));
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center justify-between px-4 min-h-[48px] rounded-xl text-[15px] font-semibold transition ${
                  isActive ? "bg-[#D02E64] text-white" : "text-[#17131A] hover:bg-white"
                }`}
              >
                {label}
                <Icon name="arrow" size={16} />
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto p-5 border-t border-[#E6E1E6]">
          <Link
            href="/shop"
            className="flex items-center justify-center w-full min-h-[48px] bg-[#D02E64] text-white rounded-xl text-[15px] font-semibold hover:bg-[#B8234F] transition"
          >
            Shop now
          </Link>
        </div>
      </div>
    </div>
  );
}
