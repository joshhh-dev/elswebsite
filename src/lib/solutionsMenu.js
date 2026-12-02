// Fixed structure for the header's "Solutions" dropdown — hand-authored per
// the user's explicit spec, independent of PRODUCT_CATEGORIES/product.category
// (which stay in use for the dashboard's category picker and each hub page's
// relatedProducts auto-match — see [slug]/page.js). Some entries here are hub
// docs with category: "" (Installation & Projects, Training & Development),
// one (Lagoon Advance Care) isn't a CMS product at all, and two (Professional
// Laundry Solutions, Laundry Essentials Solutions) keep their own distinct
// category elsewhere on purpose, so this menu can't be derived from product
// data — it's a plain constant, edited by hand when the taxonomy changes.
export const SOLUTIONS_MENU = [
  { label: "System Solutions", href: "/lms" },
  {
    label: "Laundry Equipment Solutions",
    items: [
      { label: "LG", href: "/lg" },
      { label: "Professional Laundry Solutions", href: "/prols" },
      { label: "Lagoon Advance Care (LAC)", href: "/quick-links/lagoonP" },
      { label: "Laundry Essentials Solutions", href: "/laundry-essentials" },
    ],
  },
  { label: "Installation & Projects", href: "/installation-design" },
  {
    label: "Cleaning Solutions",
    items: [
      { label: "ScarpaVapor", href: "/scarpavapor" },
      { label: "Sole Rebond", href: "/sole-rebond" },
      { label: "White Revive", href: "/white-revive" },
      { label: "Cap Restore", href: "/cap-restore" },
    ],
  },
  { label: "Training & Development", href: "/training-development" },
];
