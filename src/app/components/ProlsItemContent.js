"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, MessageCircle, Mail, Phone } from "lucide-react";
import { FaFacebookF } from "react-icons/fa";
import { motion } from "framer-motion";
import RelatedProductsCarousel from "@/app/components/RelatedProductsCarousel";

export default function ProlsItemContent({ item, related, category, title }) {
  return (
    <>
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
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===== RELATED PRODUCTS ===== */}
      {related.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="py-16 px-6 md:px-12 lg:px-20 bg-surface-muted"
        >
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
        </motion.section>
      )}

      {/* ===== STILL HAVE QUESTIONS? ===== */}
      <motion.section
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7 }}
        className="py-10 px-6 md:px-12 lg:px-20 bg-white"
      >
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
      </motion.section>
    </>
  );
}
