"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";

// Phase 2 of the planned animations/transitions pass (Phase 1 was route-level
// page transitions, see (site)/template.js): extracted out of
// electrolux/[itemSlug]/page.js (a Server Component doing the Firestore
// fetch) purely so this can be a Client Component and carry the same
// immediate hero reveal + whileInView spec-section fade used elsewhere on
// the site — Framer Motion needs "use client", an async data-fetching page
// component can't be one itself.
export default function ElectroluxItemContent({ item }) {
  const groupLabel = item.group ? item.group.toLowerCase() : "products";

  return (
    <>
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
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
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
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
            >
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
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===== SPECIFICATIONS / DIMENSIONS ===== */}
      {(item.specs?.length > 0 || item.dimensions) && (
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="py-12 px-6 md:px-12 lg:px-20 bg-white"
        >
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
        </motion.section>
      )}
    </>
  );
}
