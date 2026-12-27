import { PAGE, ProductGridSkeleton } from "@/components/ui";

// Loading placeholders in the Studio look: white tiles with soft grey bars,
// laid out like the page that is loading so nothing jumps when it arrives.

// A grey bar. `onPage` is for bars sitting on the grey page instead of a white tile.
export const Bone = ({ className = "", onPage = false, style }) => (
  <div style={style} className={`${onPage ? "bg-[#E6E2E6]" : "bg-[#ECE9EC]"} ${/\brounded/.test(className) ? "" : "rounded-lg"} ${className}`} />
);

const Tile = ({ className = "", children }) => (
  <div className={`rounded-[20px] bg-white ${className}`}>{children}</div>
);

const Loading = ({ children, className = "" }) => (
  <main className={`${PAGE} pb-24 animate-pulse ${className}`} aria-busy="true" aria-label="Loading">
    {children}
  </main>
);

// A row of round pictures, like CategoryPicker
export function PickerSkeleton() {
  return (
    <div className="flex gap-2 sm:gap-3 overflow-hidden pb-3 border-b border-[#E4DEE5]">
      {[...Array(9)].map((_, i) => (
        <div key={i} className="w-[104px] sm:w-[124px] flex-shrink-0">
          <Bone onPage className="w-[92px] h-[92px] sm:w-[108px] sm:h-[108px] mx-auto rounded-full" />
          <Bone onPage className="mt-2.5 h-3.5 w-2/3 mx-auto" />
        </div>
      ))}
    </div>
  );
}

