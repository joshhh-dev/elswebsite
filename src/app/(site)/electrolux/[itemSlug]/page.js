import { notFound } from "next/navigation";
import { adminDb } from "@/lib/firebaseAdmin";
import ProductInquiryForm from "@/app/components/ProductInquiryForm";
import ElectroluxItemContent from "@/app/components/ElectroluxItemContent";

// Individual spec-sheet page for a single Electrolux model (e.g.
// /electrolux/ws6-20) — a simpler, more technical template than Laundry
// Essentials' lifestyle-hero item pages: photo + name/subtitle/description +
// two CTAs, then a plain "Specifications"/"Dimensions" spec table, then the
// standard inquiry form. Per the Figma reference the user shared, matching
// Electrolux's own model-page layout. Opted into via ProductItemsGrid's
// `detailBasePath` prop, same mechanism Laundry Essentials uses.
//
// Item detail content (slug/subtitle/specs/dimensions) lives as optional
// fields directly on the parent `electrolux` doc's `items` array entries,
// matched by `item.slug` — no separate Firestore collection needed.
export const revalidate = 0;

async function getItem(itemSlug) {
  const snapshot = await adminDb
    .collection("products")
    .where("slug", "==", "electrolux")
    .where("status", "==", "published")
    .limit(1)
    .get();
  if (snapshot.empty) return null;
  const product = snapshot.docs[0].data();
  const items = product.items || [];
  const item = items.find((i) => i.slug === itemSlug);
  if (!item) return null;
  return { item };
}

export async function generateMetadata({ params }) {
  const { itemSlug } = await params;
  const data = await getItem(itemSlug);
  if (!data) return {};
  return {
    title: `${data.item.name} | ELS Philippines Inc.`,
    description: data.item.subtitle || data.item.description || undefined,
  };
}

export default async function ElectroluxItemPage({ params }) {
  const { itemSlug } = await params;
  const data = await getItem(itemSlug);
  if (!data) notFound();
  const { item } = data;

  return (
    <main className="relative flex flex-col overflow-hidden bg-white">
      <ElectroluxItemContent item={item} />

      <div id="inquiry">
        <ProductInquiryForm product={item.name} />
      </div>
    </main>
  );
}
