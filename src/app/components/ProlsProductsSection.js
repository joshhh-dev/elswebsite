"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { X, ArrowRight, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { CalloutBlock } from "@/app/components/ProductBlocks";

const PAGE_SIZE = 12; // a 4-col x 3-row grid on desktop — more than that pages/"carousels" to the next 12

// "Our Products" section for /prols-products:
// - a featured callout for the NxDoZ dosing system (text + photo, same as
//   before), followed by the page's own CMS "callout" content block —
//   pulled out of the generic ContentBlock loop above and rendered here
//   instead, so it sits directly under the NxDoZ card like the reference
//   design, rather than appearing much earlier in the page.
// - a category-card picker (one photo card per group, e.g. "Retail and
//   Commercial Laundry Products" / "Industrial Laundry Chemicals") — click
//   one to highlight it and filter the grid below to that category
// - a search bar that filters within the active category
// - a 4x3 grid of the active category's (filtered) items; more than 12
//   matches pages through in batches of 12 via prev/next arrows
// Every item here has its own slug (set via a one-off backend script, same
// convention as Electrolux/Laundry Essentials items), so the NxDoZ callout
// and every grid card link to their own /prols-products/<slug> detail page
// instead of opening a modal. The lightbox below is kept only as a fallback
// for the unlikely case a future item is added without a slug.
export default function ProlsProductsSection({ dosingItem, categories = [], calloutBlock }) {
  const [activeCategory, setActiveCategory] = useState(categories[0]?.name ?? null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);

  const activeItems = useMemo(
    () => categories.find((c) => c.name === activeCategory)?.items ?? [],
    [categories, activeCategory]
  );
  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return activeItems;
    return activeItems.filter(
      (item) =>
        item.name.toLowerCase().includes(q) || (item.description || "").toLowerCase().includes(q)
    );
  }, [activeItems, search]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const pageItems = filteredItems.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  if (categories.length === 0 && !dosingItem) return null;

  return (
    <section className="relative py-16 px-6 md:px-12 lg:px-20 bg-white">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-brand-navy mb-10 text-center">
          Our Products
        </h2>

        {dosingItem && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-2xl border border-border-muted shadow-sm p-6 md:p-8 flex flex-col justify-center">
              <h3 className="text-xl font-semibold text-gray-900 mb-3">{dosingItem.name}</h3>
              {dosingItem.description && (
                <p className="text-gray-600 text-sm leading-relaxed mb-5">
                  {dosingItem.description}
                </p>
              )}
              {dosingItem.slug ? (
                <Link
                  href={`/prols-products/${dosingItem.slug}`}
                  className="inline-flex items-center gap-1.5 text-brand-blue font-semibold text-sm hover:gap-2.5 transition-all w-fit"
                >
                  See How It Works <ArrowRight size={16} />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setSelected(dosingItem)}
                  className="inline-flex items-center gap-1.5 text-brand-blue font-semibold text-sm hover:gap-2.5 transition-all w-fit"
                >
                  See How It Works <ArrowRight size={16} />
                </button>
              )}
            </div>
            {dosingItem.image &&
              (dosingItem.slug ? (
                <Link
                  href={`/prols-products/${dosingItem.slug}`}
                  className="block rounded-2xl overflow-hidden h-56 shadow-sm"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dosingItem.image}
                    alt={dosingItem.name}
                    className="w-full h-full object-cover"
                  />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setSelected(dosingItem)}
                  className="block rounded-2xl overflow-hidden h-56 shadow-sm"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dosingItem.image}
                    alt={dosingItem.name}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
          </div>
        )}

        {dosingItem && calloutBlock && (
          <div className="mb-16">
            <CalloutBlock block={calloutBlock} />
          </div>
        )}

        {categories.length > 0 && (
          <>
            <div
              className={`grid gap-6 mb-8 ${
                categories.length > 1 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 max-w-sm mx-auto"
              }`}
            >
              {categories.map((cat) => {
                const active = cat.name === activeCategory;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat.name);
                      setSearch("");
                      setPage(0);
                    }}
                    className={`group relative block rounded-2xl overflow-hidden h-64 shadow-sm transition-all ${
                      active ? "ring-4 ring-brand-blue" : "hover:ring-2 hover:ring-brand-blue/50"
                    }`}
                  >
                    {(cat.image || cat.items[0]?.image) && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cat.image || cat.items[0].image}
                        alt={cat.name}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <p className="absolute bottom-0 left-0 w-full p-4 font-semibold text-white text-left">
                      {cat.name}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="relative max-w-sm mx-auto mb-10">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
                placeholder={`Search ${activeCategory || "products"}...`}
                className="w-full border border-gray-300 bg-white rounded-full pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <h3 className="text-lg font-semibold text-gray-900 mb-6">{activeCategory}</h3>

            {pageItems.length === 0 ? (
              <p className="text-gray-500 text-sm">No products match your search.</p>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeCategory}-${page}`}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.25 }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
                >
                  {pageItems.map((item, i) => {
                    const cardContent = (
                      <>
                        {item.image && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-40 object-contain bg-white"
                          />
                        )}
                        <div className="p-4">
                          <p className="text-sm font-semibold text-gray-900 line-clamp-2">
                            {item.name}
                          </p>
                        </div>
                      </>
                    );
                    const cardClassName =
                      "text-left bg-white rounded-2xl border border-border-muted shadow-sm overflow-hidden flex flex-col transition-shadow hover:shadow-lg";

                    return item.slug ? (
                      <Link
                        key={i}
                        href={`/prols-products/${item.slug}`}
                        className={cardClassName}
                      >
                        {cardContent}
                      </Link>
                    ) : (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSelected(item)}
                        className={cardClassName}
                      >
                        {cardContent}
                      </button>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 mt-8">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  aria-label="Previous page"
                  className="p-2 rounded-full border border-border-muted text-gray-600 hover:border-brand-blue hover:text-brand-blue disabled:opacity-30 disabled:hover:border-border-muted disabled:hover:text-gray-600 transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
                <span className="text-sm text-gray-500">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  aria-label="Next page"
                  className="p-2 rounded-full border border-border-muted text-gray-600 hover:border-brand-blue hover:text-brand-blue disabled:opacity-30 disabled:hover:border-border-muted disabled:hover:text-gray-600 transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-white rounded-2xl overflow-hidden max-w-2xl w-full max-h-[85vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="absolute top-3 right-3 z-10 bg-white/90 hover:bg-white rounded-full p-1.5 shadow"
              >
                <X size={20} className="text-gray-700" />
              </button>

              {selected.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={selected.image}
                  alt={selected.name}
                  className="w-full max-h-96 object-contain bg-white"
                />
              )}

              <div className="p-6 md:p-8">
                <h3 className="text-xl md:text-2xl font-bold text-brand-navy mb-4">
                  {selected.name}
                </h3>
                {selected.description && (
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {selected.description}
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
