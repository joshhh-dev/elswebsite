import Link from "next/link";
import {
  Check,
  Wrench,
  ClipboardCheck,
  ShieldCheck,
  ArrowRight,
  Smartphone,
  Users,
  Target,
  TrendingUp,
  UserCheck,
  Calendar,
  Headphones,
  Sprout,
  Shrink,
  Move,
  Plug,
  Grid3x3,
  Cpu,
  CircuitBoard,
  Activity,
  Monitor,
  Sun,
  Droplet,
  Weight,
  Home,
  CloudRain,
} from "lucide-react";

// Small opt-in preset so a `benefits` block's items can each carry an
// `icon` key (e.g. "equipment") and get a circular badge above the title —
// existing benefits blocks with no `icon` field render exactly as before.
const BENEFIT_ICONS = {
  equipment: Wrench,
  process: ClipboardCheck,
  care: ShieldCheck,
  streamlined: ClipboardCheck,
  monitoring: Smartphone,
  coordination: Users,
  accuracy: Target,
  efficiency: TrendingUp,
  customers: UserCheck,
  online: Calendar,
  secure: ShieldCheck,
  support: Headphones,
  growth: Sprout,
  foldable: Shrink,
  movable: Move,
  plugPlay: Plug,
};

// Icon preset for `specGrid` blocks' items (InteLEDisplay's Indoor/Outdoor
// spec rows) — a separate map from BENEFIT_ICONS since these are a visually
// distinct block type, not a benefits-icon-grid variant.
const SPEC_ICONS = {
  display: Grid3x3,
  copperWire: Cpu,
  smd: CircuitBoard,
  scan: Activity,
  resolution: Monitor,
  brightness: Sun,
  protection: Droplet,
  weight: Weight,
  maintenance: Wrench,
  controller: Cpu,
};

// Icon preset for `displayPicker` blocks' items (Indoor/Outdoor model-picker
// cards).
const PICKER_ICONS = {
  home: Home,
  cloudRain: CloudRain,
};

// Shared renderers for the 4 new product-page block types added for the
// Figma redesign (project_figma_redesign_phases.md, Phase 1) — used by both
// ContentBlock.js (stacked template) and ProductSplitLayout.js (split
// template) so a product looks the same regardless of which template an
// admin picks. Each always lays itself out in its own left-label/
// right-content grid, independent of the outer template.

function BlockLabelHeadline({ label, headline }) {
  return (
    <div>
      {label && (
        <p className="text-brand-blue text-sm font-semibold tracking-wide uppercase mb-2">{label}</p>
      )}
      {headline && <h3 className="text-2xl md:text-3xl font-bold text-gray-900">{headline}</h3>}
    </div>
  );
}

