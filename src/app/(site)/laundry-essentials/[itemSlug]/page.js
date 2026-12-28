import { notFound } from "next/navigation";
import { adminDb } from "@/lib/firebaseAdmin";
import ProductInquiryForm from "@/app/components/ProductInquiryForm";
import LaundryEssentialsItemContent from "@/app/components/LaundryEssentialsItemContent";

// Individual product detail page for a single Laundry Essentials item (e.g.
// /laundry-essentials/new-jolly-bf291) — richer than the generic ProductItemsGrid
// modal: a hero band, Key Features / Advantages / Benefits sections, Related
// Products, then the standard inquiry form. Per the Figma reference, this
// template is scoped to Laundry Essentials items only for now (opted into via
// ProductItemsGrid's `detailBasePath` prop) — every other product page's
// items keep the existing click-to-modal behavior.
//
// Item detail content (eyebrow/subtitle/intro/keyFeatures/advantages/benefits)
// lives as optional fields directly on the parent `laundry-essentials` doc's
// `items` array entries, matched by `item.slug` — no separate Firestore
// collection needed, since these are never queried independently of their
// parent product.
export const revalidate = 0;

async function getItem(itemSlug) {
  const snapshot = await adminDb
    .collection("products")
    .where("slug", "==", "laundry-essentials")
    .where("status", "==", "published")
    .limit(1)
    .get();
  if (snapshot.empty) return null;
  const product = snapshot.docs[0].data();
  const items = product.items || [];
  const item = items.find((i) => i.slug === itemSlug);
  if (!item) return null;
  return { item, siblings: items.filter((i) => i.slug && i.slug !== itemSlug) };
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

export default async function LaundryEssentialItemPage({ params }) {
  const { itemSlug } = await params;
  const data = await getItem(itemSlug);
  if (!data) notFound();
  const { item, siblings } = data;

  return (
    <main className="relative flex flex-col overflow-hidden bg-white">
      <LaundryEssentialsItemContent item={item} siblings={siblings} />

      <div id="inquiry">
        <ProductInquiryForm product={item.name} />
      </div>
    </main>
  );
}
