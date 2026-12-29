"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Horizontal scroll-snap row of related-product cards with circular
// prev/next arrow buttons, used on ProLS item detail pages. Scrolls by
// roughly one card width per click rather than paginating via state.
export default function RelatedProductsCarousel({ items = [], basePath }) {
  const scrollerRef = useRef(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const updateEdges = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  };

  useEffect(() => {
    updateEdges();
  }, [items]);

  const scrollBy = (dir) => {
    scrollerRef.current?.scrollBy({ left: dir * 260, behavior: "smooth" });
  };

  if (items.length === 0) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => scrollBy(-1)}
        disabled={atStart}
        aria-label="Scroll left"
        className="hidden sm:flex absolute -left-4 top-1/2 -translate-y-1/2 z-10 items-center justify-center w-10 h-10 rounded-full bg-white border border-border-muted shadow-sm text-gray-600 hover:text-brand-blue hover:border-brand-blue hover:scale-105 active:scale-95 transition-all disabled:opacity-0 disabled:pointer-events-none"
      >
        <ChevronLeft size={20} />
      </button>

      <div
        ref={scrollerRef}
        onScroll={updateEdges}
        className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-1"
      >
        {items.map((item) => (
          <Link
            key={item.slug}
            href={`${basePath}/${item.slug}`}
            className="shrink-0 w-44 snap-start bg-white rounded-2xl border border-border-muted shadow-sm overflow-hidden flex flex-col hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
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
        disabled={atEnd}
        aria-label="Scroll right"
        className="hidden sm:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 items-center justify-center w-10 h-10 rounded-full bg-white border border-border-muted shadow-sm text-gray-600 hover:text-brand-blue hover:border-brand-blue hover:scale-105 active:scale-95 transition-all disabled:opacity-0 disabled:pointer-events-none"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
