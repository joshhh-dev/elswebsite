"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const AUTO_ROTATE_MS = 4500;

// Bespoke layout for /muli, matching the Figma reference the user shared
// (Downloads/MULI) — the generic ContentBlock stack (plain paragraphs/images
// one after another) doesn't reproduce the reference's 2-column intro,
// captioned photo carousel, location-card grid, or CTA callout, so this page
// gets its own hand-coded renderer instead, the same pattern used for the
// RBPN dealer pages and the Electrolux item pages.
//
// Reads the product's own `blocks` array by index rather than by type, since
// the order is fixed for this one page (muli-doc's 11 blocks): [0] intro
// text, [1] storefront photo, [2] "One Place..." heading+text, [3-6] the 4
// captioned carousel photos, [7] "Professional Care..." heading+text, [8]
// "MULI is Growing" location list, [9] "Have a space?" heading+text, [10] a
// trailing plain note. `heading`/`subtext` fields on blocks 2, 7, 8, 9 were
// split out of their previously-combined `content` strings specifically for
// this renderer (see project memory) — block 0's content has no heading.
export default function MuliContent({ blocks = [], subtitle = "" }) {
  const intro = blocks[0];
  const storefront = blocks[1];
  const careHeading = blocks[2];
  const carouselBlocks = blocks.slice(3, 7).filter((b) => b?.url);
  const closerHeading = blocks[7];
  const growing = blocks[8];
  const haveSpace = blocks[9];
  const industrialNote = blocks[10];

  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (carouselBlocks.length < 2) return;
    const timer = setInterval(() => {
      setSlide((s) => (s + 1) % carouselBlocks.length);
    }, AUTO_ROTATE_MS);
    return () => clearInterval(timer);
  }, [carouselBlocks.length]);

  const locations = (growing?.items || []).map((raw) => {
    const [first, second] = raw.split(" — ");
    const comingSoon = first?.trim().toLowerCase() === "coming soon";
    return comingSoon
      ? { name: second?.trim(), detail: null, comingSoon: true }
      : { name: first?.trim(), detail: second?.trim(), comingSoon: false };
  });

  const activeCaption = carouselBlocks[slide]?.caption || "";
  const [activeTitle, ...activeRest] = activeCaption.split(" — ");

  return (
    <section className="relative bg-white">
      {subtitle && (
        <div className="max-w-6xl mx-auto px-6 md:px-12 lg:px-20 -mt-2 pb-2">
          <p className="text-gray-500">{subtitle}</p>
        </div>
      )}

      {/* Intro: storefront photo + description, side by side */}
      <div className="max-w-6xl mx-auto px-6 md:px-12 lg:px-20 py-10 grid md:grid-cols-2 gap-10 items-center">
        {storefront?.url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={storefront.url}
            alt={storefront.caption || ""}
            className="w-full h-auto rounded-2xl object-cover"
          />
        )}
        {intro?.content && <p className="text-gray-700 leading-relaxed">{intro.content}</p>}
      </div>

      {/* "One Place. More Ways to Care." + captioned photo carousel */}
      <div className="max-w-5xl mx-auto px-6 md:px-12 lg:px-20 py-10 text-center">
        {careHeading?.heading && (
          <h2 className="text-2xl md:text-3xl font-bold text-brand-navy mb-2">{careHeading.heading}</h2>
        )}
        {careHeading?.content && <p className="text-gray-600 mb-8">{careHeading.content}</p>}

        {carouselBlocks.length > 0 && (
          <div className="relative rounded-2xl overflow-hidden h-72 md:h-96 text-left">
            {carouselBlocks.map((b, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={b.url}
                alt={b.caption || ""}
                className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
                style={{ opacity: i === slide ? 1 : 0 }}
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6 md:p-8 max-w-md">
              <h3 className="text-xl md:text-2xl font-bold text-white drop-shadow-md mb-1">
                {activeTitle}
              </h3>
              {activeRest.length > 0 && (
                <p className="text-gray-100 text-sm drop-shadow-md">{activeRest.join(" — ")}</p>
              )}
            </div>
            {carouselBlocks.length > 1 && (
              <div className="absolute bottom-5 right-6 flex gap-2">
                {carouselBlocks.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Show photo ${i + 1}`}
                    onClick={() => setSlide(i)}
                    className={`w-2.5 h-2.5 rounded-full transition-colors ${
                      i === slide ? "bg-white" : "bg-white/40"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* "Professional Care, Closer to Home." */}
      {(closerHeading?.heading || closerHeading?.content) && (
        <div className="max-w-4xl mx-auto px-6 md:px-12 lg:px-20 py-10">
          {closerHeading.heading && (
            <h2 className="text-2xl md:text-3xl font-bold text-brand-navy mb-4">{closerHeading.heading}</h2>
          )}
          {closerHeading.content && (
            <p className="text-gray-700 leading-relaxed">{closerHeading.content}</p>
          )}
        </div>
      )}

      {/* "MULI is Growing." location cards */}
      {locations.length > 0 && (
        <div className="max-w-6xl mx-auto px-6 md:px-12 lg:px-20 py-10">
          {growing.heading && (
            <h2 className="text-2xl md:text-3xl font-bold text-brand-navy mb-2">{growing.heading}</h2>
          )}
          {growing.subtext && <p className="text-gray-600 mb-8">{growing.subtext}</p>}
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {locations.map((loc, i) => (
              <div
                key={i}
                className={`rounded-2xl border p-6 ${
                  loc.comingSoon ? "border-border-muted bg-surface-muted" : "border-brand-blue/20 bg-blue-50/40"
                }`}
              >
                <span
                  className={`inline-block text-xs font-bold uppercase tracking-wide px-3 py-1 rounded-full mb-3 ${
                    loc.comingSoon ? "bg-gray-200 text-gray-600" : "bg-brand-blue/10 text-brand-blue"
                  }`}
                >
                  {loc.comingSoon ? "Coming Soon" : "Open"}
                </span>
                <h3 className="font-bold text-gray-900 mb-1">{loc.name}</h3>
                {loc.detail && <p className="text-sm text-gray-600">{loc.detail}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* "Have a space?" CTA callout */}
      {(haveSpace?.heading || haveSpace?.content) && (
        <div className="max-w-5xl mx-auto px-6 md:px-12 lg:px-20 py-10">
          <div className="rounded-3xl bg-blue-50 p-8 md:p-12">
            <p className="text-xs font-semibold text-brand-blue uppercase tracking-wide mb-3">
              And we&apos;re looking for where MULI should open next
            </p>
            {haveSpace.heading && (
              <h2 className="text-2xl md:text-3xl font-bold text-brand-navy mb-4 max-w-xl">
                {haveSpace.heading}
              </h2>
            )}
            {haveSpace.content && (
              <p className="text-gray-700 leading-relaxed max-w-2xl mb-6">{haveSpace.content}</p>
            )}
            <h3 className="font-bold text-gray-900 uppercase text-sm tracking-wide mb-2">
              Bring MULI to Your Location
            </h3>
            <p className="text-gray-600 mb-6">
              Contact us for more information about bringing MULI to your community.
            </p>
            <Link
              href="#inquiry"
              className="inline-flex items-center gap-2 bg-brand-navy text-white text-sm font-semibold px-5 py-3 rounded-full hover:bg-black transition-colors"
            >
              Send Message <ArrowRight size={16} />
            </Link>
          </div>
          {industrialNote?.content && (
            <p className="text-sm text-gray-500 mt-6 text-center">{industrialNote.content}</p>
          )}
        </div>
      )}
    </section>
  );
}
