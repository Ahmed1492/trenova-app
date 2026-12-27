"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { categoryLabel } from "@/lib/format";
import Icon from "@/components/Icon";

export const PRICES = [
  { label: "Any price", min: "", max: "" },
  { label: "Under $50", min: "", max: "50" },
  { label: "$50 to $100", min: "50", max: "100" },
  { label: "$100 to $200", min: "100", max: "200" },
  { label: "Over $200", min: "200", max: "" },
];
export const SORTS = [
  { label: "Newest", value: "" },
  { label: "Oldest", value: "asc numericId" },
  { label: "Price: low to high", value: "asc price" },
  { label: "Price: high to low", value: "desc price" },
];

// Filters live in the URL, so a filtered page can be shared or reloaded
function useFilterUrl() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const set = (updates) => {
    const next = new URLSearchParams(params);
    Object.entries(updates).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    next.delete("page");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };
  return { params, set };
}

function Group({ legend, children }) {
  return (
    <fieldset className="py-5 border-t border-[#E4DEE5]">
      <legend className="float-left w-full pb-2 text-base font-bold text-[#17131A]">{legend}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

function Option({ name, label, checked, onChange }) {
  return (
    <label className="flex items-center gap-3 min-h-[40px] text-base text-[#17131A] cursor-pointer">
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="w-[18px] h-[18px] accent-[#D02E64] cursor-pointer"
      />
      {label}
    </label>
  );
}

// Own price range, e.g. $20 to $40. Applied on "Go" or Enter, not on every key
function PriceRange({ min, max, onApply }) {
  const [lo, setLo] = useState(min);
  const [hi, setHi] = useState(max);
  const [error, setError] = useState("");
  const apply = (e) => {
    e.preventDefault();
    const a = lo === "" ? "" : Math.max(0, Math.floor(Number(lo)));
    const b = hi === "" ? "" : Math.max(0, Math.ceil(Number(hi)));
    if (a !== "" && b !== "" && a > b) return setError("The first price must be lower.");
    setError("");
    onApply(String(a), String(b));
  };
  const box =
    "w-full min-h-[42px] pl-6 pr-2 rounded-lg border border-[#D8D1D9] bg-white text-base text-[#17131A] outline-none focus:border-[#17131A]";
  return (
    <form onSubmit={apply} className="pt-3" aria-label="Your own price range">
      <p className="mb-2 text-[15px] font-semibold text-[#17131A]">Your range</p>
      <div className="flex items-center gap-2">
        <label className="relative flex-1">
          <span className="sr-only">Lowest price</span>
          <span aria-hidden="true" className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#57505A]">$</span>
          <input type="number" min="0" inputMode="numeric" placeholder="Min" value={lo} onChange={(e) => setLo(e.target.value)} className={box} />
        </label>
        <span aria-hidden="true" className="text-[#57505A]">to</span>
        <label className="relative flex-1">
          <span className="sr-only">Highest price</span>
          <span aria-hidden="true" className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#57505A]">$</span>
          <input type="number" min="0" inputMode="numeric" placeholder="Max" value={hi} onChange={(e) => setHi(e.target.value)} className={box} />
        </label>
        <button type="submit" className="min-h-[42px] px-3 rounded-lg bg-[#17131A] text-white text-[15px] font-semibold hover:bg-[#3A333D]">Go</button>
      </div>
      {error && <p role="alert" className="mt-1.5 text-sm font-semibold text-[#B42318]">{error}</p>}
    </form>
  );
}

export default function FilterRail({ categories }) {
  const { params, set } = useFilterUrl();
  const cat = params.get("cat") || "all-products";
  const min = params.get("min") || "";
  const max = params.get("max") || "";
  const sale = params.get("sale") === "1";
  const fresh = params.get("new") === "1";
  const price = PRICES.find((p) => p.min === min && p.max === max);
  const [open, setOpen] = useState(false);
  const active = [cat !== "all-products" && categories?.length, min || max, sale, fresh].filter(Boolean).length;
  const hasFilters = Boolean(min || max || sale || fresh);

  return (
    // Desktop: stays in view below the sticky 72px header while the products scroll
    <div className="lg:sticky lg:top-[96px]">
      {/* Phones: filters fold away so the products come first */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="filter-rail"
        onClick={() => setOpen((o) => !o)}
        className="lg:hidden w-full min-h-[48px] px-4 mb-2 flex items-center justify-between rounded-xl border border-[#D8D1D9] bg-white font-semibold text-[#17131A]"
      >
        <span>Filters{active ? ` (${active})` : ""}</span>
        <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      <div id="filter-rail" className={open ? "block" : "hidden lg:block"}>
      {categories?.length > 0 && (
        <Group legend="Category">
          {categories.map((c) => (
            <Option
              key={c._id}
              name="category"
              label={categoryLabel(c.name)}
              checked={cat === c.slug}
              onChange={() => set({ cat: c.slug })}
            />
          ))}
        </Group>
      )}
      <Group legend="Price">
        {PRICES.map((p) => (
          <Option
            key={p.label}
            name="price"
            label={p.label}
            checked={price ? price === p : false}
            onChange={() => set({ min: p.min, max: p.max })}
          />
        ))}
        <PriceRange key={`${min}-${max}`} min={min} max={max} onApply={(lo, hi) => set({ min: lo, max: hi })} />
      </Group>
      <Group legend="Show only">
        <label className="flex items-center gap-3 min-h-[40px] text-base text-[#17131A] cursor-pointer">
          <input
            type="checkbox"
            checked={sale}
            onChange={(e) => set({ sale: e.target.checked ? "1" : "" })}
            className="w-[18px] h-[18px] accent-[#D02E64] cursor-pointer"
          />
          On sale
        </label>
        <label className="flex items-center gap-3 min-h-[40px] text-base text-[#17131A] cursor-pointer">
          <input
            type="checkbox"
            checked={fresh}
            onChange={(e) => set({ new: e.target.checked ? "1" : "" })}
            className="w-[18px] h-[18px] accent-[#D02E64] cursor-pointer"
          />
          New in the last 30 days
        </label>
      </Group>
      {hasFilters && (
        <button
          type="button"
          onClick={() => set({ min: "", max: "", sale: "", new: "" })}
          className="mt-1 min-h-[40px] text-[15px] font-semibold text-[#B8234F] underline underline-offset-4 hover:text-[#7E1536]"
        >
          Clear filters
        </button>
      )}
      </div>
    </div>
  );
}

// Custom dropdown: a native <select> menu can't be styled, so this is a listbox
// that keeps the keyboard behaviour (arrows, Home/End, Enter, Escape)
export function SortSelect() {
  const { params, set } = useFilterUrl();
  const value = params.get("SortBy") || "";
  const selectedIndex = Math.max(0, SORTS.findIndex((s) => s.value === value));
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(selectedIndex);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const openMenu = () => {
    setHover(selectedIndex);
    setOpen(true);
  };
  const choose = (i) => {
    set({ SortBy: SORTS[i].value });
    setOpen(false);
    buttonRef.current?.focus();
  };
  const onKeyDown = (e) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    const last = SORTS.length - 1;
    const moves = {
      ArrowDown: () => setHover((h) => Math.min(last, h + 1)),
      ArrowUp: () => setHover((h) => Math.max(0, h - 1)),
      Home: () => setHover(0),
      End: () => setHover(last),
      Enter: () => choose(hover),
      " ": () => choose(hover),
      Escape: () => setOpen(false),
      Tab: () => setOpen(false),
    };
    if (moves[e.key]) {
      if (e.key !== "Tab") e.preventDefault();
      moves[e.key]();
    }
  };

  return (
    <div ref={rootRef} className="relative w-[220px] max-w-full">
      <span id="sort-label" className="block mb-2 text-[15px] font-semibold text-[#17131A]">Sort by</span>
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby="sort-label sort-value"
        aria-controls="sort-list"
        aria-activedescendant={open ? `sort-opt-${hover}` : undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        className={`w-full min-h-[48px] pl-4 pr-3 flex items-center justify-between gap-2 rounded-xl border bg-white text-[15px] text-[#17131A] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#D02E64]/40 ${
          open ? "border-[#17131A]" : "border-[#E4DEE5] hover:border-[#C9C1CA]"
        }`}
      >
        <span id="sort-value" className="truncate">{SORTS[selectedIndex].label}</span>
        <span className={`text-[#57505A] transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
          <Icon name="chevron" size={18} />
        </span>
      </button>
      {open && (
        <ul
          id="sort-list"
          role="listbox"
          aria-labelledby="sort-label"
          className="absolute right-0 left-0 top-full z-30 mt-2 p-1.5 rounded-2xl border border-[#ECE8EC] bg-white shadow-[0_16px_40px_rgba(23,19,26,0.12)]"
        >
          {SORTS.map((s, i) => {
            const selected = i === selectedIndex;
            return (
              <li
                key={s.label}
                id={`sort-opt-${i}`}
                role="option"
                aria-selected={selected}
                onPointerEnter={() => setHover(i)}
                onClick={() => choose(i)}
                className={`flex items-center justify-between gap-2 min-h-[42px] px-3 rounded-[10px] text-[15px] cursor-pointer select-none ${
                  i === hover ? "bg-[#F5F3F4]" : ""
                } ${selected ? "font-semibold text-[#B8234F]" : "text-[#17131A]"}`}
              >
                {s.label}
                {selected && <Icon name="check" size={16} />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
