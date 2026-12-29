import Link from "next/link";
import { notFound } from "next/navigation";
import { adminDb } from "@/lib/firebaseAdmin";
import ContentBlock from "@/app/components/ContentBlock";
import ProductSplitLayout from "@/app/components/ProductSplitLayout";
import ProductItemsGrid from "@/app/components/ProductItemsGrid";
import ProlsProductsSection from "@/app/components/ProlsProductsSection";
import ProductInquiryForm from "@/app/components/ProductInquiryForm";
import SolutionsHero from "@/app/components/SolutionsHero";
import MuliContent from "@/app/components/MuliContent";
import ProductPhotoHero from "@/app/components/ProductPhotoHero";
import { SOLUTIONS_SEQUENCE, CLEANING_SOLUTIONS_SLUGS } from "@/lib/solutionsSequence";

// Dynamic product page — renders any product the admin has published from
// the RBPN Dealer Portal's "Products" section. Replaces the old per-product
// hardcoded pages (previously src/app/lg, scarpavapor, prols, lac, lms).
// Next.js matches existing static routes (/rbpn, /announcements,
// /quick-links/*, etc.) before falling through to this [slug] route, so
// nothing else on the site is shadowed by it.
export const revalidate = 0; // always fetch fresh — this is admin-controlled content

// Extracted from the brand logo SVG the user supplied (Downloads/Thumbnails/
// Pro_logo.svg) — used as /prols-products' standalone hero image, and as the
// photo on /prols' single "Professional Laundry Solutions" card pointing to
// it (see below).
const PROLS_LOGO_URL =
  "https://firebasestorage.googleapis.com/v0/b/els-philippines-inc.firebasestorage.app/o/products%2F5ff687f1-00e5-4fef-9477-15adb18d2a60.jpg?alt=media";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const snapshot = await adminDb
      .collection("products")
      .where("slug", "==", slug)
      .where("status", "==", "published")
      .limit(1)
      .get();
    if (snapshot.empty) return {};
    const product = snapshot.docs[0].data();
    return {
      title: `${product.name} | ELS Philippines Inc.`,
      description: product.tagline || undefined,
    };
  } catch {
    return {};
  }
}

