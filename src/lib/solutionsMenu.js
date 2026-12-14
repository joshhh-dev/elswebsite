// Fixed structure for the header's "Solutions" dropdown — hand-authored per
// the user's explicit spec, independent of PRODUCT_CATEGORIES/product.category
// (which stay in use for the dashboard's category picker and each hub page's
// relatedProducts auto-match — see [slug]/page.js). Some entries here are hub
// docs with category: "" (Installation & Projects, Training & Development),
// one (Lagoon Advance Care) isn't a CMS product at all, and others keep their
// own distinct category elsewhere on purpose, so this menu can't be derived
// from product data — it's a plain constant, edited by hand when the
// taxonomy changes.
//
// 2026-12-03 restructure: Professional Laundry Solutions and Laundry
// Essentials Solutions promoted from nested sub-items to their own top-level
// entries (matching how the user's own later "UI fix" phase breakdown
// already treated them as separate categories, not equipment sub-items).
// Electrolux added alongside LG (an existing published product that was
// missing from this menu entirely). Display/Ads Solutions (InteLEDisplay)
// added as a new top-level entry — previously reachable only via the
// Business Solutions hub's related-products row.
export const SOLUTIONS_MENU = [
  { label: "System Solutions", href: "/lms" },
  {
    label: "Laundry Equipment Solutions",
    items: [
      { label: "LG", href: "/lg" },
      { label: "Electrolux", href: "/electrolux" },
      { label: "Lagoon Advance Care (LAC)", href: "/quick-links/lagoonP" },
    ],
  },
  { label: "Professional Laundry Solutions", href: "/prols" },
  { label: "Laundry Essentials Solutions", href: "/laundry-essentials" },
  { label: "Installation & Projects", href: "/installation-design" },
  {
    label: "Cleaning Solutions",
    // The group label itself links to the Clean Again hub page (built out
    // in project_uiux_cleanup_phases.md's Phase 4) — unlike the other
    // grouped entry above (Laundry Equipment Solutions has no single hub
    // page of its own), this group's label is also a real page.
    href: "/clean-again",
    items: [
      { label: "ScarpaVapor", href: "/scarpavapor" },
      { label: "Sole Rebond", href: "/sole-rebond" },
      { label: "White Revive", href: "/white-revive" },
      { label: "Cap Restore", href: "/cap-restore" },
    ],
  },
  { label: "Display/Ads Solutions", href: "/inteledisplay" },
  { label: "Training & Development", href: "/training-development" },
  // 2026-12-14 additions — Laundry Solutions and RBPN are deliberately
  // "Coming Soon" placeholders (user wants to deploy online before these are
  // designed); MULI already has real CMS content (built earlier, previously
  // only reachable from the Footer) so it links straight there.
  { label: "Laundry Solutions", href: "/laundry-solutions" },
  { label: "RBPN", href: "/rbpn-network" },
  { label: "MULI", href: "/muli" },
];
