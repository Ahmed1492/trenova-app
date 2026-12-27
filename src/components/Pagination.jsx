"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BTN_SEC } from "@/components/ui";

export default function Pagination({ currentPage, hasPrev, hasNext }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const goTo = (page) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    router.replace(`${pathname}?${params.toString()}`, { scroll: true });
  };

  return (
    <nav aria-label="Pages" className="mt-12 pt-6 border-t border-[#E4DEE5] flex items-center justify-between">
      <button disabled={!hasPrev} onClick={() => goTo(currentPage - 1)} className={`${BTN_SEC} disabled:cursor-not-allowed disabled:opacity-40`}>
        Previous
      </button>
      <span className="text-[#57505A]">Page {currentPage + 1}</span>
      <button disabled={!hasNext} onClick={() => goTo(currentPage + 1)} className={`${BTN_SEC} disabled:cursor-not-allowed disabled:opacity-40`}>
        Next
      </button>
    </nav>
  );
}
