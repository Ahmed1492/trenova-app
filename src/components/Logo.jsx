import Link from "next/link";

// Studio mark: a pink rounded square with a soft pink corner
export default function Logo({ dark = false, className = "" }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2 text-[22px] font-bold tracking-[-0.05em] flex-shrink-0 ${dark ? "text-white" : "text-[#17131A]"} ${className}`}
    >
      <span
        aria-hidden="true"
        className="w-[20px] h-[20px] rounded-[6px] bg-[#D02E64] shadow-[inset_-6px_-6px_0_#FFB8CF]"
      />
      Trenova
    </Link>
  );
}
