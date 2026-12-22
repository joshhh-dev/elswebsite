"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SOLUTIONS_SEQUENCE } from "@/lib/solutionsSequence";

const AUTO_ROTATE_MS = 5000;
const NAV_DIRECTION_KEY = "solutionsHeroNavDirection";

// Hero banner for every product/CMS page (src/app/(site)/[slug]/page.js).
// Two independent controls, both optional depending on the data:
// - an internal photo slideshow (dot nav, bottom-center) over `images`, when
//   a page has 2+ hero photos;
// - cross-page prev/next arrows (left/right edges) that step through the 6
//   "Solutions" hub pages in a fixed loop (see solutionsSequence.js) — only
//   rendered when this page's slug is actually in that sequence, so regular
//   product pages (LG, Electrolux, etc.) are unaffected.
//
// The 6 hub pages also get a wider/full-bleed treatment (no max-width/rounded
// card, no outer page padding) instead of the constrained rounded-card hero
// every other product page uses — requested so the prev/next arrows read as
// prominent, edge-of-screen controls. Regular product pages keep the
// original constrained hero untouched.
//
// `fullBleed` opts a page that's NOT in SOLUTIONS_SEQUENCE into that same
// wide, edge-to-edge treatment (without gaining prev/next arrows, which stay
// tied to SOLUTIONS_SEQUENCE membership) — used by /prols-products for its
// standalone logo banner. Always object-cover (not object-contain) so a wide
// screen never balloons the hero's height chasing the image's own aspect
// ratio — it crops the image's decorative edges instead, which reads far
// better than either side-gutters or a hero tall enough to fill the screen.
//
// `objectPosition` (CSS object-position, default "center") lets a page whose
// banner has important content off-center (e.g. a logo/title sitting at the
// image's left edge, as on /laundry-essentials) keep that content visible on
// narrow viewports instead of being symmetrically cropped away.
//
// Clicking a prev/next arrow stashes the direction in sessionStorage right
// before the route change; once the destination page's Hero mounts, it reads
// that flag and slides itself in from the matching side (carousel-style),
// then clears the flag so a direct visit/refresh never fake-animates. The
// component always mounts invisible first (same on server and client, so no
// hydration mismatch) — the slide direction is only baked in a tick later,
// right before the reveal animation actually plays.
export default function SolutionsHero({
  images = [],
  name,
  tagline,
  slug,
  hideOverlay = false,
  fullBleed = false,
  objectPosition = "center",
  objectFit = "cover",
  aspectRatio,
}) {
  const [index, setIndex] = useState(0);
  const hasSlideshow = images.length > 1;

  const [direction, setDirection] = useState(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!hasSlideshow) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % images.length);
    }, AUTO_ROTATE_MS);
    return () => clearInterval(timer);
  }, [hasSlideshow, images.length]);

  useEffect(() => {
    let dir = 0;
    try {
      const stored = window.sessionStorage.getItem(NAV_DIRECTION_KEY);
      if (stored) {
        dir = Number(stored);
        window.sessionStorage.removeItem(NAV_DIRECTION_KEY);
      }
    } catch {
      // sessionStorage unavailable (private mode, etc.) — falls back to a plain fade-in.
    }
    setDirection(dir);
    const raf = requestAnimationFrame(() => setRevealed(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const sequenceIndex = SOLUTIONS_SEQUENCE.indexOf(slug);
  const inSequence = sequenceIndex !== -1;
  const wide = inSequence || fullBleed;
  const prevSlug = inSequence
    ? SOLUTIONS_SEQUENCE[(sequenceIndex - 1 + SOLUTIONS_SEQUENCE.length) % SOLUTIONS_SEQUENCE.length]
    : null;
  const nextSlug = inSequence
    ? SOLUTIONS_SEQUENCE[(sequenceIndex + 1) % SOLUTIONS_SEQUENCE.length]
    : null;

  const stashDirection = (dir) => {
    try {
      window.sessionStorage.setItem(NAV_DIRECTION_KEY, String(dir));
    } catch {
      // ignore — worst case the destination page just fades in without a slide
    }
  };

  const content =
    images.length === 0 ? (
      <div className="text-center py-10">
        <h1 className="text-3xl md:text-5xl font-bold text-brand-navy mb-2">{name}</h1>
        {tagline && <p className="text-base md:text-xl text-gray-600 max-w-2xl mx-auto">{tagline}</p>}
      </div>
    ) : (
      <div
        className={
          wide
            ? fullBleed
              ? aspectRatio
                ? // When the real image's own aspect ratio is known, size the
                  // container to match it exactly instead of the generic
                  // height clamp below — the box's shape always equals the
                  // image's shape, so object-cover never has anything to
                  // crop while still spanning the full page width edge to
                  // edge (no letterbox bars either).
                  "relative overflow-hidden w-full"
                : // Fluid height tracking the logo image's own ~16:9 aspect
                  // ratio continuously (56vw ≈ width/1.78) up to a cap, so it
                  // never balloons on a very wide screen while staying full-
                  // bleed (object-cover, no gutters) at realistic zoom levels —
                  // the priority call over never-crops-at-any-zoom, since only
                  // extreme browser zoom (e.g. ~33%) crops it more tightly.
                  "relative overflow-hidden w-full h-[clamp(200px,56vw,520px)]"
              : "relative overflow-hidden w-full h-[400px] md:h-[520px]"
            : "relative rounded-3xl overflow-hidden h-[360px] md:h-[480px]"
        }
        style={aspectRatio ? { aspectRatio } : undefined}
      >
        {images.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            alt={name}
            className={`absolute inset-0 w-full h-full transition-opacity duration-700 ${
              objectFit === "contain" ? "object-contain" : "object-cover"
            }`}
            style={{ opacity: i === index ? 1 : 0, objectPosition }}
          />
        ))}
        {!hideOverlay && (
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div
              className={
                inSequence
                  ? "absolute bottom-0 left-0 w-full px-6 md:px-12 lg:px-20 pb-8 md:pb-12"
                  : "absolute bottom-0 left-0 p-8 md:p-12"
              }
            >
              <h1 className="text-3xl md:text-5xl font-bold text-white drop-shadow-lg mb-2">{name}</h1>
              {tagline && (
                <p className="text-base md:text-xl text-gray-100 max-w-2xl drop-shadow-md">{tagline}</p>
              )}
            </div>
          </>
        )}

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
              onClick={() => stashDirection(-1)}
              className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 text-white/80 hover:text-white transition-colors"
            >
              <ChevronLeft size={40} strokeWidth={1.5} />
            </Link>
            <Link
              href={`/${nextSlug}`}
              aria-label="Next solution"
              onClick={() => stashDirection(1)}
              className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 text-white/80 hover:text-white transition-colors"
            >
              <ChevronRight size={40} strokeWidth={1.5} />
            </Link>
          </>
        )}
      </div>
    );

  const motionProps = {
    initial: false,
    animate: revealed
      ? { opacity: 1, x: 0 }
      : { opacity: 0, x: direction > 0 ? 60 : direction < 0 ? -60 : 0 },
    transition: { x: { type: "spring", stiffness: 300, damping: 32 }, opacity: { duration: 0.3 } },
  };

  if (wide) {
    return (
      <motion.div
        {...motionProps}
        className={`pt-28 md:pt-36 ${inSequence ? "pb-10 md:pb-16" : "pb-2 md:pb-4"}`}
      >
        {content}
      </motion.div>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-6 pt-28 md:pt-36 pb-10 md:pb-16">
      <motion.div {...motionProps}>{content}</motion.div>
    </section>
  );
}
