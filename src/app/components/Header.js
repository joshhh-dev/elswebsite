"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { Menu, X, ChevronDown, Search } from "lucide-react";
import { SOLUTIONS_MENU } from "@/lib/solutionsMenu";
import Button from "./Button";

// Simplified nav (Figma redesign) — Home / About Us / Solutions / Announcements
// / Contact us. "Find a Dealer" and the Business Solutions pages (Business
// Solutions hub, MULI, Technical & After-Sales, Training and Development,
// EMPOWER360) are no longer in the top nav — they're still reachable via the
// Footer's Quick Links instead (see Footer.js).
const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/quick-links/about", label: "About Us" },
];

export default function Header() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  // Keyed by dropdown name so any hover-dropdown shares one open/delayed-close
  // helper pair instead of each getting its own state+ref+timeout boilerplate.
  const closeTimers = useRef({});

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isProductActive = useMemo(
    () =>
      SOLUTIONS_MENU.some((entry) =>
        entry.items ? entry.items.some((item) => item.href === pathname) : entry.href === pathname
      ),
    [pathname]
  );

  // Splits SOLUTIONS_MENU into 2 balanced columns for the desktop mega-menu.
  // A plain CSS grid-cols-2 auto-flow alternates entries left/right in list
  // order regardless of size — the 2 grouped entries (4 sub-items each) are
  // much taller than the 3 single-link entries, so that would leave one
  // column much taller than the other. Greedy longest-first bin-packing (by
  // line count: items.length + 1 for the header line, or 1 for a direct link)
  // keeps both columns close in height.
  const solutionsColumns = useMemo(() => {
    const columns = [[], []];
    const weights = [0, 0];
    const sorted = [...SOLUTIONS_MENU].sort(
      (a, b) => (b.items?.length ?? 0) - (a.items?.length ?? 0)
    );
    sorted.forEach((entry) => {
      const weight = entry.items ? entry.items.length + 1 : 1;
      const lighter = weights[0] <= weights[1] ? 0 : 1;
      columns[lighter].push(entry);
      weights[lighter] += weight;
    });
    return columns;
  }, []);

  const openDropdown = (key, setOpen) => {
    clearTimeout(closeTimers.current[key]);
    setOpen(true);
  };
  const scheduleCloseDropdown = (key, setOpen) => {
    closeTimers.current[key] = setTimeout(() => setOpen(false), 150);
  };

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ease-in-out ${
        isScrolled
          ? "bg-gradient-to-b from-black/90 via-black/70 to-black/40"
          : "bg-gradient-to-b from-black/60 via-black/30 to-transparent"
      }`}
    >
      <div className="flex items-center px-6 md:px-10 py-4 md:py-6">
        {/* ===== Logo (left) ===== */}
        <Link href="/" className="flex items-center -space-x-2 shrink-0 group">
          <Image
            src="/assets/els_logo_spin.png"
            alt="ELS Circle"
            width={125}
            height={80}
            className="h-20 w-20 md:h-24 md:w-24 object-contain transition-transform duration-500 group-hover:scale-110 group-hover:rotate-360"
            style={{ transformOrigin: "center" }}
          />
          <Image
            src="/assets/no_logo.png"
            alt="ELS Philippines Inc."
            width={160}
            height={80}
            // no_logo.png is a white wordmark — legible over the dark hero
            // images this transparent header floats above; may need a dark
            // variant later for pages whose top is light-colored.
            className="h-16 md:h-20 w-auto cursor-pointer transition-transform duration-500 group-hover:scale-110"
          />
        </Link>

        {/* ===== Desktop nav ===== */}
        {/* Two groups, not one bunched-right cluster — matches the Figma:
            primary links sit close to the logo, Announcements/Contact
            us/Search are pinned to the far right, with the gap between
            them absorbing the remaining header width. */}
        <nav className="hidden md:flex items-center justify-between flex-1 ml-12 lg:ml-20">
          <div className="flex items-center gap-8">
            <Link
              href="/"
              className={`text-sm font-medium tracking-wide transition-colors ${
                pathname === "/" ? "text-white" : "text-gray-300 hover:text-white"
              }`}
            >
              Home
            </Link>

            <Link
              href="/quick-links/about"
              className={`text-sm font-medium tracking-wide transition-colors ${
                pathname === "/quick-links/about" ? "text-white" : "text-gray-300 hover:text-white"
              }`}
            >
              About Us
            </Link>

            {/* ===== Solutions mega-menu ===== */}
            <div
              className="relative"
              onMouseEnter={() => openDropdown("products", setProductsOpen)}
              onMouseLeave={() => scheduleCloseDropdown("products", setProductsOpen)}
            >
              <div
                className={`flex items-center gap-1 text-sm font-medium tracking-wide transition-colors ${
                  isProductActive || pathname === "/solutions" ? "text-white" : "text-gray-300 hover:text-white"
                }`}
              >
                <Link href="/solutions">Solutions</Link>
                <button
                  type="button"
                  onClick={() => setProductsOpen((v) => !v)}
                  aria-label="Toggle Solutions menu"
                  aria-expanded={productsOpen}
                  className="p-1 -m-1"
                >
                  <ChevronDown
                    size={16}
                    className={`transition-transform duration-300 ${productsOpen ? "rotate-180" : ""}`}
                  />
                </button>
              </div>

              <AnimatePresence>
                {productsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-0 top-full mt-3 w-[32rem] max-w-[90vw] rounded-xl bg-brand-navy border border-white/10 shadow-xl overflow-hidden p-5 grid grid-cols-2 gap-x-6"
                  >
                    {solutionsColumns.map((column, colIndex) => (
                      <div key={colIndex} className="flex flex-col gap-5">
                        {column.map((entry) =>
                          !entry.items ? (
                            <Link
                              key={entry.label}
                              href={entry.href}
                              className={`block text-sm font-semibold transition-colors ${
                                pathname === entry.href ? "text-white" : "text-gray-300 hover:text-white"
                              }`}
                            >
                              {entry.label}
                            </Link>
                          ) : (
                            <div key={entry.label}>
                              <span className="block text-sm font-semibold text-white mb-2">{entry.label}</span>
                              <div className="flex flex-col gap-1.5">
                                {entry.items.map((item) => (
                                  <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`text-sm transition-colors ${
                                      pathname === item.href ? "text-white" : "text-gray-300 hover:text-white"
                                    }`}
                                  >
                                    {item.label}
                                  </Link>
                                ))}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <Link
              href="/announcements"
              className={`text-sm font-medium tracking-wide transition-colors ${
                pathname === "/announcements" ? "text-white" : "text-gray-300 hover:text-white"
              }`}
            >
              Announcements
            </Link>

            <Button href="/quick-links/contact" variant="primary" size="sm" rounded="full">
              Contact us
            </Button>

            {/* Decorative for now — no site search index exists yet to wire
                this up to; flagged as a known gap, not a fabricated feature. */}
            <button
              type="button"
              aria-label="Search"
              className="text-gray-300 hover:text-white transition-colors"
            >
              <Search size={18} />
            </button>
          </div>
        </nav>

        {/* ===== Mobile Menu Button ===== */}
        <button
          className="md:hidden ml-auto text-white focus:outline-none"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-panel"
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* ===== Mobile Menu (slide-down panel) ===== */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            id="mobile-nav-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden overflow-hidden bg-brand-navy border-t border-white/10"
          >
            <div className="flex flex-col px-6 py-4">
              {NAV_LINKS.slice(0, 1).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`py-3 text-base font-medium border-b border-white/10 ${
                    pathname === link.href ? "text-white" : "text-gray-300"
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              {/* Solutions (link + expandable submenu) */}
              <div
                className={`flex items-center justify-between py-3 text-base font-medium border-b border-white/10 ${
                  isProductActive || pathname === "/solutions" ? "text-white" : "text-gray-300"
                }`}
              >
                <Link href="/solutions" onClick={() => setMenuOpen(false)}>
                  Solutions
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileProductsOpen((v) => !v)}
                  aria-label="Toggle Solutions submenu"
                  aria-expanded={mobileProductsOpen}
                  className="p-1 -m-1"
                >
                  <ChevronDown
                    size={18}
                    className={`transition-transform duration-300 ${mobileProductsOpen ? "rotate-180" : ""}`}
                  />
                </button>
              </div>

              <AnimatePresence>
                {mobileProductsOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex flex-col overflow-hidden bg-white/5 rounded-lg my-2 px-4 py-2"
                  >
                    {SOLUTIONS_MENU.map((entry) => (
                      <div key={entry.label} className="py-2">
                        {!entry.items ? (
                          <Link
                            href={entry.href}
                            onClick={() => setMenuOpen(false)}
                            className={`text-sm font-semibold block ${
                              pathname === entry.href ? "text-white" : "text-gray-200"
                            }`}
                          >
                            {entry.label}
                          </Link>
                        ) : (
                          <>
                            <span className="text-sm font-semibold text-gray-200 block mb-1.5">
                              {entry.label}
                            </span>
                            <div className="flex flex-col gap-1.5 pl-3">
                              {entry.items.map((item) => (
                                <Link
                                  key={item.href}
                                  href={item.href}
                                  onClick={() => setMenuOpen(false)}
                                  className={`text-sm block ${
                                    pathname === item.href ? "text-white" : "text-gray-300"
                                  }`}
                                >
                                  {item.label}
                                </Link>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {NAV_LINKS.slice(1).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`py-3 text-base font-medium border-b border-white/10 ${
                    pathname === link.href ? "text-white" : "text-gray-300"
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              <Link
                href="/announcements"
                onClick={() => setMenuOpen(false)}
                className={`py-3 text-base font-medium border-b border-white/10 ${
                  pathname === "/announcements" ? "text-white" : "text-gray-300"
                }`}
              >
                Announcements
              </Link>

              <Button
                href="/quick-links/contact"
                onClick={() => setMenuOpen(false)}
                variant="primary"
                size="sm"
                rounded="full"
                className="mt-3"
              >
                Contact us
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
