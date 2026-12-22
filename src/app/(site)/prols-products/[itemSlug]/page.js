import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, MessageCircle, Mail, Phone } from "lucide-react";
import { FaFacebookF } from "react-icons/fa";
import { adminDb } from "@/lib/firebaseAdmin";
import ProductInquiryForm from "@/app/components/ProductInquiryForm";
import RelatedProductsCarousel from "@/app/components/RelatedProductsCarousel";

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
      {/* ===== HERO ===== */}
      <section className="pt-28 md:pt-36 pb-10 px-6 md:px-12 lg:px-20">
        <div className="max-w-6xl mx-auto">
          <Link
            href="/prols-products"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-brand-navy transition-colors mb-6"
          >
            <ArrowLeft size={16} /> Back to Professional Laundry Solutions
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
              {category && (
                <p className="text-xs font-semibold text-brand-blue tracking-wide mb-3 uppercase">
                  {category}
                </p>
              )}
              <h1 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">{title}</h1>
              {item.description && (
                <p className="text-gray-600 leading-relaxed mb-8">{item.description}</p>
              )}
              <Link
                href="#inquiry"
                className="inline-flex items-center gap-2 bg-brand-blue text-white text-sm font-semibold px-5 py-3 rounded-full hover:bg-blue-600 transition-colors"
              >
                Request a proposal <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== RELATED PRODUCTS ===== */}
      {related.length > 0 && (
        <section className="py-16 px-6 md:px-12 lg:px-20 bg-surface-muted">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-brand-navy">Related Products</h2>
              <Link
                href="/prols-products"
                className="text-sm font-semibold text-brand-blue hover:underline"
              >
                View all products →
              </Link>
            </div>
            <RelatedProductsCarousel items={related} basePath="/prols-products" />
          </div>
        </section>
      )}

      {/* ===== STILL HAVE QUESTIONS? ===== */}
      <section className="py-10 px-6 md:px-12 lg:px-20 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-6 md:p-8 flex flex-col sm:flex-row gap-5 sm:items-center">
            <div className="shrink-0 w-12 h-12 rounded-full bg-brand-blue text-white flex items-center justify-center">
              <MessageCircle size={22} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-1">Still Have Questions?</h3>
              <p className="text-gray-600 text-sm mb-3">
                We&apos;re here to help. Contact our team for product information, inquiries, or
                assistance.
              </p>
              <div className="flex flex-col gap-1.5 text-sm text-gray-700">
                <a
                  href="https://www.facebook.com/ProLSbyELS"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-brand-blue transition-colors w-fit"
                >
                  <FaFacebookF size={14} /> Professional Laundry Solutions Official Facebook page
                </a>
                <a
                  href="mailto:elsinquiries38@gmail.com"
                  className="inline-flex items-center gap-2 hover:text-brand-blue transition-colors w-fit"
                >
                  <Mail size={14} /> elsinquiries38@gmail.com
                </a>
                <a
                  href="tel:+639171280215"
                  className="inline-flex items-center gap-2 hover:text-brand-blue transition-colors w-fit"
                >
                  <Phone size={14} /> +63 917 128 0215
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div id="inquiry">
        <ProductInquiryForm product={item.name} />
      </div>
    </main>
  );
}