function RailSkeleton() {
  return (
    <div className="hidden lg:block">
      {[5, 3].map((rows, g) => (
        <div key={g} className="py-5 border-t border-[#E4DEE5]">
          <Bone onPage className="h-4 w-16 mb-4" />
          {[...Array(rows)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 h-10">
              <Bone onPage className="w-[18px] h-[18px] rounded-full" />
              <Bone onPage className="h-3.5 w-24" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// /shop and /list: title, category picker, filters and a product grid
export function CatalogSkeleton() {
  return (
    <Loading className="pt-10">
      <Bone onPage className="h-10 w-56" />
      <Bone onPage className="mt-3 h-4 w-44" />
      <div className="pt-6 mb-8"><PickerSkeleton /></div>
      <div className="flex flex-col lg:flex-row gap-10">
        <div className="lg:w-[230px] flex-shrink-0"><RailSkeleton /></div>
        <div className="flex-1 min-w-0">
          <div className="flex items-end justify-between gap-4 mb-7">
            <Bone onPage className="h-8 w-48" />
            <Bone onPage className="h-[50px] w-[220px] rounded-xl" />
          </div>
          <ProductGridSkeleton count={6} />
        </div>
      </div>
    </Loading>
  );
}

// Product page: thumbnails, photo tile, buy box tile, tabs, related products
export function ProductPageSkeleton() {
  return (
    <Loading className="pt-8">
      <Bone onPage className="h-4 w-64" />
      <div className="pt-6 grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-6 lg:gap-10 xl:gap-14 items-start">
        <div className="flex flex-col-reverse sm:flex-row gap-3.5">
          <div className="flex sm:flex-col gap-3">
            {[...Array(4)].map((_, i) => (
              <Bone key={i} onPage className="w-[72px] h-[72px] sm:w-[84px] sm:h-[84px] rounded-xl" />
            ))}
          </div>
          <Tile className="flex-1 p-3 sm:p-5">
            <Bone className="aspect-square max-h-[440px] lg:max-h-[500px] mx-auto rounded-xl" />
          </Tile>
        </div>
        <Tile className="w-full max-w-[540px] p-6 sm:p-8">
          <Bone className="h-3 w-24" />
          <Bone className="mt-3 h-9 w-3/4" />
          <Bone className="mt-4 h-7 w-1/3" />
          <Bone className="mt-4 h-4 w-1/2" />
          <Bone className="mt-7 h-4 w-14" />
          <div className="mt-3 flex gap-2">
            {[...Array(3)].map((_, i) => <Bone key={i} className="w-9 h-9 rounded-full" />)}
          </div>
          <Bone className="mt-6 h-4 w-12" />
          <div className="mt-3 flex gap-2">
            {[...Array(3)].map((_, i) => <Bone key={i} className="w-[76px] h-[42px] rounded-[10px]" />)}
          </div>
          <div className="mt-6 flex gap-2.5">
            <Bone className="w-[120px] h-[48px] rounded-xl" />
            <Bone className="flex-1 h-[48px] rounded-xl" />
          </div>
          <div className="mt-6 pt-6 border-t border-[#ECE8EC] grid gap-3.5">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Bone className="w-5 h-5 rounded-md" />
                <Bone className="h-3.5 w-40" />
              </div>
            ))}
          </div>
        </Tile>
      </div>
      <div className="pt-16 flex gap-8 border-b border-[#E4DEE5] pb-3.5">
        {[96, 72, 150].map((w, i) => <Bone key={i} onPage className="h-4" style={{ width: w }} />)}
      </div>
      <Bone onPage className="mt-6 h-4 w-full max-w-[680px]" />
      <Bone onPage className="mt-3 h-4 w-2/3 max-w-[460px]" />
      <div className="pt-20">
        <Bone onPage className="h-8 w-56 mb-8" />
        <ProductGridSkeleton count={4} cols="grid-cols-2 lg:grid-cols-4" />
      </div>
    </Loading>
  );
}

// Deals: photo hero, three offer tiles, sale grid
export function DealsSkeleton() {
  return (
    <Loading className="pt-6 sm:pt-10">
      <Bone onPage className="h-[420px] rounded-3xl" />
      <div className="mt-5 grid md:grid-cols-3 gap-5">
        {[...Array(3)].map((_, i) => (
          <Tile key={i} className="p-7">
            <Bone className="h-3.5 w-24" />
            <Bone className="mt-3 h-7 w-32" />
            <Bone className="mt-3 h-4 w-40" />
            <Bone className="mt-6 h-4 w-24" />
          </Tile>
        ))}
      </div>
      <div className="pt-16">
        <Bone onPage className="h-8 w-48 mb-8" />
        <ProductGridSkeleton count={4} cols="grid-cols-2 lg:grid-cols-4" />
      </div>
    </Loading>
  );
}

// Cart: title, line tiles and a summary tile
export function CartSkeleton() {
  return (
    <Loading className="pt-10">
      <Bone onPage className="h-11 w-72 mb-8" />
      <div className="grid lg:grid-cols-[1fr_420px] gap-8 lg:gap-12 items-start">
        <Tile className="p-5 sm:p-6 flex flex-col gap-5">
          {[...Array(3)].map((_, i) => (
            <div key={i} className={`flex gap-5 ${i ? "pt-5 border-t border-[#ECE8EC]" : ""}`}>
              <Bone className="w-[96px] h-[96px] rounded-xl flex-shrink-0" />
              <div className="flex-1 flex flex-col gap-3 pt-1">
                <Bone className="h-4 w-1/2" />
                <Bone className="h-4 w-20" />
                <Bone className="h-10 w-28 rounded-xl" />
              </div>
            </div>
          ))}
        </Tile>
        <Tile className="p-6 sm:p-7">
          <Bone className="h-6 w-40" />
          {[...Array(4)].map((_, i) => (
            <div key={i} className="mt-4 flex justify-between">
              <Bone className="h-4 w-20" />
              <Bone className="h-4 w-14" />
            </div>
          ))}
          <Bone className="mt-6 h-[48px] w-full rounded-xl" />
        </Tile>
      </div>
    </Loading>
  );
}

// Any other page: a title and a few tiles
export function PageSkeleton() {
  return (
    <Loading className="pt-10">
      <Bone onPage className="h-11 w-64" />
      <Bone onPage className="mt-3 h-4 w-80 max-w-full" />
      <div className="mt-8 grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-3.5 items-start">
        <Tile className="p-6 sm:p-7 flex flex-col gap-4">
          <Bone className="h-6 w-48" />
          <Bone className="h-4 w-full" />
          <Bone className="h-4 w-5/6" />
          <Bone className="h-24 w-full rounded-xl" />
        </Tile>
        <Tile className="p-6 sm:p-7 flex flex-col gap-4">
          <Bone className="h-6 w-32" />
          <Bone className="h-4 w-full" />
          <Bone className="h-4 w-2/3" />
        </Tile>
      </div>
    </Loading>
  );
}

// Home hero tiles: big photo, pink headline, two small tiles
export function HeroSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 lg:grid-rows-[250px_250px] gap-3 sm:gap-3.5 animate-pulse" aria-hidden="true">
      <Bone onPage className="col-span-2 lg:row-span-2 min-h-[300px] rounded-[20px]" />
      <div className="col-span-2 min-h-[220px] rounded-[20px] bg-[#F3C6D6] p-7 sm:p-9 flex flex-col justify-between">
        <div className="h-10 w-3/4 rounded-lg bg-white/40" />
        <div className="flex gap-3">
          <div className="h-12 w-40 rounded-xl bg-white/60" />
          <div className="h-12 w-32 rounded-xl bg-white/30" />
        </div>
      </div>
      <div className="min-h-[200px] rounded-[20px] bg-[#FFE7EE]" />
      <Bone onPage className="min-h-[200px] rounded-[20px]" />
    </div>
  );
}
