"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { FaFacebookF, FaInstagram, FaArrowRight } from "react-icons/fa";
import Button from "./Button";

// Absolute paths — a relative "../..." href resolves differently depending on
// how many path segments deep the current page is (works by accident on 1-2
// segment pages, silently breaks on 3-segment pages like
// /quick-links/article/{slug}, since the footer is rendered site-wide at
// varying depths). Absolute paths sidestep that entirely.

// Industry-vertical content pages — previously a flat "Quick Links" list,
// now their own column since they don't fit the reference footer's generic
// "Corporate" column (ELS has no investor-relations/sustainability pages).
const INDUSTRIES_LINKS = [
  { name: "Articles", href: "/quick-links/article" },
  { name: "Laundry for Hospitality (HoReCa)", href: "/quick-links/horeca" },
  { name: "Laundry for Healthcare (Hospitals)", href: "/quick-links/hospitals" },
  { name: "Laundry for Spas, Gyms, and Salons", href: "/quick-links/spa" },
  { name: "Laundry for Firefighters", href: "/quick-links/firefighters" },
  { name: "Lagoon Professional", href: "/quick-links/lagoonP" },
];

// Brand/hub pages not in the header's Solutions dropdown (see
// solutionsMenu.js) — they live here instead.
const OUR_SOLUTIONS_LINKS = [
  { name: "Business Solutions", href: "/business-solutions" },
  { name: "Technical & After-Sales", href: "/technical-after-sales" },
  { name: "EMPOWER360", href: "/empower360" },
  { name: "My Urban Laundry (MULI)", href: "/muli" },
];

const SUPPORT_LINKS = [
  { name: "Preventive Maintenance Program", href: "/quick-links/pms" },
  { name: "Contact Us", href: "/quick-links/contact" },
  { name: "Find a Dealer", href: "/rbpn" },
];

const ABOUT_US_LINKS = [{ name: "About Us", href: "/quick-links/about" }];

const LEGAL_LINKS = [
  { name: "Data Privacy Statement", href: "/legal/privacy-policy" },
  { name: "Cookie Policy", href: "/legal/cookie-policy" },
  { name: "Terms & Conditions", href: "/legal/terms-conditions" },
];

// 5-column layout modeled on a reference footer the user shared — adapted to
// ELS's real content. "Resources" and the extra "About us" items from that
// reference (user-manual login, ISO certificates, Careers, etc.) have no ELS
// equivalent yet, so those columns show a plain "coming soon" note instead of
// fabricated links.
const COLUMNS = [
  { title: "Industries We Serve", links: INDUSTRIES_LINKS },
  // Heading links to /solutions — the front door for the 6-page Solutions
  // carousel (see solutionsHome.js) — while the sub-links below it jump
  // straight to these 4 pages that aren't part of that carousel/sequence.
  { title: "Our Solutions", href: "/solutions", links: OUR_SOLUTIONS_LINKS },
  { title: "Resources", links: [], placeholder: "Coming soon" },
  { title: "Support", links: SUPPORT_LINKS },
  { title: "About us", links: ABOUT_US_LINKS, placeholder: "More coming soon" },
];