export function KeyFeaturesBlock({ block }) {
  const items = block.items || [];
  const columns = block.columns === 3 ? 3 : 2;
  const cols = Array.from({ length: columns }, () => []);
  items.forEach((item, i) => cols[i % columns].push(item));

  return (
    <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-8 items-start">
      <BlockLabelHeadline label={block.label} headline={block.headline} />
      <div
        className={
          columns === 3
            ? "grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-2"
            : "grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2"
        }
      >
        {cols.map((col, ci) => (
          <ul key={ci} className="space-y-2 text-gray-700">
            {col.map((item, ii) => (
              <li key={ii} className="flex gap-2">
                <span aria-hidden="true">·</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function AdvantagesBlock({ block }) {
  const items = block.items || [];
  return (
    <div className="bg-blue-50 rounded-2xl p-8 md:p-10 grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-8 items-start">
      <BlockLabelHeadline label={block.label} headline={block.headline} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
        {items.map((item, i) => (
          <div key={i} className="flex items-start gap-3">
            <span className="shrink-0 w-6 h-6 rounded-full bg-brand-blue text-white flex items-center justify-center">
              <Check size={14} />
            </span>
            <span className="text-gray-700">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BenefitsBlock({ block }) {
  const items = block.items || [];
  const hasIcons = items.some((item) => item.iconUrl || BENEFIT_ICONS[item.icon]);

  if (hasIcons) {
    return (
      <div>
        <BlockLabelHeadline label={block.label} headline={block.headline} />
        {block.description && <p className="text-gray-700 mt-2 max-w-2xl">{block.description}</p>}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            items.length >= 8 ? "lg:grid-cols-5" : "lg:grid-cols-3"
          } gap-8 mt-8 text-center`}
        >
          {items.map((item, i) => {
            // A real brand-icon image (iconUrl) takes priority over the
            // lucide preset fallback — used when the admin/content has its
            // own designed icon set (e.g. Clean Again's), not just a generic
            // stand-in.
            const Icon = !item.iconUrl && BENEFIT_ICONS[item.icon];
            return (
              <div key={i} className="flex flex-col items-center">
                {item.iconUrl ? (
                  <span className="shrink-0 w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mb-3 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.iconUrl} alt="" className="w-9 h-9 object-contain" />
                  </span>
                ) : (
                  Icon && (
                    <span className="shrink-0 w-14 h-14 rounded-full bg-blue-50 text-brand-blue flex items-center justify-center mb-3">
                      <Icon size={24} />
                    </span>
                  )
                )}
                <p className="font-bold text-gray-900 text-sm">{item.title}</p>
                <p className="text-gray-600 text-sm mt-1">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div>
      <BlockLabelHeadline label={block.label} headline={block.headline} />
      <div className="space-y-5 mt-6">
        {items.map((item, i) => (
          <div key={i}>
            <p className="font-bold text-gray-900 uppercase text-sm tracking-wide">{item.title}</p>
            <p className="text-gray-700 mt-1">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Dark pricing-tier cards (e.g. LaundryshAPP's BASIC/PRO) — matches the
// Figma reference's 2 side-by-side dark cards with an accent-colored
// subtitle/CTA pill per tier. Each item's `accent` ("blue" | "lime") picks
// the pill/underline color; `ctaHref` defaults to "#inquiry" (the generic
// ProductInquiryForm anchor) so a tier's CTA just scrolls down to the same
// form every other product page already has, no per-tier page needed.
const PLAN_ACCENTS = {
  blue: { text: "text-sky-400", pill: "bg-sky-500 text-white" },
  lime: { text: "text-lime-400", pill: "bg-lime-400 text-gray-900" },
};

export function PlanCardsBlock({ block }) {
  const items = block.items || [];
  return (
    <div>
      <BlockLabelHeadline label={block.label} headline={block.headline} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8 max-w-3xl">
        {items.map((item, i) => {
          const accent = PLAN_ACCENTS[item.accent] || PLAN_ACCENTS.blue;
          return (
            <div key={i} className="bg-gray-900 rounded-2xl p-6 flex flex-col gap-3">
              <h4 className="text-white text-xl font-bold">{item.title}</h4>
              {item.subtitle && (
                <p className={`text-xs font-semibold uppercase tracking-wide ${accent.text} pb-3 border-b border-white/10`}>
                  {item.subtitle}
                </p>
              )}
              <p className="text-gray-300 text-sm flex-1">{item.description}</p>
              {item.ctaLabel && (
                <Link
                  href={item.ctaHref || "#inquiry"}
                  className={`inline-block w-fit px-4 py-2 rounded-full text-sm font-semibold ${accent.pill}`}
                >
                  {item.ctaLabel}
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// BASIC-vs-PRO feature matrix (e.g. LaundryshAPP's "What you get" table,
// taken from the user's printed feature-comparison sheet) — a teal header
// row per tier column, a checkmark for included features and an em-dash for
// features not in that tier.
export function ComparisonTableBlock({ block }) {
  const columns = block.columns || [];
  const rows = block.rows || [];
  return (
    <div>
      <BlockLabelHeadline label={block.label} headline={block.headline} />
      {block.intro && (
        <p className="text-gray-700 mt-3 max-w-3xl whitespace-pre-wrap">{block.intro}</p>
      )}
      {/* table-fixed + narrow fixed-width tier columns (instead of
          min-w-[…]+overflow-x-auto) so BASIC/PRO stay on-screen at mobile
          widths — a horizontally-scrolling table would hide the very
          columns this block exists to compare. */}
      <div className="mt-8 rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full table-fixed text-left border-collapse">
          <thead>
            <tr className="bg-brand-teal text-white">
              <th className="py-3 pl-3 pr-2 sm:px-4 font-semibold text-sm sm:text-base">Feature</th>
              {columns.map((col, i) => (
                <th
                  key={i}
                  className="py-3 px-1 sm:px-4 font-semibold text-center text-sm sm:text-base w-14 sm:w-24"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className={i % 2 === 1 ? "bg-blue-50/60" : "bg-white"}>
                <td className="py-3 pl-3 pr-2 sm:px-4 text-gray-700 text-sm sm:text-base border-t border-gray-100">
                  {row.feature}
                </td>
                {(row.values || []).map((v, ci) => (
                  <td key={ci} className="py-3 px-1 sm:px-4 text-center border-t border-gray-100">
                    {v ? (
                      <Check size={18} className="inline text-brand-teal" />
                    ) : (
                      <span className="text-gray-300" aria-hidden="true">
                        —
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {block.footnote && <p className="text-xs text-gray-500 mt-3">{block.footnote}</p>}
    </div>
  );
}

// A heading/body text panel (overlaid on a light card, matching the Figma
// reference's grey callout box) beside a "designed for" bullet list and a
// paragraph on the left, with a full-height photo on the right. Used for
// "feature callout" sections that need a photo instead of an icon grid —
// e.g. Clean Again's "Expand Your Services" section. `imagePosition: "left"`
// swaps the photo to the left column (e.g. InteLEDisplay's "One Display.
// Many Business Possibilities." section); `highlight` renders an optional
// icon callout box (e.g. "Built-in Novastar US20 Controller") below the
// list/paragraph.
export function SplitFeatureBlock({ block }) {
  const HighlightIcon =
    !block.highlight?.iconUrl && block.highlight?.icon && SPEC_ICONS[block.highlight.icon];
  const textCol = (
    <div className="flex flex-col gap-6">
      <div className="bg-gray-100 rounded-2xl p-6 md:p-8">
        {block.label && (
          <p className="text-brand-blue text-xs font-semibold uppercase tracking-wide w-fit pb-2 mb-3 border-b-2 border-brand-blue">
            {block.label}
          </p>
        )}
        <h3 className="text-xl md:text-2xl font-bold text-gray-900 whitespace-pre-line">
          {block.heading}
        </h3>
        {block.body && <p className="text-gray-600 mt-3">{block.body}</p>}
      </div>
      {block.listHeading && (
        <div>
          <h4 className="font-bold text-gray-900 mb-2">{block.listHeading}</h4>
          <ul className="list-disc list-inside text-gray-700 space-y-1">
            {(block.listItems || []).map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      {block.paragraph && <p className="text-gray-700 leading-relaxed">{block.paragraph}</p>}
      {block.highlight && (
        <div className="bg-blue-50 rounded-2xl p-5 flex gap-4 items-start">
          {block.highlight.iconUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={block.highlight.iconUrl} alt="" className="shrink-0 w-12 h-12" />
          ) : (
            HighlightIcon && (
              <span className="shrink-0 w-12 h-12 rounded-full bg-brand-navy text-white flex items-center justify-center">
                <HighlightIcon size={22} />
              </span>
            )
          )}
          <div>
            {block.highlight.title && (
              <p className="font-bold text-gray-900">{block.highlight.title}</p>
            )}
            {block.highlight.subtitle && (
              <p className="font-semibold text-gray-700">{block.highlight.subtitle}</p>
            )}
            {block.highlight.description && (
              <p className="text-gray-600 text-sm mt-1">{block.highlight.description}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
  const photoCol = block.image && (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={block.image}
      alt={block.imageCaption || ""}
      className="w-full h-full min-h-[320px] object-cover rounded-2xl"
    />
  );
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 items-stretch">
      {block.imagePosition === "left" ? (
        <>
          {photoCol}
          {textCol}
        </>
      ) : (
        <>
          {textCol}
          {photoCol}
        </>
      )}
    </div>
  );
}

// Two text columns side by side (an intro + a contrasting "reframe" callout)
// — each with its own colored italic heading, matching the Figma reference's
// "Specialty Cleaning..." / "More Than Just Laundry" intro layout. Opt-in,
// only used where a product's content actually has this shape.
export function DualTextBlock({ block }) {
  const Column = ({ col }) =>
    col ? (
      <div>
        {col.heading && (
          <h3 className={`text-xl md:text-2xl font-bold italic ${col.accent || "text-brand-blue"}`}>
            {col.heading}
          </h3>
        )}
        {col.subheading && <p className="font-semibold text-gray-700 mt-2">{col.subheading}</p>}
        {col.body && <p className="text-gray-600 mt-2 leading-relaxed">{col.body}</p>}
      </div>
    ) : null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16">
      <Column col={block.left} />
      <Column col={block.right} />
    </div>
  );
}

// relatedProducts has no admin-entered data — it's a position marker. The
// actual sibling products (same category, published, excluding itself) are
// looked up by the page server-side (see [slug]/page.js) and passed in here.
//
// isSolutionsHub (true only for the 6 "Solutions" hub pages — see
// solutionsSequence.js) swaps the card to a full-bleed photo with the name/
// tagline overlaid, instead of the default small inset photo on a white/gray
// card — requested so the actual product photo is what's visible, not a
// photo-in-a-white-box. Every other product page keeps the original card.
export function RelatedProductsBlock({ relatedProducts = [], isSolutionsHub = false }) {
  if (relatedProducts.length === 0) return null;

  if (isSolutionsHub) {
    return (
      <div>
        <p className="text-brand-blue text-sm font-semibold tracking-wide uppercase mb-6">
          Related Products
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {relatedProducts.map((p) => (
            <Link
              key={p.id}
              href={`/${p.slug}`}
              className="group relative block rounded-xl overflow-hidden h-40 md:h-48"
            >
              {p.heroImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.heroImage}
                  alt={p.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 bg-gray-200" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute bottom-0 left-0 p-3 md:p-4">
                <p className="font-semibold text-white text-sm md:text-base">{p.name}</p>
                {p.tagline && (
                  <p className="text-xs text-gray-200 mt-0.5 line-clamp-2">{p.tagline}</p>
                )}
                <span className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-white bg-white/15 group-hover:bg-white/25 transition-colors rounded-full px-3 py-1">
                  Learn More <ArrowRight size={12} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="text-brand-blue text-sm font-semibold tracking-wide uppercase mb-6">
        Related Products
      </p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {relatedProducts.map((p) => (
          <Link
            key={p.id}
            href={`/${p.slug}`}
            className="block bg-gray-50 rounded-xl p-4 hover:shadow-md transition"
          >
            {p.heroImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.heroImage} alt={p.name} className="w-full h-28 object-cover rounded-lg mb-3" />
            )}
            <p className="font-semibold text-gray-900">{p.name}</p>
            {p.tagline && <p className="text-xs text-gray-500 mt-1">{p.tagline}</p>}
          </Link>
        ))}
      </div>
    </div>
  );
}

// A centered eyebrow/headline/description intro followed by a row of small
// spec cards (icon + label, optionally + a bold value + a short description)
// — e.g. InteLEDisplay Indoor/Outdoor's "WHY CHOOSE..." spec rows. Each
// item's `icon` key is optional (falls back to no icon).
export function SpecGridBlock({ block }) {
  const items = block.items || [];
  return (
    <div>
      <div className="text-center max-w-2xl mx-auto">
        {block.eyebrow && (
          <p className="text-brand-blue text-sm font-semibold tracking-wide uppercase mb-2">
            {block.eyebrow}
          </p>
        )}
        {block.headline && (
          <h3 className="text-2xl md:text-3xl font-bold text-gray-900">{block.headline}</h3>
        )}
        {block.description && <p className="text-gray-600 mt-3">{block.description}</p>}
      </div>
      <div
        className={`grid grid-cols-2 sm:grid-cols-3 ${
          items.length >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"
        } gap-4 mt-8`}
      >
        {items.map((item, i) => {
          const Icon = !item.iconUrl && SPEC_ICONS[item.icon];
          return (
            <div
              key={i}
              className="border border-gray-200 rounded-xl p-4 text-center flex flex-col items-center"
            >
              {item.iconUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.iconUrl} alt="" className="w-11 h-11 mb-3" />
              ) : (
                Icon && (
                  <span className="shrink-0 w-11 h-11 rounded-full bg-brand-navy text-white flex items-center justify-center mb-3">
                    <Icon size={20} />
                  </span>
                )
              )}
              {item.label && (
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  {item.label}
                </p>
              )}
              {item.value && <p className="text-base font-bold text-gray-900 mt-1">{item.value}</p>}
              {item.description && (
                <p className="text-xs text-gray-500 mt-1">{item.description}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// A centered headline followed by a photo flanked by (or, on mobile, stacked
// with) a dark pricing-style card per model — e.g. InteLEDisplay's "Choose
// the Display for Your Space" Indoor/Outdoor picker. Each item links to its
// own dedicated product page.
export function DisplayPickerBlock({ block }) {
  const items = block.items || [];
  return (
    <div>
      {block.headline && (
        <h3 className="text-2xl md:text-3xl font-bold text-gray-900 text-center mb-8">
          {block.headline}
        </h3>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        {items[0] && <DisplayPickerCard item={items[0]} />}
        {block.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={block.image}
            alt=""
            className="w-full h-64 md:h-full md:min-h-[360px] object-cover rounded-2xl order-first md:order-none"
          />
        )}
        {items[1] && <DisplayPickerCard item={items[1]} />}
      </div>
    </div>
  );
}

function DisplayPickerCard({ item }) {
  const Icon = PICKER_ICONS[item.icon];
  return (
    <div className="bg-gray-900 rounded-2xl p-6 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        {Icon && (
          <span className="shrink-0 w-12 h-12 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center">
            <Icon size={22} />
          </span>
        )}
        <div>
          {item.label && <p className="text-sky-400 font-semibold">{item.label}</p>}
          {item.price && <p className="text-white text-2xl font-bold">{item.price}</p>}
        </div>
      </div>
      {item.features?.length > 0 && (
        <ul className="space-y-2">
          {item.features.map((f, i) => (
            <li key={i} className="flex items-start gap-2 text-gray-300 text-sm">
              <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5" aria-hidden="true" />
              {f}
            </li>
          ))}
        </ul>
      )}
      {item.href && (
        <Link
          href={item.href}
          className="inline-flex items-center gap-2 w-fit mt-auto px-4 py-2 rounded-full bg-white text-gray-900 text-sm font-semibold"
        >
          More Info <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}

// Content callout panel — the original centered single-paragraph box (no
// `heading`, used by /prols and /prols-products) plus an opt-in left-aligned
// variant for a heading + multi-paragraph body (split on blank lines) and an
// optional CTA pill button, e.g. InteLEDisplay's "Built to Be Seen..." info
// box and its Indoor/Outdoor cross-link banners. `tone: "gray"` swaps the
// default light-blue background for a light-gray one.
export function CalloutBlock({ block }) {
  const isLeft = Boolean(block.heading);
  const bg = block.tone === "gray" ? "bg-gray-100" : "bg-blue-50";
  const paragraphs = (block.content || "").split("\n\n").filter(Boolean);
  return (
    <div className={`${bg} rounded-2xl p-8 md:p-10 ${isLeft ? "" : "text-center"}`}>
      {block.heading && (
        <h3
          className={`text-xl md:text-2xl font-bold mb-3 whitespace-pre-line ${
            block.tone === "gray" ? "text-brand-blue" : "text-gray-900"
          }`}
        >
          {block.heading}
        </h3>
      )}
      {paragraphs.map((para, i) => (
        <p key={i} className="text-gray-700 leading-relaxed mt-3 first:mt-0 whitespace-pre-wrap">
          {para}
        </p>
      ))}
      {block.ctaLabel && (
        <Link
          href={block.ctaHref || "#inquiry"}
          className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-full bg-brand-blue text-white font-semibold text-sm hover:bg-brand-blue-dark transition-colors"
        >
          {block.ctaLabel} <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
