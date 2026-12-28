"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  FaPaperPlane,
  FaMapMarkerAlt,
  FaUser,
  FaPhoneAlt,
  FaEnvelope,
  FaFacebook,
  FaMapMarkedAlt,
  FaClock,
  FaShieldAlt,
} from "react-icons/fa";
import DealerAvatar from "@/app/components/DealerAvatar";
import Button from "@/app/components/Button";
import { INQUIRY_TYPES, inquiryTypeLabel } from "@/app/components/InquiryCard";
import { phLocations } from "@/lib/phLocations";
import { getDealerBySlug } from "@/lib/rbpnDealers";

const FEATURES = [
  { icon: FaMapMarkedAlt, label: "Matched to the nearest RBPN partner" },
  { icon: FaClock, label: "Fast response from a real dealer" },
  { icon: FaShieldAlt, label: "No obligation, just information" },
];

function InfoRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="shrink-0 w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
        <Icon size={14} />
      </span>
      <div className="min-w-0">
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          {label}
        </div>
        <div className="text-gray-800 font-medium break-words">{children}</div>
      </div>
    </div>
  );
}

/**
 * Shared dealer profile + inquiry form, rendered per RBPN dealer page
 * (src/app/rbpn/{slug}/page.js). Keeps all 20 dealer pages consistent and
 * pulling from the single rbpnDealers.js source of truth, instead of each
 * page re-implementing/hardcoding its own copy.
 *
 * Layout matches the user's Canva reference: a single profile card (logo +
 * name + "Regional Business Partner" badge + area covered + contact info),
 * followed by an inquiry form card styled like the site's shared
 * ProductInquiryForm (dark info panel + light form panel) — but still
 * submitting to this specific dealer via /api/rbpn-inquiry, not the
 * nearest-match routing /api/product-inquiry uses, since the visitor is
 * already looking at one dealer's own page.
 */