function FooterLink({ href, children }) {
  return (
    <Link href={href} className="group flex items-center hover:text-white transition-all duration-200">
      <FaArrowRight
        size={9}
        className="mr-2 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shrink-0"
      />
      <span className="relative">
        {children}
        <span className="absolute left-0 bottom-0 w-0 h-[1px] bg-white group-hover:w-full transition-all duration-300"></span>
      </span>
    </Link>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | success | error

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/newsletter-subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("success");
      setEmail("");
      setTimeout(() => setStatus("idle"), 4000);
    } catch (err) {
      console.error(err);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 4000);
    }
  };

  return (
    <motion.footer
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.8 }}
      className="bg-brand-navy text-gray-300 border-t border-white/10 px-6 md:px-14 lg:px-24"
    >
      {/* ==== Logo / blurb / contact info ==== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-14 pb-10">
        <div>
          <div className="flex items-center gap-[-12px] mb-5">
            <Image src="/assets/ELS_Logo_Brand.png" alt="ELS Logo" width={60} height={60} />
            <h3 className="text-xl font-bold tracking-wide text-white">ELS Philippines Inc.</h3>
          </div>
          <p className="text-sm leading-relaxed text-gray-400 max-w-md">
            Providing premium commercial laundry solutions for hospitality, healthcare, and
            industrial sectors in the Philippines.
          </p>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-4 text-white">Contact Information</h3>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>
              <span className="font-medium text-gray-300">Email: </span>
              <a href="mailto:elsinquiries38@gmail.com" className="hover:text-white hover:underline">
                elsinquiries38@gmail.com
              </a>
            </li>
            <li>Customer Inquiry: (+63) 917 128 0215</li>
            <li>Technical Assistance: (+63) 917 179 0032</li>
            <li>Office Landline: (02) 8721 8595</li>
            <li>Address: M4 & M5 Goldland Tower, 10 Eisenhower St., Greenhills, San Juan City</li>
          </ul>
        </div>
      </div>

      {/* ==== Newsletter bar ==== */}
      <div className="border-t border-white/10 py-8 flex flex-col items-center text-center gap-4">
        <h3 className="text-base md:text-lg font-semibold text-white">
          Unlock exclusive updates. Subscribe to our newsletter
        </h3>
        <form
          onSubmit={handleSubscribe}
          className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-md"
        >
          <input
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            disabled={status === "sending"}
            className="w-full sm:flex-1 rounded-full bg-white/5 border border-white/15 px-5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-white/30 disabled:opacity-60"
            suppressHydrationWarning
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            rounded="full"
            className="shrink-0"
            disabled={status === "sending"}
            suppressHydrationWarning
          >
            {status === "sending" ? "Subscribing..." : "Subscribe"}
          </Button>
        </form>
        {status === "success" && (
          <p className="text-sm text-brand-cyan">Thanks for subscribing!</p>
        )}
        {status === "error" && (
          <p className="text-sm text-red-400">Something went wrong. Please try again.</p>
        )}
      </div>

      {/* ==== Solutions / Resources / Support columns ==== */}
      <div className="border-t border-white/10 py-10 grid grid-cols-2 md:grid-cols-5 gap-x-6 gap-y-10">
        {COLUMNS.map((column) => (
          <div key={column.title}>
            {column.href ? (
              <Link href={column.href} className="block text-sm font-semibold text-white mb-4 hover:underline">
                {column.title}
              </Link>
            ) : (
              <h3 className="text-sm font-semibold text-white mb-4">{column.title}</h3>
            )}
            <ul className="space-y-2.5 text-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  <FooterLink href={link.href}>{link.name}</FooterLink>
                </li>
              ))}
              {column.placeholder && (
                <li className="text-gray-500 italic">{column.placeholder}</li>
              )}
            </ul>
          </div>
        ))}
      </div>

      {/* ==== Bottom Bar ==== */}
      <div className="border-t border-white/10 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
        <p className="text-center md:text-left">
          © {new Date().getFullYear()} ELS Phils., Inc. – All Rights Reserved.
        </p>

        <div className="flex items-center gap-5">
          {LEGAL_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-white transition-colors">
              {link.name}
            </Link>
          ))}
        </div>

        {/* ==== Social Links ==== */}
        <div className="flex space-x-5">
          <Link
            href="https://www.facebook.com/lagoonprofessional"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit our Facebook"
            className="hover:text-white transition-transform duration-200 hover:scale-110"
          >
            <FaFacebookF size={18} />
          </Link>
          <Link
            href="https://www.instagram.com/elsphilsinc"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit our Instagram"
            className="hover:text-white transition-transform duration-200 hover:scale-110"
          >
            <FaInstagram size={18} />
          </Link>
        </div>
      </div>
    </motion.footer>
  );
}
