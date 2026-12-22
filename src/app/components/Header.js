"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useRef, useState } from "react";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  // Keyed by dropdown name so any hover-dropdown shares one open/delayed-close
  // helper pair instead of each getting its own state+ref+timeout boilerplate.
  const closeTimers = useRef({});

  const isProductActive = useMemo(
    () =>
      SOLUTIONS_MENU.some((entry) =>
        entry.items
          ? entry.href === pathname || entry.items.some((item) => item.href === pathname)
          : entry.href === pathname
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

  // Mobile menu panel's own (non-hover) link text, active vs idle, plus the
  // border every mobile nav row shares.
  const mobileBorderClass = "border-gray-200";
  const mobileLinkClass = (active) => (active ? "text-brand-navy" : "text-gray-600");

  // Desktop nav-link text color, active vs idle.
  const navLinkClass = (active) => (active ? "text-brand-navy" : "text-gray-600 hover:text-brand-navy");

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="flex items-center px-6 md:px-10 py-2 md:py-3">
        {/* ===== Logo (left) ===== */}
        <Link href="/" className="flex items-center shrink-0 group">
          <Image
            src="/assets/ELS_Logo _2.png"
            alt="ELS Philippines Inc."
            width={217}
            height={115}
            className="h-16 md:h-24 w-auto object-contain transition-transform duration-500 group-hover:scale-110"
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
              className={`text-base font-medium tracking-wide transition-colors ${navLinkClass(
                pathname === "/"
              )}`}
            >
              Home
            </Link>

            <Link
              href="/quick-links/about"
              className={`text-base font-medium tracking-wide transition-colors ${navLinkClass(
                pathname === "/quick-links/about"
              )}`}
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
                className={`flex items-center gap-1 text-base font-medium tracking-wide transition-colors ${navLinkClass(
                  isProductActive || pathname === "/solutions"
                )}`}
              >
                <Link href="/solutions">Solutions</Link>
                <button
                  type="button"
                  onClick={() => setProductsOpen((v) => !v)}
                  aria-label="Toggle Solutions menu"
                  aria-expanded={productsOpen}
                  className="p-1 -m-1"
                  suppressHydrationWarning
                >
                  <ChevronDown
                    size={20}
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
                    className="absolute left-0 top-full mt-3 w-[36rem] max-w-[90vw] rounded-xl border bg-white border-gray-200 shadow-xl overflow-hidden p-6 grid grid-cols-2 gap-x-8"
                  >
                    {solutionsColumns.map((column, colIndex) => (
                      <div key={colIndex} className="flex flex-col gap-6">
                        {column.map((entry) =>
                          !entry.items ? (
                            <Link
                              key={entry.label}
                              href={entry.href}
                              className={`block text-base font-semibold transition-colors ${navLinkClass(
                                pathname === entry.href
                              )}`}
                            >
                              {entry.label}
                            </Link>
                          ) : (
                            <div key={entry.label}>
                              {entry.href ? (
                                <Link
                                  href={entry.href}
                                  className={`block text-base font-semibold mb-2 transition-colors ${navLinkClass(
                                    pathname === entry.href
                                  )}`}
                                >
                                  {entry.label}
                                </Link>
                              ) : (
                                <span className="block text-base font-semibold mb-2 text-brand-navy">
                                  {entry.label}
                                </span>
                              )}
                              <div className="flex flex-col gap-2">
                                {entry.items.map((item) => (
                                  <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`text-base transition-colors ${navLinkClass(
                                      pathname === item.href
                                    )}`}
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
              className={`text-base font-medium tracking-wide transition-colors ${navLinkClass(
                pathname === "/announcements"
              )}`}
            >
              Announcements
            </Link>

            <Button href="/quick-links/contact" variant="primary" size="md" rounded="full">
              Contact us
            </Button>

            {/* Decorative for now — no site search index exists yet to wire
                this up to; flagged as a known gap, not a fabricated feature. */}
            <button
              type="button"
              aria-label="Search"
              className="transition-colors text-gray-600 hover:text-brand-navy"
              suppressHydrationWarning
            >
              <Search size={22} />
            </button>
          </div>
        </nav>

        {/* ===== Mobile Menu Button ===== */}
        <button
          className="md:hidden ml-auto focus:outline-none text-black"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-panel"
          suppressHydrationWarning
        >
          {menuOpen ? <X size={30} /> : <Menu size={30} />}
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
            className="md:hidden overflow-hidden border-t bg-white border-gray-200"
          >
            <div className="flex flex-col px-6 py-5">
              {NAV_LINKS.slice(0, 1).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`py-3 text-lg font-medium border-b ${mobileBorderClass} ${mobileLinkClass(
                    pathname === link.href
                  )}`}
                >
                  {link.label}
                </Link>
              ))}

              {/* Solutions (link + expandable submenu) */}
              <div
                className={`flex items-center justify-between py-3 text-lg font-medium border-b ${mobileBorderClass} ${mobileLinkClass(
                  isProductActive || pathname === "/solutions"
                )}`}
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
                  suppressHydrationWarning
                >
                  <ChevronDown
                    size={22}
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
                    className="flex flex-col overflow-hidden rounded-lg my-2 px-4 py-2 bg-gray-100"
                  >
                    {SOLUTIONS_MENU.map((entry) => (
                      <div key={entry.label} className="py-2">
                        {!entry.items ? (
                          <Link
                            href={entry.href}
                            onClick={() => setMenuOpen(false)}
                            className={`text-base font-semibold block ${mobileLinkClass(
                              pathname === entry.href
                            )}`}
                          >
                            {entry.label}
                          </Link>
                        ) : (
                          <>
                            {entry.href ? (
                              <Link
                                href={entry.href}
                                onClick={() => setMenuOpen(false)}
                                className={`text-base font-semibold block mb-1.5 ${mobileLinkClass(
                                  pathname === entry.href
                                )}`}
                              >
                                {entry.label}
                              </Link>
                            ) : (
                              <span className="text-base font-semibold block mb-1.5 text-gray-700">
                                {entry.label}
                              </span>
                            )}
                            <div className="flex flex-col gap-2 pl-3">
                              {entry.items.map((item) => (
                                <Link
                                  key={item.href}
                                  href={item.href}
                                  onClick={() => setMenuOpen(false)}
                                  className={`text-base block ${mobileLinkClass(pathname === item.href)}`}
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
                  className={`py-3 text-lg font-medium border-b ${mobileBorderClass} ${mobileLinkClass(
                    pathname === link.href
                  )}`}
                >
                  {link.label}
                </Link>
              ))}

              <Link
                href="/announcements"
                onClick={() => setMenuOpen(false)}
                className={`py-3 text-lg font-medium border-b ${mobileBorderClass} ${mobileLinkClass(
                  pathname === "/announcements"
                )}`}
              >
                Announcements
              </Link>

              <Button
                href="/quick-links/contact"
                onClick={() => setMenuOpen(false)}
                variant="primary"
                size="md"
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
