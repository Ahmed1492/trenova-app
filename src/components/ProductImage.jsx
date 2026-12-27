"use client";
import Image from "next/image";
import { useState } from "react";

// Wix originals can be 4000px; ask its CDN for a usable size
const sized = (url, w) => url?.replace(/\/fit\/w_\d+,h_\d+/, `/fit/w_${w},h_${w}`);

// Wix already serves the size asked for, so images skip the Next.js resizer
// (which timed out on 10 MB originals).
// Thumbnails beside the main photo (below it on phones)
export default function ProductImage({ items = [], name = "" }) {
  const [index, setIndex] = useState(0);
  const photos = items.filter((m) => m?.image?.url);
  const current = photos[index] || photos[0];

  return (
    <div className="flex flex-col-reverse sm:flex-row gap-3.5">
      {photos.length > 1 && (
        <div className="flex sm:flex-col gap-3 overflow-x-auto scrollbar-hidden sm:w-[84px] flex-shrink-0" role="group" aria-label="Product photos">
          {photos.map((item, i) => (
            <button
              key={item._id || i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1} of ${photos.length}`}
              aria-pressed={i === index}
              className={`relative w-[72px] h-[72px] sm:w-[84px] sm:h-[84px] flex-shrink-0 rounded-xl overflow-hidden bg-white p-1 border-2 transition-colors ${
                i === index ? "border-[#D02E64]" : "border-transparent hover:border-[#DCD5DD]"
              }`}
            >
              <span className="relative block w-full h-full rounded-lg overflow-hidden bg-[#E9EAEE]"><Image src={sized(item.image.url, 200)} alt="" fill unoptimized className="object-cover" /></span>
            </button>
          ))}
        </div>
      )}
      <div className="flex-1 min-w-0 rounded-[20px] bg-white p-3 sm:p-5">
      <div className="relative aspect-square max-h-[440px] lg:max-h-[500px] mx-auto rounded-xl overflow-hidden bg-[#E9EAEE]">
        {current && (
          <Image
            src={sized(current.image.url, 1200)}
            alt={name}
            fill
            priority
            unoptimized
            className="object-contain"
          />
        )}
      </div>
      </div>
    </div>
  );
}
