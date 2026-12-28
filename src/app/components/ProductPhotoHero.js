"use client";

import { motion } from "framer-motion";
import ContentBlock from "@/app/components/ContentBlock";

// Photo-beside-text hero for the Cleaning Solutions machine pages
// (ScarpaVapor, Sole Rebond, White Revive, Cap Restore) — matches the Figma
// reference's side-by-side layout (product photo on one side, name/tagline/
// intro/"X Difference" benefits on the other) instead of the generic
// full-bleed photo-banner-with-overlay-text hero every other product page
// uses. Scoped in [slug]/page.js to CLEANING_SOLUTIONS_SLUGS minus the
// clean-again hub (which keeps its own brand-banner hero).
//
// Phase 2 of the planned animations/transitions pass: this hero sits above
// the fold (already in view on load), so it gets an immediate initial/
// animate reveal rather than a whileInView scroll-trigger — same convention
// as the Lagoon/RBPN hero reveals.
export default function ProductPhotoHero({ name, tagline, image, logoUrl, blocks = [] }) {
  return (
    <section className="relative pt-28 md:pt-36 pb-16 px-6 md:px-12 lg:px-20 bg-white">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-14 items-start">
        {image ? (
          // No cropping/zooming — the image renders at its natural aspect
          // ratio scaled to the column width, with rounded-2xl applied
          // directly on the <img> so the curve clips the photo's own
          // bounding-box corners instead of a wrapper card's.
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt={name} className="w-full h-auto rounded-2xl" />
          </motion.div>
        ) : (
          <div />
        )}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
          className="flex flex-col gap-6"
        >
          <div>
            {logoUrl ? (
              <>
                <h1 className="sr-only">{name}</h1>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoUrl} alt={name} className="h-10 md:h-14 w-auto" />
              </>
            ) : (
              <h1 className="text-3xl md:text-5xl font-bold text-gray-900">{name}</h1>
            )}
            {tagline && <p className="text-lg md:text-xl text-gray-500 mt-2">{tagline}</p>}
          </div>
          {blocks.map((block, i) => (
            <ContentBlock key={i} block={block} index={i} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