export default async function ProductPage({ params }) {
  const { slug } = await params;

  let product = null;
  try {
    const snapshot = await adminDb
      .collection("products")
      .where("slug", "==", slug)
      .where("status", "==", "published")
      .limit(1)
      .get();
    if (!snapshot.empty) {
      product = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
    }
  } catch (err) {
    console.error("Failed to load product:", err);
  }

  if (!product) notFound();

  // Products whose hero photo is itself a standalone branded banner (logo +
  // title text already baked into the image, e.g. by a designer) get the
  // same no-overlay, full-stretch treatment as /prols-products — an
  // overlaid name/tagline would just duplicate text the image already has.
  // clean-again's hero is the Clean Again sub-brand's own "cA" logo lockup
  // banner (extracted from the Figma source, same technique as the other
  // two), not a generic product photo + overlay. lms's hero is the
  // LaundryshAPP banner supplied by the user (Downloads/system-solutions) —
  // same diagonal-cut, wordmark-baked-in banner style as the others.
  // inteledisplay's hero is the InteLEDisplay™ wordmark banner, extracted
  // (and precisely pixel-cropped) from the user's high-res Figma export
  // (Downloads/Website/InteLEDisplay.png). electrolux's hero is the real
  // Electrolux product-lineup banner (brand logo already baked into the
  // photo) from the user's Figma export (Downloads/electrolux) — the name/
  // tagline overlay this page used to render was a plain text placeholder,
  // not the real brand logo, so it's dropped in favor of the real banner;
  // the tagline now appears as a heading in the body section below instead.
  // muli's hero is the "MYURBAN LAUNDRY" wordmark banner from the user's
  // Figma export (Downloads/MULI) — same baked-in-logo treatment, and the
  // tagline/subtitle already appear in the body section below (MuliContent).
  // Unlike the others above, it passes its real image aspect ratio (see the
  // SolutionsHero call below) instead of using the generic height clamp —
  // the user asked for the whole photo to stay visible (ceiling lines, full
  // machines, floor) with nothing cropped, while still spanning edge to edge
  // like the Canva reference (no letterbox bars either).
  const isStandaloneBannerHero = [
    "prols-products",
    "laundry-essentials",
    "clean-again",
    "lms",
    "inteledisplay",
    "electrolux",
    "muli",
  ].includes(product.slug);

  // The Indoor/Outdoor InteLEDisplay model pages (linked from the hub's
  // "Choose the Display for Your Space" picker) get the same wide, full-
  // bleed hero treatment as the 6 Solutions hubs, but keep the name/tagline
  // text overlay (unlike isStandaloneBannerHero above) since their hero
  // photos are clean lifestyle crops with no text baked in — the designer's
  // own baked-in hero copy had a typo ("nay weather") so it's reproduced
  // here as real, correctable text instead.
  const isWideTextHero = ["inteledisplay-indoor", "inteledisplay-outdoor"].includes(product.slug);

  // The 6 "Solutions" hub pages get a full-bleed hero + full-bleed related-
  // product cards (no white padding); every other product page is unchanged.
  // The Clean Again family (hub + its 4 machine pages) also gets the
  // full-bleed related-product CARDS (not the full-bleed hero — those pages
  // keep their own constrained rounded-card hero/banner treatment).
  const isSolutionsHub =
    SOLUTIONS_SEQUENCE.includes(product.slug) || CLEANING_SOLUTIONS_SLUGS.includes(product.slug);

  // The 4 Cleaning Solutions machine pages (not the clean-again hub itself)
  // get a photo-beside-text hero matching the Figma reference's side-by-side
  // layout (product photo on one side, name/tagline/intro/"X Difference"
  // benefits on the other) instead of the generic full-bleed photo-banner
  // hero — see ProductPhotoHero.js.
  const isCleaningMachine =
    CLEANING_SOLUTIONS_SLUGS.includes(product.slug) && product.slug !== "clean-again";

  // Only fetched when actually needed. Two ways a relatedProducts block
  // picks its cards: an explicit curated `relatedSlugs` list (used by the
  // Solutions hub pages to show specific products in a specific order,
  // regardless of category), or — when that's absent — the original
  // behavior of auto-matching every other published sibling sharing this
  // product's category. Two equality filters need no composite index (see
  // firestore.rules' similar metadata/inquiryFilters comment).
  let relatedProducts = [];
  const relatedProductsBlock = (product.blocks || []).find((b) => b.type === "relatedProducts");
  if (relatedProductsBlock?.relatedSlugs?.length) {
    try {
      const snapshots = await Promise.all(
        relatedProductsBlock.relatedSlugs.map((slug) =>
          adminDb
            .collection("products")
            .where("slug", "==", slug)
            .where("status", "==", "published")
            .limit(1)
            .get()
        )
      );
      relatedProducts = snapshots
        .filter((s) => !s.empty)
        .map((s) => {
          const d = s.docs[0];
          const p = d.data();
          return {
            id: d.id,
            slug: p.slug,
            name: p.name,
            tagline: p.tagline,
            heroImage: p.heroImages?.[0],
          };
        });
    } catch (err) {
      console.error("Failed to load curated related products:", err);
    }
  } else if (relatedProductsBlock && product.category) {
    try {
      // Sorted/capped client-side rather than via orderBy("order") server-
      // side — two equality filters plus a sort on a third field needs a
      // composite index in Firestore, an extra manual Console step not
      // worth it for how small each category's product count is today.
      const siblingsSnapshot = await adminDb
        .collection("products")
        .where("category", "==", product.category)
        .where("status", "==", "published")
        .get();
      relatedProducts = siblingsSnapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((p) => p.id !== product.id)
        // clean-again is the Cleaning Solutions category's own hub/landing
        // page, not a sibling machine — its hero banner is a text-heavy
        // brand lockup that doesn't read well as a small related-product
        // thumbnail, and showing the hub alongside its own children is
        // redundant. Excluded here (on the 4 machine pages); the hub's own
        // page still shows all 4 machines via its own relatedProducts block.
        .filter((p) => p.slug !== "clean-again")
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .slice(0, 4)
        .map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          tagline: p.tagline,
          heroImage: p.heroImages?.[0],
        }));

      // Lagoon Advance Care (LAC) has no CMS product doc (same decision as
      // solutionsMenu.js's dropdown entry) — it's a hand-coded page, so it
      // can't be picked up by the category auto-match above. Added here
      // manually so it still shows up alongside LG/Electrolux.
      if (product.slug === "laundry-equipment") {
        relatedProducts.push({
          id: "lagoon-advance-care",
          slug: "quick-links/lagoonP",
          name: "Lagoon Advance Care (LAC)",
          tagline: "Eco-friendly wet-cleaning system approved by Woolmark.",
          heroImage: "/assets/lagoon.webp",
        });
      }
    } catch (err) {
      console.error("Failed to load related products:", err);
    }
  }

  // /prols-products' "Our Products" section: a featured NxDoZ callout plus a
  // category-card picker (one card per group below, excluding "Dosing
  // Systems" — that one's the featured callout instead) that filters a
  // searchable, paginated grid — see ProlsProductsSection. Drawn straight
  // from this same product's own `items`, no extra fetch needed.
  let prolsProductsData = null;
  if (product.slug === "prols-products") {
    const items = product.items || [];
    // One hand-picked group photo per category (not just the first item's
    // own photo) — supplied by the user for these two category cards.
    const categoryImages = {
      "Retail and Commercial Laundry Products":
        "https://firebasestorage.googleapis.com/v0/b/els-philippines-inc.firebasestorage.app/o/products%2Fbe6e8676-e1d8-45d9-b9f6-a6b6f0cbbaaf.jpg?alt=media",
      "Industrial Laundry Chemicals":
        "https://firebasestorage.googleapis.com/v0/b/els-philippines-inc.firebasestorage.app/o/products%2Fa6c7bad0-78de-4812-a2e2-8e2753c3da49.jpg?alt=media",
    };
    prolsProductsData = {
      dosingItem: items.find((i) => i.group === "Dosing Systems"),
      categories: Object.entries(categoryImages)
        .map(([name, image]) => ({ name, image, items: items.filter((i) => i.group === name) }))
        .filter((c) => c.items.length > 0),
      // Pulled out of the generic ContentBlock loop below so it renders
      // directly under the NxDoZ card instead of much earlier in the page.
      calloutBlock: (product.blocks || []).find((b) => b.type === "callout"),
    };
  }

  return (
    <main className="relative flex flex-col overflow-hidden">
      {/* ===== HERO SECTION ===== */}
      {/* A rounded, constrained-width image banner with the name/tagline
          overlaid bottom-left (per the Figma redesign's category-hub hero —
          see project_figma_redesign_phases.md, Phase 2), not the old
          full-bleed edge-to-edge dark hero. Wrapped in a solid white backdrop
          band to match the (now sitewide, solid) white header, so there's no
          visible color seam in the small gap above the hero image.
          SolutionsHero falls back to centered dark-on-white text when a
          product has no hero image yet; it also drives the cross-page
          Solutions carousel arrows for the 6 hub pages in
          SOLUTIONS_SEQUENCE. */}
      {isCleaningMachine ? (
        <ProductPhotoHero
          name={product.name}
          tagline={product.tagline}
          image={product.heroImages?.[0]}
          logoUrl={product.logoUrl}
          blocks={(product.blocks || []).filter((b) => b.type !== "relatedProducts")}
        />
      ) : (
        <div className="bg-white">
          {/* EMPOWER360 has no real hero photo yet (none supplied by the
              user) — a plain decorative placeholder per the Figma
              reference, which itself used a generic "image missing" glyph
              here. Swap for a real photo once one exists; this is not meant
              to be permanent. */}
          {product.slug === "empower360" && (
            <div className="max-w-6xl mx-auto px-6 pt-28 md:pt-36 flex justify-center">
              <div className="w-48 h-40 md:w-56 md:h-48 rounded-2xl bg-gray-100 flex items-center justify-center overflow-hidden">
                <svg viewBox="0 0 100 80" className="w-2/3 h-2/3" aria-hidden="true">
                  <circle cx="30" cy="22" r="10" fill="#fbbf24" stroke="#1f2937" strokeWidth="2" />
                  <path
                    d="M5 70 L38 35 L55 55 L70 38 L95 70 Z"
                    fill="#86efac"
                    stroke="#1f2937"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          )}
          <SolutionsHero
            images={product.slug === "prols-products" ? [PROLS_LOGO_URL] : product.heroImages || []}
            name={product.name}
            tagline={product.tagline}
            slug={product.slug}
            hideOverlay={isStandaloneBannerHero}
            fullBleed={isStandaloneBannerHero || isWideTextHero}
            objectPosition={
              product.slug === "laundry-essentials"
                ? "left center"
                : product.slug === "clean-again"
                  ? "right center"
                  : "center"
            }
            aspectRatio={product.slug === "muli" ? "1920 / 843" : undefined}
          />
        </div>
      )}

      {/* ===== CONTENT BLOCKS ===== */}
      {/* For the 4 Cleaning Solutions machine pages, everything except the
          relatedProducts block already rendered inside ProductPhotoHero above
          (alongside the photo) — only relatedProducts still needs its own
          full-width section here. */}
      {product.slug === "muli" ? (
        <MuliContent blocks={product.blocks || []} subtitle={product.subtitle || ""} />
      ) : product.template === "split" ? (
        <ProductSplitLayout
          blocks={product.blocks || []}
          relatedProducts={relatedProducts}
          isSolutionsHub={isSolutionsHub}
        />
      ) : (
        <section className="relative py-16 px-6 md:px-12 lg:px-20 bg-white">
          <div
            className={`mx-auto flex flex-col gap-8 ${
              ["prols", "prols-products"].includes(product.slug) ? "max-w-6xl" : "max-w-4xl"
            }`}
          >
            {(isCleaningMachine
              ? (product.blocks || []).filter((b) => b.type === "relatedProducts")
              : product.slug === "prols-products"
              ? (product.blocks || []).filter((b) => b.type !== "callout")
              : product.blocks || []
            ).map((block, i) => (
              <ContentBlock
                key={i}
                block={block}
                index={i}
                relatedProducts={relatedProducts}
                isSolutionsHub={isSolutionsHub}
                splitHeading={
                  ["prols", "prols-products", "inteledisplay"].includes(product.slug) && i === 0
                }
              />
            ))}
          </div>
        </section>
      )}

      {product.slug === "prols" ? (
        <section className="relative py-16 px-6 md:px-12 lg:px-20 bg-white">
          <div className="max-w-6xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-brand-navy mb-10">
              Explore Our Business Solutions
            </h2>
            <Link
              href="/prols-products"
              className="group block mx-auto max-w-xl bg-white rounded-2xl border border-border-muted shadow-sm overflow-hidden hover:shadow-lg transition-shadow"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PROLS_LOGO_URL}
                alt="Professional Laundry Solutions"
                className="w-full aspect-[16/9] object-contain transition-transform duration-500 group-hover:scale-105"
              />
              <p className="py-4 font-semibold text-gray-900">Professional Laundry Solutions</p>
            </Link>
          </div>
        </section>
      ) : prolsProductsData ? (
        <ProlsProductsSection
          dosingItem={prolsProductsData.dosingItem}
          categories={prolsProductsData.categories}
          calloutBlock={prolsProductsData.calloutBlock}
        />
      ) : (
        <ProductItemsGrid
          items={product.items}
          detailBasePath={
            product.slug === "laundry-essentials"
              ? "/laundry-essentials"
              : product.slug === "electrolux"
                ? "/electrolux"
                : undefined
          }
        />
      )}

      <ProductInquiryForm
        product={product.slug === "prols-products" ? "Professional Laundry Solutions" : product.name}
        items={product.items || []}
      />
    </main>
  );
}