export default function RbpnDealerPage({ slug }) {
  const dealer = getDealerBySlug(slug);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    location: "",
    inquiryType: "general",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);

  if (!dealer) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6 text-center">
        <p className="text-gray-600">
          Dealer information not found. Please check back later or visit our{" "}
          <Link href="/rbpn" className="text-blue-600 underline">
            Find a Dealer
          </Link>{" "}
          page.
        </p>
      </main>
    );
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setError(false);
    try {
      const res = await fetch("/api/rbpn-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_name: `${form.firstName} ${form.lastName}`.trim(),
          user_email: form.email,
          phone: form.phone,
          dealerSlug: dealer.slug,
          message: `Inquiry type: ${inquiryTypeLabel(form.inquiryType)}\nVisitor location: ${
            form.location || "(not provided)"
          }\n\n${form.message}\n\n(Dealer: ${dealer.company} (${dealer.aka}), ${dealer.area})`,
        }),
      });

      if (!res.ok) throw new Error("Request failed");

      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 4000);
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        location: "",
        inquiryType: "general",
        message: "",
      });
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setSending(false);
    }
  };

  const territories = dealer.territories?.length ? dealer.territories : [dealer.area];

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Profile card */}
      <section className="max-w-4xl mx-auto px-6 pt-28 md:pt-36 pb-10">
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 md:p-8">
          <div className="flex flex-col sm:flex-row items-start gap-6">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden flex-shrink-0 bg-gray-50 border border-gray-100 flex items-center justify-center">
              {dealer.logo ? (
                <Image
                  src={dealer.logo}
                  alt={`${dealer.company} logo`}
                  width={112}
                  height={112}
                  className="w-full h-full object-contain p-2"
                />
              ) : (
                <DealerAvatar name={dealer.company} size={96} />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                {dealer.company}
              </h1>
              <span className="inline-block bg-blue-100 text-blue-700 text-xs font-semibold tracking-wide uppercase px-3 py-1 rounded-full mb-4">
                Regional Business Partner
              </span>
              <div className="flex items-start gap-2 text-sm text-gray-600">
                <FaMapMarkerAlt className="mt-0.5 text-blue-500 shrink-0" />
                <div>
                  <span className="font-semibold text-gray-700">Area Covered: </span>
                  {territories.join(", ")}
                </div>
              </div>
            </div>
          </div>

          <hr className="my-6 border-gray-200" />

          <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-4">
            Contact Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
            {dealer.contactPerson && (
              <InfoRow icon={FaUser} label="Contact Person">
                {dealer.contactPerson}
              </InfoRow>
            )}
            <InfoRow icon={FaPhoneAlt} label="Mobile Number">
              {dealer.phone}
            </InfoRow>
            {dealer.email && (
              <InfoRow icon={FaEnvelope} label="Email Address">
                {dealer.email}
              </InfoRow>
            )}
            {dealer.address && (
              <InfoRow icon={FaMapMarkerAlt} label="Office Address">
                {dealer.address}
              </InfoRow>
            )}
            {dealer.facebook && (
              <InfoRow icon={FaFacebook} label="Facebook Page">
                <a
                  href={dealer.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {dealer.facebook}
                </a>
              </InfoRow>
            )}
          </div>
        </div>
      </section>

      {/* Inquiry Form */}
      <section className="w-full px-6 pb-20">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 rounded-2xl overflow-hidden shadow-xl">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-brand-navy text-white p-8 md:p-10 flex flex-col justify-center"
          >
            <span className="inline-block self-start bg-brand-blue text-white text-sm font-semibold px-5 py-2 rounded-full mb-6">
              Inquire
            </span>
            <h2 className="text-2xl md:text-3xl font-bold leading-tight mb-4">
              Do you have any questions?
            </h2>
            <p className="text-gray-300 leading-relaxed mb-8">
              Whether you need product information or technical guidance, our
              team is here to assist you.
            </p>

            <div className="flex flex-col gap-4">
              {FEATURES.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-3">
                  <span className="shrink-0 w-9 h-9 rounded-full bg-white/10 flex items-center justify-center">
                    <Icon className="text-brand-cyan" />
                  </span>
                  <span className="text-gray-200">{label}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-white p-8 md:p-10"
          >
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                placeholder="First Name*"
                required
                className="border border-gray-300 bg-gray-100 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <input
                type="text"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                placeholder="Last Name*"
                required
                className="border border-gray-300 bg-gray-100 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Email*"
                required
                className="border border-gray-300 bg-gray-100 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Phone*"
                required
                className="border border-gray-300 bg-gray-100 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <select
                name="location"
                value={form.location}
                onChange={handleChange}
                className="border border-gray-300 bg-gray-100 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-700 sm:col-span-2"
              >
                <option value="">Select your city/province</option>
                {phLocations.map((loc) => (
                  <option key={loc.name} value={loc.name}>
                    {loc.name}
                  </option>
                ))}
              </select>
              <select
                name="inquiryType"
                value={form.inquiryType}
                onChange={handleChange}
                className="border border-gray-300 bg-gray-100 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-700 sm:col-span-2"
              >
                {INQUIRY_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="Write Message"
                rows="5"
                required
                className="border border-gray-300 bg-gray-100 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none sm:col-span-2"
              ></textarea>

              <Button
                type="submit"
                disabled={sending}
                variant="primary"
                size="md"
                rounded="full"
                className="justify-self-start sm:col-span-2"
              >
                <FaPaperPlane /> {sending ? "Sending..." : "Send Message"}
              </Button>
            </form>

            {submitted && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-green-600 mt-6 font-medium"
              >
                ✅ Your inquiry has been sent successfully!
              </motion.p>
            )}

            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-red-600 mt-6 font-medium"
              >
                Something went wrong. Please try again, or reach us directly at{" "}
                {dealer.phone}.
              </motion.p>
            )}
          </motion.div>
        </div>
      </section>
    </main>
  );
}
