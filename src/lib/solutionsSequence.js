// Fixed loop order for the 6 "Solutions" hub pages' shared hero — the
// outer left/right arrows on SolutionsHero step between these slugs
// (wrapping at both ends), independent of each page's own photo slideshow.
// Unrelated to PRODUCT_CATEGORIES (the header's "Solutions" menu taxonomy).
//
// /prols is back in this loop with its original full-bleed bottle-photo
// hero — it's an overview/intro page again, with a single "Professional
// Laundry Solutions" card pointing onward to /prols-products, which is the
// one with the standalone bordered logo banner (SolutionsHero's `cardBorder`
// prop) and the full product catalog.
export const SOLUTIONS_SEQUENCE = [
  "technical-after-sales",
  "business-solutions",
  "laundry-equipment",
  "installation-design",
  "prols",
  "training-development",
];

// The Clean Again sub-brand family (hub + its 4 machines) — not part of the
// cross-page hero carousel loop above, but it gets the same full-bleed
// related-product card treatment (see RelatedProductsBlock's isSolutionsHub
// variant) on both the hub's "Specialized Solutions" row and each machine
// page's "Explore More" row, matching the Figma reference for Phase 4 of
// project_uiux_cleanup_phases.md's Solutions-hub-UI breakdown.
export const CLEANING_SOLUTIONS_SLUGS = [
  "clean-again",
  "scarpavapor",
  "sole-rebond",
  "white-revive",
  "cap-restore",
];
