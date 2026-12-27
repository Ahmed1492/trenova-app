import Image from "next/image";
import Link from "next/link";
import Logo from "@/components/Logo";
import { PAGE } from "@/components/ui";

const LINKS = {
  Shop: [
    { label: "All products", href: "/list?cat=all-products" },
    { label: "Deals", href: "/deals" },
    { label: "New arrivals", href: "/shop" },
  ],
  Help: [
    { label: "FAQ", href: "/contact" },
    { label: "Shipping and returns", href: "/contact" },
    { label: "Track order", href: "/orders" },
    { label: "Support", href: "/contact" },
  ],
  Company: [
    { label: "About us", href: "/about" },
    { label: "Contact us", href: "/contact" },
  ],
};

const SOCIALS = [
  { src: "/facebook.png", alt: "Facebook", href: "#" },
  { src: "/instagram.png", alt: "Instagram", href: "#" },
  { src: "/youtube.png", alt: "YouTube", href: "#" },
  { src: "/x.png", alt: "X", href: "#" },
  { src: "/pinterest.png", alt: "Pinterest", href: "#" },
];

const PAYMENTS = [
  { src: "/visa.png", alt: "Visa" },
  { src: "/mastercard.png", alt: "Mastercard" },
  { src: "/paypal.png", alt: "PayPal" },
];

export default function Footer() {
  return (
    <footer className="bg-[#17131A] text-[#BDB5C0]">
      <div
        className={`${PAGE} grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] pt-16 pb-12`}
      >
        {/* Brand and newsletter */}
        <div>
          <Logo dark />
          <p className="mt-6 text-[26px] font-semibold leading-tight tracking-[-0.04em] text-white">
            Stay in the loop.
          </p>
          <p className="mt-2 text-sm">New arrivals and offers from Trenova.</p>
          <form className="mt-5 flex gap-2 max-w-[400px]">
            <input
              type="email"
              aria-label="Email address"
              placeholder="Email address"
              className="flex-1 min-w-0 h-12 px-4 rounded-xl border border-white/25 bg-transparent text-white text-sm outline-none focus:border-white placeholder:text-[#A79EAB]"
            />
            <button
              type="button"
              className="h-12 px-5 rounded-xl bg-white text-[#17131A] text-sm font-semibold hover:bg-[#FFE4EC] transition-colors"
            >
              Subscribe
            </button>
          </form>
          <div className="flex items-center gap-2 mt-7">
            {SOCIALS.map(({ src, alt, href }) => (
              <a
                key={alt}
                href={href}
                aria-label={alt}
                className="w-9 h-9 rounded-[10px] bg-white/10 hover:bg-[#D02E64] flex items-center justify-center transition-colors"
              >
                <Image
                  src={src}
                  alt=""
                  width={14}
                  height={14}
                  className="object-contain brightness-0 invert"
                />
              </a>
            ))}
          </div>
        </div>

        {Object.entries(LINKS).map(([title, items]) => (
          <div key={title}>
            <h3 className="mb-4 text-[13px] font-semibold tracking-[0.08em] uppercase text-white">
              {title}
            </h3>
            <ul className="flex flex-col gap-2.5">
              {items.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-sm hover:text-white transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div
          className={`${PAGE} py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px]`}
        >
          <p>
            © {new Date().getFullYear()} Ahmed Mohamed ·{" "}
            <a
              href="mailto:ttesttt@gmail.com"
              className="hover:text-white transition-colors"
            >
              ahmed.m.14.092@gmail.com
            </a>
          </p>
          <div className="flex items-center gap-2">
            {PAYMENTS.map(({ src, alt }) => (
              <span
                key={alt}
                className="bg-white rounded-md px-2 py-1 flex items-center"
              >
                <Image
                  src={src}
                  alt={alt}
                  width={30}
                  height={18}
                  className="object-contain"
                />
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
