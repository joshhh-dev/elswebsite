"use client";

import { motion } from "framer-motion";
import {
  KeyFeaturesBlock,
  AdvantagesBlock,
  BenefitsBlock,
  RelatedProductsBlock,
  SplitFeatureBlock,
  DualTextBlock,
  PlanCardsBlock,
  ComparisonTableBlock,
  SpecGridBlock,
  DisplayPickerBlock,
  CalloutBlock,
} from "@/app/components/ProductBlocks";

// Shared renderer for the block-array content model used by both the
// "posts" (Announcements) and "products" Firestore collections — authored
// in the RBPN Dealer Portal's admin, rendered here as plain server-rendered
// JSX (no HTML/markdown parsing, so this stays safe with no sanitization
// layer needed). The 4 newer block types (keyFeatures/advantages/benefits/
// relatedProducts) are product-only in practice — posts' block editor never
// creates them — but handling them here too costs nothing and keeps one
// renderer in sync with one editor.
//
// "use client" + the whileInView wrapper below is Phase 2 of the planned
// animations/transitions pass (Phase 1 was route-level page transitions,
// see (site)/template.js): this is the shared renderer behind nearly every
// product/hub page's body, so one scroll-reveal treatment here covers all of
// them at once, matching the fade-up pattern already used on the homepage,
// Contact, and About pages. The per-block index drives a capped stagger
// delay — capped so content-heavy pages with many blocks don't end up with
// an absurdly long wait before the last block reveals.
export default function ContentBlock({ block, index, relatedProducts, isSolutionsHub, splitHeading }) {
  let content = null;

  if (block.type === "keyFeatures") {
    content = <KeyFeaturesBlock block={block} />;
  } else if (block.type === "advantages") {
    content = <AdvantagesBlock block={block} />;
  } else if (block.type === "benefits") {
    content = <BenefitsBlock block={block} />;
  } else if (block.type === "splitFeature") {
    content = <SplitFeatureBlock block={block} />;
  } else if (block.type === "dualText") {
    content = <DualTextBlock block={block} />;
  } else if (block.type === "planCards") {
    content = <PlanCardsBlock block={block} />;
  } else if (block.type === "comparisonTable") {
    content = <ComparisonTableBlock block={block} />;
  } else if (block.type === "specGrid") {
    content = <SpecGridBlock block={block} />;
  } else if (block.type === "displayPicker") {
    content = <DisplayPickerBlock block={block} />;
  } else if (block.type === "relatedProducts") {
    content = (
      <RelatedProductsBlock relatedProducts={relatedProducts} isSolutionsHub={isSolutionsHub} />
    );
  } else if (block.type === "text") {
    // `splitHeading` puts the heading in its own narrower left column next
    // to the paragraph instead of stacking it on top — used for the first
    // text block on /prols and /prols-products, matching a Figma reference
    // the user shared, where only the intro block gets this treatment.
    content =
      splitHeading && block.heading ? (
        <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-4 md:gap-10">
          <h3 className="text-xl md:text-2xl font-bold text-gray-900">{block.heading}</h3>
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{block.content}</p>
        </div>
      ) : (
        <div>
          {block.heading && (
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3">{block.heading}</h3>
          )}
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{block.content}</p>
        </div>
      );
  } else if (block.type === "callout") {
    content = <CalloutBlock block={block} />;
  } else if (block.type === "list") {
    content = (
      <div>
        {block.heading && (
          <h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-4">{block.heading}</h3>
        )}
        <ul className="list-disc list-inside text-gray-700 text-lg space-y-2">
          {(block.items || []).map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </div>
    );
  } else if (block.type === "image" && block.url) {
    content = (
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={block.url} alt={block.caption || ""} className="w-full h-auto rounded-xl" />
        {block.caption && (
          <figcaption className="text-sm text-gray-500 mt-2 text-center">
            {block.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (!content) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay: Math.min(index * 0.08, 0.32) }}
    >
      {content}
    </motion.div>
  );
}
