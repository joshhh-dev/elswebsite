// Content for the /solutions landing page — 6 cards, one per hub page in
// SOLUTIONS_SEQUENCE. Fixed curated list, not CMS-editable — matches
// solutionsMenu.js/solutionsSequence.js's own "plain constant" philosophy.
//
// Photos: 2nd pass, from a "Thumbnails" folder the user provided for a
// cleaner/better-cropped look than the original Website_SolutionsHome export
// (e.g. the Training photo no longer cuts off the seminar screen's text).
// Same extraction/upload pipeline (embedded base64 in each SVG -> Storage
// under products/{uuid}.jpg).
//
// 3rd pass: technical-after-sales, laundry-equipment, and training-development
// all had an identical pure-white band across the bottom ~17% of the source
// photo (a Figma export canvas-padding artifact, not real content — confirmed
// by a per-row brightness scan; all 3 cut off white at the exact same
// 5/6 height ratio). Cropped that band out and re-uploaded before pointing
// these 3 cards at the new URLs; the other 3 cards' photos were unaffected
// and left as-is.
export const SOLUTIONS_HOME_CARDS = [
  {
    slug: "technical-after-sales",
    title: "Technical & After-Sales",
    image:
      "https://firebasestorage.googleapis.com/v0/b/els-philippines-inc.firebasestorage.app/o/products%2F5bae2e60-c05b-454f-b8f6-8cf8835595e7.jpg?alt=media",
  },
  {
    slug: "business-solutions",
    title: "Business Solutions",
    image:
      "https://firebasestorage.googleapis.com/v0/b/els-philippines-inc.firebasestorage.app/o/products%2F1044950b-4167-4e2d-9c25-7481085871bc.jpg?alt=media",
  },
  {
    slug: "laundry-equipment",
    title: "Laundry Equipment",
    image:
      "https://firebasestorage.googleapis.com/v0/b/els-philippines-inc.firebasestorage.app/o/products%2F94ca890e-bb2e-4fa4-846e-e48cc3889264.jpg?alt=media",
  },
  {
    slug: "installation-design",
    title: "Installation & Projects",
    image:
      "https://firebasestorage.googleapis.com/v0/b/els-philippines-inc.firebasestorage.app/o/products%2F96c56dad-5b4d-4606-9c1a-c319c3234d31.jpg?alt=media",
  },
  {
    slug: "prols",
    title: "Professional Laundry Solutions",
    image:
      "https://firebasestorage.googleapis.com/v0/b/els-philippines-inc.firebasestorage.app/o/products%2Fb2afc9a0-a771-4584-ae0f-2c5ef53ab3a2.jpg?alt=media",
  },
  {
    slug: "training-development",
    title: "Training & Development",
    image:
      "https://firebasestorage.googleapis.com/v0/b/els-philippines-inc.firebasestorage.app/o/products%2F32fbdade-2988-4758-b044-1d3b31c5fbd6.jpg?alt=media",
  },
];
