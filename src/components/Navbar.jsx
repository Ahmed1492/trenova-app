import Menu from "@/components/Menu";
import SearchInput from "@/components/SearchInput";
import NavIcons from "@/components/NavIcons";
import NavLinks from "@/components/NavLinks";
import Logo from "@/components/Logo";
import { PAGE } from "@/components/ui";
import { Suspense } from "react";

export default function Navbar() {
  return (
    <header className="h-[72px] sticky top-0 z-50 border-b border-[#E6E1E6] bg-[#F5F3F4]">
      <div className={`${PAGE} flex items-center h-full`}>
        {/* MOBILE */}
        <div className="flex items-center justify-between w-full md:hidden">
          <Logo />
          <div className="flex items-center gap-3">
            <Suspense fallback={null}>
              <NavIcons />
            </Suspense>
            <Menu />
          </div>
        </div>

        {/* DESKTOP: logo, links in the middle, search and icons on the right */}
        <div className="hidden md:grid grid-cols-[auto_1fr_auto] lg:grid-cols-[1fr_auto_1fr] items-center w-full gap-3 lg:gap-6">
          <div><Logo /></div>
          <div className="flex justify-center"><NavLinks /></div>
          <div className="flex items-center justify-end gap-2 lg:gap-3">
            <SearchInput />
            <Suspense fallback={null}>
              <NavIcons />
            </Suspense>
          </div>
        </div>
      </div>
    </header>
  );
}
