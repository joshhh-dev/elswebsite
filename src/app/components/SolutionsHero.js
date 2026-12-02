"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SOLUTIONS_SEQUENCE } from "@/lib/solutionsSequence";

const AUTO_ROTATE_MS = 5000;

// Hero banner for every product/CMS page (src/app/(site)/[slug]/page.js).
// Two independent controls, both optional depending on the data:
// - an internal photo slideshow (dot nav, bottom-center) over `images`, when
//   a page has 2+ hero photos;
// - cross-page prev/next arrows (left/right edges) that step through the 6
//   "Solutions" hub pages in a fixed loop (see solutionsSequence.js) — only
//   rendered when this page's slug is actually in that sequence, so regular
//   product pages (LG, Electrolux, etc.) are unaffected.
export default function SolutionsHero({ images = [], name, tagline, slug }) {
  const [index, setIndex] = useState(0);
  const hasSlideshow = images.length > 1;

  useEffect(() => {
    if (!hasSlideshow) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % images.length);
    }, AUTO_ROTATE_MS);
    return () => clearInterval(timer);
  }, [hasSlideshow, images.length]);

  const sequenceIndex = SOLUTIONS_SEQUENCE.indexOf(slug);
  const inSequence = sequenceIndex !== -1;
  const prevSlug = inSequence
    ? SOLUTIONS_SEQUENCE[(sequenceIndex - 1 + SOLUTIONS_SEQUENCE.length) % SOLUTIONS_SEQUENCE.length]
    : null;
  const nextSlug = inSequence
    ? SOLUTIONS_SEQUENCE[(sequenceIndex + 1) % SOLUTIONS_SEQUENCE.length]
    : null;

  if (images.length === 0) {
    return (
      <div className="text-center py-10">
        <h1 className="text-3xl md:text-5xl font-bold text-white mb-2">{name}</h1>
        {tagline && <p className="text-base md:text-xl text-gray-200 max-w-2xl mx-auto">{tagline}</p>}
      </div>
    );
  }

  return (
    <div className="relative rounded-3xl overflow-hidden h-[360px] md:h-[480px]">
      {images.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          src={src}
          alt={name}
          className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700"
          style={{ opacity: i === index ? 1 : 0 }}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

      <div className="absolute bottom-0 left-0 p-8 md:p-12">
        <h1 className="text-3xl md:text-5xl font-bold text-white drop-shadow-lg mb-2">{name}</h1>
        {tagline && (
          <p className="text-base md:text-xl text-gray-100 max-w-2xl drop-shadow-md">{tagline}</p>
        )}
      </div>

      {hasSlideshow && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`w-2.5 h-2.5 rounded-full transition-colors ${
                i === index ? "bg-white" : "bg-white/40"
              }`}
            />
          ))}
        </div>
      )}

      {inSequence && (
        <>
          <Link
            href={`/${prevSlug}`}
            aria-label="Previous solution"
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white transition-colors"
          >
            <ChevronLeft size={36} strokeWidth={1.5} />
          </Link>
          <Link
            href={`/${nextSlug}`}
            aria-label="Next solution"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white transition-colors"
          >
            <ChevronRight size={36} strokeWidth={1.5} />
          </Link>
        </>
      )}
    </div>
  );
}
