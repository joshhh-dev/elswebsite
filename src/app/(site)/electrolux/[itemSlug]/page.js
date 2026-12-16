import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { adminDb } from "@/lib/firebaseAdmin";
import ProductInquiryForm from "@/app/components/ProductInquiryForm";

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

  const groupLabel = item.group ? item.group.toLowerCase() : "products";

  return (
    <main className="relative flex flex-col overflow-hidden bg-white">
      {/* ===== HERO / SPEC HEADER ===== */}
      <section className="pt-28 md:pt-36 pb-10 px-6 md:px-12 lg:px-20">
        <div className="max-w-6xl mx-auto">
          <Link
            href="/electrolux"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-brand-navy transition-colors mb-6"
          >
            <ArrowLeft size={16} /> Back to Electrolux
          </Link>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            {item.image ? (
              <div className="bg-gray-50 rounded-2xl p-10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full max-h-80 object-contain"
                />
              </div>
            ) : (
              <div className="bg-gray-50 rounded-2xl p-10 h-80" />
            )}

            <div>
              <p className="text-xs font-semibold text-brand-blue tracking-wide mb-3">
                PROFESSIONAL LAUNDRY EQUIPMENT
              </p>
              <h1 className="text-3xl md:text-4xl font-bold text-brand-navy mb-2">{item.name}</h1>
              {item.subtitle && (
                <p className="text-lg md:text-xl text-gray-700 mb-4">{item.subtitle}</p>
              )}
              {item.description && (
                <p className="text-gray-600 leading-relaxed mb-8">{item.description}</p>
              )}
              <div className="flex flex-wrap gap-3">
                <Link
                  href="#inquiry"
                  className="inline-flex items-center gap-2 bg-brand-navy text-white text-sm font-semibold px-5 py-3 rounded-full hover:bg-black transition-colors"
                >
                  Inquire About the Product <ArrowRight size={16} />
                </Link>
                <Link
                  href="/electrolux"
                  className="inline-flex items-center gap-2 bg-blue-50 text-brand-blue text-sm font-semibold px-5 py-3 rounded-full hover:bg-blue-100 transition-colors"
                >
                  View all {groupLabel} <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SPECIFICATIONS / DIMENSIONS ===== */}
      {(item.specs?.length > 0 || item.dimensions) && (
        <section className="py-12 px-6 md:px-12 lg:px-20 bg-white">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10">
            {item.specs?.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-brand-navy mb-4">Specifications</h2>
                <p className="text-sm font-semibold text-gray-500 mb-2">Main specification</p>
                <dl>
                  {item.specs.map((spec, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between py-2.5 border-b border-border-muted text-sm"
                    >
                      <dt className="text-gray-600">{spec.label}</dt>
                      <dd className="font-semibold text-gray-900">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {item.dimensions && (
              <div>
                <h2 className="text-xl font-bold text-brand-navy mb-4">Dimensions</h2>
                <dl>
                  {[
                    ["Width", item.dimensions.width],
                    ["Depth", item.dimensions.depth],
                    ["Height", item.dimensions.height],
                  ]
                    .filter(([, value]) => value)
                    .map(([label, value]) => (
                      <div
                        key={label}
                        className="flex items-center justify-between py-2.5 border-b border-border-muted text-sm"
                      >
                        <dt className="text-gray-600">{label}</dt>
                        <dd className="font-semibold text-gray-900">{value}</dd>
                      </div>
                    ))}
                </dl>
              </div>
            )}
          </div>
        </section>
      )}

      <div id="inquiry">
        <ProductInquiryForm product={item.name} />
      </div>
    </main>
  );
}
