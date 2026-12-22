"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Horizontal scroll-snap row of related-product cards with circular
// prev/next arrow buttons, used on ProLS item detail pages. Scrolls by
// roughly one card width per click rather than paginating via state.
export default function RelatedProductsCarousel({ items = [], basePath }) {
  const scrollerRef = useRef(null);

  const scrollBy = (dir) => {
    scrollerRef.current?.scrollBy({ left: dir * 260, behavior: "smooth" });
  };

  if (items.length === 0) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => scrollBy(-1)}
        aria-label="Scroll left"
        className="hidden sm:flex absolute -left-4 top-1/2 -translate-y-1/2 z-10 items-center justify-center w-10 h-10 rounded-full bg-white border border-border-muted shadow-sm text-gray-600 hover:text-brand-blue hover:border-brand-blue transition-colors"
      >
        <ChevronLeft size={20} />
      </button>

      <div
        ref={scrollerRef}
        className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-1"
      >
        {items.map((item) => (
          <Link
            key={item.slug}
            href={`${basePath}/${item.slug}`}
            className="shrink-0 w-44 snap-start bg-white rounded-2xl border border-border-muted shadow-sm overflow-hidden flex flex-col hover:shadow-lg transition-shadow"
          >
            {item.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-32 object-contain bg-gray-50"
              />
            )}
            <div className="p-3">
              <p className="text-xs font-semibold text-gray-900 line-clamp-2">{item.name}</p>
            </div>
          </Link>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scrollBy(1)}
        aria-label="Scroll right"
        className="hidden sm:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 items-center justify-center w-10 h-10 rounded-full bg-white border border-border-muted shadow-sm text-gray-600 hover:text-brand-blue hover:border-brand-blue transition-colors"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
