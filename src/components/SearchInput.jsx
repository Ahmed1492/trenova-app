"use client";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";

export default function SearchInput() {
  const router = useRouter();
  const handleSearch = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name");
    if (name) {
      router.push(`/list?name=${encodeURIComponent(name)}`);
    }
  };
  return (
    <form
      onSubmit={handleSearch}
      className="flex items-center h-10 w-28 lg:w-48 pl-1 pr-2 rounded-xl bg-white border border-[#E6E1E6] text-[#625A65] focus-within:ring-2 focus-within:ring-[#D02E64]"
    >
      <button aria-label="Search" className="w-9 h-10 flex items-center justify-center flex-shrink-0">
        <Icon name="search" size={18} />
      </button>
      <input
        type="text"
        name="name"
        aria-label="Search products"
        placeholder="Search"
        className="w-full min-w-0 bg-transparent border-none outline-none text-[15px] text-[#17131A] placeholder:text-[#625A65]"
      />
    </form>
  );
}
