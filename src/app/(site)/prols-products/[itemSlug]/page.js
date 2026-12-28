import { notFound } from "next/navigation";
import { adminDb } from "@/lib/firebaseAdmin";
import ProductInquiryForm from "@/app/components/ProductInquiryForm";
import ProlsItemContent from "@/app/components/ProlsItemContent";

// Individual product detail page for a single ProLS item (e.g.
// /prols-products/liquid-detergent-concentrate-ultra-scent) — replaces the
// old click-to-modal lightbox in ProlsProductsSection with a real page, per
// the Figma reference the user shared: photo + category eyebrow/title/
// description + "Request a proposal" CTA, a Related Products carousel
// (same category, falling back to the same group), a ProLS-specific
// "Still Have Questions?" contact card, then the standard inquiry form.
//
// Item names follow an admin-authored "Category — Variant" convention (e.g.
// "Liquid Detergent — Concentrate Ultra Scent") — parsed here into the
// eyebrow label + headline; items without a " — " (e.g. "Industrial Liquid
// Detergent") just render their full name as the headline with no eyebrow.
export const revalidate = 0;

function parseItemName(name = "") {
  const parts = name.split(" — ");
  if (parts.length === 2) return { category: parts[0], title: parts[1] };
  return { category: null, title: name };
}

async function getItem(itemSlug) {
  const snapshot = await adminDb
    .collection("products")
    .where("slug", "==", "prols-products")
    .where("status", "==", "published")
    .limit(1)
    .get();
  if (snapshot.empty) return null;
  const product = snapshot.docs[0].data();
  const items = product.items || [];
  const item = items.find((i) => i.slug === itemSlug);
  if (!item) return null;

  const { category } = parseItemName(item.name);
  const sameGroup = items.filter((i) => i.slug && i.slug !== itemSlug && i.group === item.group);
  const sameCategory = category
    ? sameGroup.filter((i) => parseItemName(i.name).category === category)
    : [];
  const related = sameCategory.length > 0 ? sameCategory : sameGroup;

  return { item, related };
}

export async function generateMetadata({ params }) {
  const { itemSlug } = await params;
  const data = await getItem(itemSlug);
  if (!data) return {};
  const { title } = parseItemName(data.item.name);
  return {
    title: `${title} | ELS Philippines Inc.`,
    description: data.item.description || undefined,
  };
}

export default async function ProlsItemPage({ params }) {
  const { itemSlug } = await params;
  const data = await getItem(itemSlug);
  if (!data) notFound();
  const { item, related } = data;
  const { category, title } = parseItemName(item.name);

  return (
    <main className="relative flex flex-col overflow-hidden bg-white">
      <ProlsItemContent item={item} related={related} category={category} title={title} />

      <div id="inquiry">
        <ProductInquiryForm product={item.name} />
      </div>
    </main>
  );
}
