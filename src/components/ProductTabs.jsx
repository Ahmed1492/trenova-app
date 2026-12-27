"use client";
import { useRef, useState } from "react";

// tabs: [{ label, content }]. Every panel stays mounted so reviews load once.
export default function ProductTabs({ tabs }) {
  const [active, setActive] = useState(0);
  const refs = useRef([]);

  const onKeyDown = (e) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = (active + step + tabs.length) % tabs.length;
    setActive(next);
    refs.current[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Product information" className="flex flex-wrap gap-x-8 border-b border-[#E4DEE5]">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            ref={(el) => (refs.current[i] = el)}
            role="tab"
            id={`tab-${i}`}
            aria-selected={i === active}
            aria-controls={`panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={onKeyDown}
            className={`min-h-[52px] -mb-px border-b-[3px] text-[17px] transition-colors ${
              i === active
                ? "border-[#D02E64] font-bold text-[#17131A]"
                : "border-transparent font-medium text-[#57505A] hover:text-[#17131A]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.label} role="tabpanel" id={`panel-${i}`} aria-labelledby={`tab-${i}`} hidden={i !== active} className="pt-6">
          {t.content}
        </div>
      ))}
    </div>
  );
}
