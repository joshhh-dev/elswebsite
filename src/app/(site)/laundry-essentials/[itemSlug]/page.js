import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ArrowLeft } from "lucide-react";
import { adminDb } from "@/lib/firebaseAdmin";
import ProductInquiryForm from "@/app/components/ProductInquiryForm";
import Button from "@/app/components/Button";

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
      {/* ===== HERO ===== */}
      {/* Soft brand-tinted gradient + decorative blurred blobs, in place of a
          flat gray fill — kept CSS-only (no lifestyle photo background)
          since the Canva reference screenshots aren't high-res enough to
          crop a clean, text-free photo for a full-bleed treatment. */}
      <section className="relative pt-28 md:pt-36 pb-10 md:pb-16 px-6 md:px-12 lg:px-20 overflow-hidden bg-gradient-to-br from-blue-50 via-white to-slate-50">
        <div className="pointer-events-none absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-brand-blue/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-[320px] h-[320px] rounded-full bg-brand-navy/5 blur-3xl" />
        <div className="max-w-6xl mx-auto relative">
          <Link
            href="/laundry-essentials"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-brand-navy transition-colors mb-6"
          >
            <ArrowLeft size={16} /> Back to Laundry Essentials
          </Link>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div>
              {item.eyebrow && (
                <p className="text-sm font-semibold text-brand-blue tracking-wide mb-3">
                  {item.eyebrow}
                </p>
              )}
              <h1 className="text-3xl md:text-5xl font-bold text-brand-navy mb-2">{item.name}</h1>
              {item.subtitle && (
                <p className="text-lg md:text-xl text-gray-600 mb-4">{item.subtitle}</p>
              )}
              <div className="w-16 h-1 bg-brand-blue rounded-full mb-6" />
              {/* Falls back to the short card description when a product
                  doesn't have its own richer intro paragraph yet. */}
              {(item.intro || item.description) && (
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap mb-8">
                  {item.intro || item.description}
                </p>
              )}
              <Button href="#inquiry" variant="primary" size="sm" rounded="full">
                Request a Quote
              </Button>
            </div>

            {item.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.image}
                alt={item.name}
                className="w-full max-h-[420px] object-contain"
              />
            )}
          </div>
        </div>
      </section>

      {/* ===== KEY FEATURES ===== */}
      {item.keyFeatures?.length > 0 && (
        <section className="py-16 px-6 md:px-12 lg:px-20 bg-white">
          <div className="max-w-6xl mx-auto">
            <p className="text-sm font-semibold text-brand-blue tracking-wide mb-2">KEY FEATURES</p>
            <h2 className="text-2xl md:text-3xl font-bold text-brand-navy mb-8">
              {item.keyFeaturesTitle || "Designed for Professional Garment Care"}
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-3">
              {item.keyFeatures.map((feature, i) => (
                <li key={i} className="flex gap-2 text-gray-700">
                  <span className="text-brand-blue">–</span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ===== ADVANTAGES ===== */}
      {item.advantages?.length > 0 && (
        <section className="py-16 px-6 md:px-12 lg:px-20 bg-blue-50/60">
          <div className="max-w-6xl mx-auto">
            <p className="text-sm font-semibold text-brand-blue tracking-wide mb-2">ADVANTAGES</p>
            <h2 className="text-2xl md:text-3xl font-bold text-brand-navy mb-8">
              {item.advantagesTitle || "More Control. Greater Efficiency."}
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4">
              {item.advantages.map((advantage, i) => (
                <li key={i} className="flex items-start gap-3 text-gray-700">
                  <span className="shrink-0 w-6 h-6 rounded-full bg-brand-blue text-white flex items-center justify-center mt-0.5">
                    <Check size={14} />
                  </span>
                  {advantage}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ===== BENEFITS TO LAUNDRY ===== */}
      {item.benefits?.length > 0 && (
        <section className="py-16 px-6 md:px-12 lg:px-20 bg-white">
          <div className="max-w-6xl mx-auto">
            <p className="text-sm font-semibold text-brand-blue tracking-wide mb-2">
              BENEFITS TO LAUNDRY
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-brand-navy mb-10">
              A Smarter Investment for Your Laundry Operations.
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
              {item.benefits.map((benefit, i) => (
                <div key={i}>
                  <h3 className="font-bold text-gray-900 mb-2">{benefit.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{benefit.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== RELATED PRODUCTS ===== */}
      {siblings.length > 0 && (
        <section className="py-16 px-6 md:px-12 lg:px-20 bg-surface-muted">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <h2 className="text-xl font-bold text-brand-navy">Related Products</h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {siblings.map((sibling) => (
                <Link
                  key={sibling.slug}
                  href={`/laundry-essentials/${sibling.slug}`}
                  className="bg-white rounded-2xl border border-border-muted shadow-sm overflow-hidden flex flex-col hover:shadow-lg transition-shadow"
                >
                  {sibling.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={sibling.image}
                      alt={sibling.name}
                      className="w-full h-32 object-contain bg-gray-50"
                    />
                  )}
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="text-sm font-semibold text-gray-900 mb-2 flex-1">
                      {sibling.name}
                    </h3>
                    <span className="text-xs font-semibold text-brand-blue">Learn More →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <div id="inquiry">
        <ProductInquiryForm product={item.name} />
      </div>
    </main>
  );
}
