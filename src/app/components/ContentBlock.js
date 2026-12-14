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
export default function ContentBlock({ block, index, relatedProducts, isSolutionsHub, splitHeading }) {
  if (block.type === "keyFeatures") {
    return <KeyFeaturesBlock key={index} block={block} />;
  }

  if (block.type === "advantages") {
    return <AdvantagesBlock key={index} block={block} />;
  }

  if (block.type === "benefits") {
    return <BenefitsBlock key={index} block={block} />;
  }

  if (block.type === "splitFeature") {
    return <SplitFeatureBlock key={index} block={block} />;
  }

  if (block.type === "dualText") {
    return <DualTextBlock key={index} block={block} />;
  }

  if (block.type === "planCards") {
    return <PlanCardsBlock key={index} block={block} />;
  }

  if (block.type === "comparisonTable") {
    return <ComparisonTableBlock key={index} block={block} />;
  }

  if (block.type === "specGrid") {
    return <SpecGridBlock key={index} block={block} />;
  }

  if (block.type === "displayPicker") {
    return <DisplayPickerBlock key={index} block={block} />;
  }

  if (block.type === "relatedProducts") {
    return (
      <RelatedProductsBlock
        key={index}
        relatedProducts={relatedProducts}
        isSolutionsHub={isSolutionsHub}
      />
    );
  }

  if (block.type === "text") {
    // `splitHeading` puts the heading in its own narrower left column next
    // to the paragraph instead of stacking it on top — used for the first
    // text block on /prols and /prols-products, matching a Figma reference
    // the user shared, where only the intro block gets this treatment.
    if (splitHeading && block.heading) {
      return (
        <div key={index} className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-4 md:gap-10">
          <h3 className="text-xl md:text-2xl font-bold text-gray-900">{block.heading}</h3>
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{block.content}</p>
        </div>
      );
    }

    return (
      <div key={index}>
        {block.heading && (
          <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3">{block.heading}</h3>
        )}
        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{block.content}</p>
      </div>
    );
  }

  if (block.type === "callout") {
    return <CalloutBlock key={index} block={block} />;
  }

  if (block.type === "list") {
    return (
      <div key={index}>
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
  }

  if (block.type === "image" && block.url) {
    return (
      <figure key={index}>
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

  return null;
}
